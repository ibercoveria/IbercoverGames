-- El degradado del fondo pasa de sí o no a una intensidad: 0, sin él; 100, la de siempre; 200, el doble.
alter table juego.ajustes add column degradado smallint not null default 100 check (degradado between 0 and 200);
update juego.ajustes set degradado = 0 where not niebla;
alter table juego.ajustes drop column niebla;

create or replace function public.juego_ajustes() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('degradado', degradado, 'niebla', degradado > 0) from juego.ajustes -- niebla: para los dispositivos que aún tengan la 1.14 o anterior
$$;

drop function public.juego_ajustar(text, boolean);
create function public.juego_ajustar(p_huella text, p_degradado integer) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare j juego.jugadores := juego.quien(p_huella);
begin
  if j.id is null then return jsonb_build_object('error', 'sesion'); end if;
  if j.rol <> 'dueno' then return jsonb_build_object('error', 'permiso'); end if;
  update juego.ajustes set degradado = p_degradado, cambiado = now();
  return public.juego_ajustes();
end $$;
revoke all on function public.juego_ajustar(text, integer) from public, anon, authenticated;
grant execute on function public.juego_ajustar(text, integer) to service_role;
