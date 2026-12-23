-- Camino perfecto: todas las monedas, objetos, enemigos y aciertos en una partida, sin morir. Se conserva aunque otra partida más rápida mejore la marca.
alter table juego.marcas add column completo boolean not null default false;

create or replace function public.juego_marca(p_huella text, p_mundo text, p_partida text, p_reglas text, p_marca jsonb, p_repeticion jsonb) returns jsonb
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
  if (p_marca->>'full')::boolean then update juego.marcas set completo = true where jugador = j.id and mundo = p_mundo; end if;
  select 1 + count(*) into puesto from juego.marcas o join juego.jugadores x on x.id = o.jugador and not x.oculto,
    juego.marcas mia where mia.jugador = j.id and mia.mundo = p_mundo and o.mundo = p_mundo and o.jugador <> j.id and (o.puntos, -o.tiempo) > (mia.puntos, -mia.tiempo);
  return jsonb_build_object('mejor', coalesce(mejor, false), 'anterior', anterior, 'puesto', puesto, 'yo', public.juego_yo(p_huella));
end $$;

create or replace function public.juego_ranking(p_huella text, p_mundo text) returns jsonb
language sql stable security definer set search_path = '' as $$
  with yo as (select (juego.quien(p_huella)).id),
  suma as (
    select j.id, j.nick, sum(m.puntos) puntos, sum(m.tiempo) tiempo, sum(m.aciertos) aciertos, sum(m.preguntas) preguntas, count(*) filter (where m.completo) completos
    from juego.marcas m join juego.jugadores j on j.id = m.jugador
    where not j.oculto and (p_mundo is null or m.mundo = p_mundo) group by j.id, j.nick),
  orden as (select *, row_number() over (order by puntos desc, tiempo, nick) puesto, count(*) over () total from suma)
  select jsonb_build_object('total', coalesce(max(total), 0), 'filas', coalesce(jsonb_agg(jsonb_build_object(
    'puesto', puesto, 'nick', nick, 'puntos', puntos, 'tiempo', tiempo, 'aciertos', aciertos, 'preguntas', preguntas, 'completos', completos,
    'yo', id is not distinct from (select id from yo)) order by puesto), '[]'::jsonb))
  from orden where puesto <= 10 or id = (select id from yo)
$$;
