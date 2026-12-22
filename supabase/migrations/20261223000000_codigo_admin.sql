-- Códigos de administrador: un administrador crea uno y quien lo mete pasa a serlo. Vale para una persona y caduca a los 7 días.
create table juego.invitaciones (
  huella text primary key,                  -- del código; el código no se guarda
  de uuid not null references juego.jugadores on delete cascade,
  caduca timestamptz not null default now() + interval '7 days'
);
create index on juego.invitaciones (de);
alter table juego.invitaciones enable row level security;
alter table juego.jugadores add column admin_por uuid references juego.jugadores on delete set null, add column admin_desde timestamptz;
create index on juego.jugadores (admin_por);

create function public.juego_invitar(p_huella text, p_codigo text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare j juego.jugadores := juego.quien(p_huella);
begin
  if j.id is null then return jsonb_build_object('error', 'sesion'); end if;
  if j.rol = 'jugador' then return jsonb_build_object('error', 'permiso'); end if;
  delete from juego.invitaciones where caduca < now();
  insert into juego.invitaciones (huella, de) values (p_codigo, j.id);
  return jsonb_build_object('ok', true);
end $$;

-- Gasta el código y devuelve quién lo dio; null si no vale. Si a quien lo creó le han quitado el acceso, sus códigos tampoco valen.
create function juego.gastar(p_codigo text) returns uuid
language sql security definer set search_path = '' as $$
  delete from juego.invitaciones i using juego.jugadores d
    where i.huella = p_codigo and i.caduca > now() and d.id = i.de and d.rol <> 'jugador' returning i.de
$$;

create function public.juego_hacer_admin(p_huella text, p_codigo text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare j juego.jugadores := juego.quien(p_huella); v uuid;
begin
  if j.id is null then return jsonb_build_object('error', 'sesion'); end if;
  if j.rol <> 'jugador' then return jsonb_build_object('error', 'ya-admin'); end if; -- sin gastar el código
  v := juego.gastar(p_codigo);
  if v is null then return jsonb_build_object('error', 'codigo'); end if;
  update juego.jugadores set rol = 'admin', admin_por = v, admin_desde = now() where id = j.id;
  return public.juego_yo(p_huella);
end $$;

-- Alta con código de administrador, si lo hay. Un código que no vale no crea el nick, y un nick cogido no gasta el código.
drop function public.juego_alta(text, text, text);
create function public.juego_alta(p_nick text, p_clave text, p_huella text, p_codigo text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v uuid; d uuid;
begin
  if exists (select 1 from juego.jugadores where clave = p_clave) then return null; end if;
  if p_codigo is not null then
    d := juego.gastar(p_codigo); if d is null then return jsonb_build_object('error', 'codigo'); end if;
  end if;
  insert into juego.jugadores (nick, clave, rol, admin_por, admin_desde)
    values (p_nick, p_clave, case when d is null then 'jugador' else 'admin' end, d, case when d is null then null else now() end) returning id into v;
  insert into juego.sesiones (huella, jugador) values (p_huella, v);
  return public.juego_yo(p_huella);
exception when unique_violation then return null; -- dos a la vez con el mismo nick: se deshace todo, también el gasto del código
end $$;

create or replace function public.juego_jugadores(p_huella text, p_busca text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare j juego.jugadores := juego.quien(p_huella);
begin
  if j.id is null or j.rol <> 'dueno' then return jsonb_build_object('error', 'permiso'); end if;
  return jsonb_build_object('total', (select count(*) from juego.jugadores), 'filas', coalesce((select jsonb_agg(to_jsonb(q)) from (
    select k.id, k.nick, k.rol, k.oculto, d.nick por, (select count(*) from juego.marcas m where m.jugador = k.id) superados
    from juego.jugadores k left join juego.jugadores d on d.id = k.admin_por and k.rol = 'admin' where p_busca = '' or position(p_busca in k.clave) > 0
    order by k.rol = 'jugador', k.creado desc limit 30) q), '[]'::jsonb));
end $$;

create or replace function public.juego_cambiar(p_huella text, p_jugador uuid, p_admin boolean, p_oculto boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare j juego.jugadores := juego.quien(p_huella);
begin
  if j.id is null or j.rol <> 'dueno' then return jsonb_build_object('error', 'permiso'); end if;
  update juego.jugadores set rol = case when p_admin is null then rol when p_admin then 'admin' else 'jugador' end, oculto = coalesce(p_oculto, oculto),
    admin_por = case when p_admin is null then admin_por when p_admin then j.id end, admin_desde = case when p_admin is null then admin_desde when p_admin then now() end
    where id = p_jugador and rol <> 'dueno';
  if not found then return jsonb_build_object('error', 'jugador'); end if;
  if p_admin is false then delete from juego.invitaciones where de = p_jugador; end if;
  return jsonb_build_object('ok', true);
end $$;

-- Solo el servidor puede ejecutarlas, como el resto.
do $$ declare f regprocedure; begin
  for f in select p.oid::regprocedure from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'juego' or (n.nspname = 'public' and p.proname like 'juego\_%') loop
    execute format('revoke all on function %s from public, anon, authenticated', f);
    if f::text not like 'juego.%' then execute format('grant execute on function %s to service_role', f); end if;
  end loop;
end $$;
