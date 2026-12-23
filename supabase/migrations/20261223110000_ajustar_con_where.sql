-- La API de Supabase rechaza un UPDATE sin WHERE (extensión safeupdate), así que el dueño no podía guardar el degradado.
-- El permiso va en el propio WHERE: así, el intento sin permiso que hace herramientas/comprobar.js también ejecuta el UPDATE en el servidor real.
create or replace function public.juego_ajustar(p_huella text, p_degradado integer) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare j juego.jugadores := juego.quien(p_huella);
begin
  if j.id is null then return jsonb_build_object('error', 'sesion'); end if;
  update juego.ajustes set degradado = p_degradado, cambiado = now() where unica and j.rol = 'dueno';
  if not found then return jsonb_build_object('error', 'permiso'); end if;
  return public.juego_ajustes();
end $$;
