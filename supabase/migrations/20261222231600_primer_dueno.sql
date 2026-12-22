-- Primer dueño. Solo actúa si aún no hay ninguno.
update juego.jugadores set rol = 'dueno' where clave = 'carlos' and not exists (select 1 from juego.jugadores where rol = 'dueno');
