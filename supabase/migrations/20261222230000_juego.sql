-- Ranking global de Ibercover Challenge.
-- Las tablas viven en un esquema que la API no publica. Solo la función «juego» (con la clave secreta) puede llamar a las
-- funciones juego_*; desde un navegador no se puede leer ni escribir nada directamente.
create schema if not exists juego;
revoke all on schema juego from public;

create table juego.jugadores (
  id uuid primary key default gen_random_uuid(),
  nick text not null,
  clave text not null unique,               -- nick sin tildes, mayúsculas ni signos, para que no haya dos parecidos
  rol text not null default 'jugador' check (rol in ('jugador', 'admin', 'dueno')),
  oculto boolean not null default false,    -- fuera del ranking
  creado timestamptz not null default now()
);
create table juego.sesiones (               -- un móvil u ordenador con ese nick; se guarda la huella, no la llave
  huella text primary key,
  jugador uuid not null references juego.jugadores on delete cascade,
  creada timestamptz not null default now()
);
create index on juego.sesiones (jugador);
create table juego.codigos (                -- para usar el nick en otro dispositivo; un solo uso
  huella text primary key,
  jugador uuid not null references juego.jugadores on delete cascade,
  caduca timestamptz not null
);
create index on juego.codigos (jugador);
create table juego.marcas (                 -- la mejor de cada jugador en cada mundo; si existe, lo ha superado
  jugador uuid not null references juego.jugadores on delete cascade,
  mundo text not null,
  puntos integer not null check (puntos >= 0),
  tiempo numeric(7,1) not null check (tiempo > 0),
  aciertos integer not null,
  preguntas integer not null,
  caidas integer not null,
  reglas text not null,                     -- versión del juego con la que se hizo
  repeticion jsonb not null,                -- la partida entera, para poder revisarla
  fecha timestamptz not null default now(),
  primary key (jugador, mundo)
);
create index on juego.marcas (mundo, puntos desc, tiempo);
create table juego.partidas (               -- huella de cada partida recibida: la misma no vale para dos personas
  huella text primary key,
  jugador uuid not null references juego.jugadores on delete cascade,
  fecha timestamptz not null default now()
);
create index on juego.partidas (jugador);
create table juego.limites (                -- freno a los abusos; se borra solo
  clave text not null,
  hora timestamptz not null,
  n integer not null default 1,
  primary key (clave, hora)
);
alter table juego.jugadores enable row level security;
alter table juego.sesiones enable row level security;
alter table juego.codigos enable row level security;
alter table juego.marcas enable row level security;
alter table juego.partidas enable row level security;
alter table juego.limites enable row level security;

-- ¿Queda cupo esta hora? Suma uno.
create function public.juego_cupo(p_clave text, p_max integer) returns boolean
language plpgsql security definer set search_path = '' as $$
declare v integer;
begin
  delete from juego.limites where hora < now() - interval '1 day';
  insert into juego.limites (clave, hora) values (p_clave, date_trunc('hour', now()))
    on conflict (clave, hora) do update set n = juego.limites.n + 1 returning n into v;
  return v <= p_max;
end $$;

create function juego.quien(p_huella text) returns juego.jugadores
language sql stable security definer set search_path = '' as $$
  select j.* from juego.sesiones s join juego.jugadores j on j.id = s.jugador where s.huella = p_huella
$$;

