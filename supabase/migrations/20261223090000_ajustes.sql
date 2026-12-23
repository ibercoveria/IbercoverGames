-- Ajustes del juego que valen para todo el mundo. Los lee cualquiera; solo los cambia el dueño.
create table juego.ajustes (
  unica boolean primary key default true check (unica), -- una sola fila
  niebla boolean not null default true,                 -- degradado entre el fondo y el plano de juego
  cambiado timestamptz not null default now()
);
alter table juego.ajustes enable row level security;
insert into juego.ajustes default values;

create function public.juego_ajustes() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('niebla', niebla) from juego.ajustes
$$;

create function public.juego_ajustar(p_huella text, p_niebla boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare j juego.jugadores := juego.quien(p_huella);
begin
  if j.id is null then return jsonb_build_object('error', 'sesion'); end if;
  if j.rol <> 'dueno' then return jsonb_build_object('error', 'permiso'); end if;
  update juego.ajustes set niebla = p_niebla, cambiado = now();
  return public.juego_ajustes();
end $$;

-- Solo el servidor puede ejecutarlas, como el resto.
revoke all on function public.juego_ajustes(), public.juego_ajustar(text, boolean) from public, anon, authenticated;
grant execute on function public.juego_ajustes(), public.juego_ajustar(text, boolean) to service_role;