create function public.juego_yo(p_huella text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare j juego.jugadores := juego.quien(p_huella);
begin
  if j.id is null then return null; end if;
  return jsonb_build_object('id', j.id, 'nick', j.nick, 'rol', j.rol, 'superados',
    coalesce((select jsonb_agg(m.mundo) from juego.marcas m where m.jugador = j.id), '[]'::jsonb));
end $$;

create function public.juego_alta(p_nick text, p_clave text, p_huella text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v uuid;
begin
  insert into juego.jugadores (nick, clave) values (p_nick, p_clave) on conflict (clave) do nothing returning id into v;
  if v is null then return null; end if;
  insert into juego.sesiones (huella, jugador) values (p_huella, v);
  return public.juego_yo(p_huella);
end $$;

-- Guarda la marca ya calculada por el servidor. Repetir el mismo envío no cambia nada.
create function public.juego_marca(p_huella text, p_mundo text, p_partida text, p_reglas text, p_marca jsonb, p_repeticion jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare j juego.jugadores := juego.quien(p_huella); d uuid; mejor boolean := false; anterior integer; puesto integer;
begin
  if j.id is null then return jsonb_build_object('error', 'sesion'); end if;
  insert into juego.partidas (huella, jugador) values (p_partida, j.id) on conflict (huella) do nothing;
  select jugador into d from juego.partidas where huella = p_partida;
  if d <> j.id then return jsonb_build_object('error', 'repetida'); end if;
  select puntos into anterior from juego.marcas where jugador = j.id and mundo = p_mundo;
  insert into juego.marcas as m (jugador, mundo, puntos, tiempo, aciertos, preguntas, caidas, reglas, repeticion)
    values (j.id, p_mundo, (p_marca->>'score')::integer, (p_marca->>'time')::numeric, (p_marca->>'right')::integer, (p_marca->>'asked')::integer, (p_marca->>'deaths')::integer, p_reglas, p_repeticion)
    on conflict (jugador, mundo) do update set puntos = excluded.puntos, tiempo = excluded.tiempo, aciertos = excluded.aciertos, preguntas = excluded.preguntas,
      caidas = excluded.caidas, reglas = excluded.reglas, repeticion = excluded.repeticion, fecha = now()
      where (excluded.puntos, -excluded.tiempo) > (m.puntos, -m.tiempo)
    returning true into mejor;
  select 1 + count(*) into puesto from juego.marcas o join juego.jugadores x on x.id = o.jugador and not x.oculto,
    juego.marcas mia where mia.jugador = j.id and mia.mundo = p_mundo and o.mundo = p_mundo and o.jugador <> j.id and (o.puntos, -o.tiempo) > (mia.puntos, -mia.tiempo);
  return jsonb_build_object('mejor', coalesce(mejor, false), 'anterior', anterior, 'puesto', puesto, 'yo', public.juego_yo(p_huella));
end $$;

-- p_mundo null: suma de la mejor marca de cada mundo. Los 10 primeros y, si está más abajo, quien pregunta.
create function public.juego_ranking(p_huella text, p_mundo text) returns jsonb
language sql stable security definer set search_path = '' as $$
  with yo as (select (juego.quien(p_huella)).id),
  suma as (
    select j.id, j.nick, sum(m.puntos) puntos, sum(m.tiempo) tiempo, sum(m.aciertos) aciertos, sum(m.preguntas) preguntas
    from juego.marcas m join juego.jugadores j on j.id = m.jugador
    where not j.oculto and (p_mundo is null or m.mundo = p_mundo) group by j.id, j.nick),
  orden as (select *, row_number() over (order by puntos desc, tiempo, nick) puesto, count(*) over () total from suma)
  select jsonb_build_object('total', coalesce(max(total), 0), 'filas', coalesce(jsonb_agg(jsonb_build_object(
    'puesto', puesto, 'nick', nick, 'puntos', puntos, 'tiempo', tiempo, 'aciertos', aciertos, 'preguntas', preguntas,
    'yo', id is not distinct from (select id from yo)) order by puesto), '[]'::jsonb))
  from orden where puesto <= 10 or id = (select id from yo)
$$;

create function public.juego_codigo(p_huella text, p_codigo text, p_para uuid default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare j juego.jugadores := juego.quien(p_huella); destino uuid;
begin
  if j.id is null then return jsonb_build_object('error', 'sesion'); end if;
  destino := coalesce(p_para, j.id);
  if destino <> j.id and j.rol <> 'dueno' then return jsonb_build_object('error', 'permiso'); end if;
  if not exists (select 1 from juego.jugadores where id = destino) then return jsonb_build_object('error', 'jugador'); end if;
  delete from juego.codigos where jugador = destino or caduca < now();
  insert into juego.codigos values (p_codigo, destino, now() + interval '1 day');
  return jsonb_build_object('ok', true);
end $$;

create function public.juego_entrar(p_codigo text, p_huella text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v uuid;
begin
  delete from juego.codigos where huella = p_codigo and caduca > now() returning jugador into v;
  if v is null then return null; end if;
  insert into juego.sesiones (huella, jugador) values (p_huella, v);
  return public.juego_yo(p_huella);
end $$;

create function public.juego_borrar(p_huella text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare j juego.jugadores := juego.quien(p_huella);
begin
  if j.id is null then return jsonb_build_object('error', 'sesion'); end if;
  if j.rol = 'dueno' then return jsonb_build_object('error', 'permiso'); end if;
  delete from juego.jugadores where id = j.id; return jsonb_build_object('ok', true);
end $$;

-- Solo el dueño: ver jugadores, dar o quitar el acceso de administrador y sacar a alguien del ranking.
create function public.juego_jugadores(p_huella text, p_busca text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare j juego.jugadores := juego.quien(p_huella);
begin
  if j.id is null or j.rol <> 'dueno' then return jsonb_build_object('error', 'permiso'); end if;
  return jsonb_build_object('total', (select count(*) from juego.jugadores), 'filas', coalesce((select jsonb_agg(to_jsonb(q)) from (
    select k.id, k.nick, k.rol, k.oculto, (select count(*) from juego.marcas m where m.jugador = k.id) superados
    from juego.jugadores k where p_busca = '' or position(p_busca in k.clave) > 0
    order by k.rol = 'jugador', k.creado desc limit 30) q), '[]'::jsonb));
end $$;

create function public.juego_cambiar(p_huella text, p_jugador uuid, p_admin boolean, p_oculto boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare j juego.jugadores := juego.quien(p_huella);
begin
  if j.id is null or j.rol <> 'dueno' then return jsonb_build_object('error', 'permiso'); end if;
  update juego.jugadores set rol = case when p_admin is null then rol when p_admin then 'admin' else 'jugador' end, oculto = coalesce(p_oculto, oculto)
    where id = p_jugador and rol <> 'dueno';
  if not found then return jsonb_build_object('error', 'jugador'); end if;
  return jsonb_build_object('ok', true);
end $$;

-- Por defecto Postgres deja ejecutar las funciones a cualquiera: se quita y se da solo al servidor.
do $$ declare f regprocedure; begin
  for f in select p.oid::regprocedure from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'juego' or (n.nspname = 'public' and p.proname like 'juego\_%') loop
    execute format('revoke all on function %s from public, anon, authenticated', f);
    if f::text not like 'juego.%' then execute format('grant execute on function %s to service_role', f); end if;
  end loop;
end $$;
