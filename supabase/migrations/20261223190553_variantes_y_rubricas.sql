-- =====================================================================
-- Migración 5: lo que pide el contenido real de los libros (Domingo I)
-- =====================================================================
--
-- 1. Hora "I Vísperas" (solo domingo). La "Vísperas" del domingo pasa a
--    ser las II Vísperas.
-- 2. Tipos de parte que faltaban: invitatorio, responsorio breve,
--    Padre Nuestro.
-- 3. oficio_parte.rubrica: indicaciones del libro (posturas, epígrafes,
--    "se toma del domingo correspondiente", "solo en partitura", …).
-- 4. variante_cifrado: una misma parte puede tener varios cifrados
--    (p. ej. invocación en MiM y en ReM, salmo con o sin cejillo).
--    La letra es una sola; los acordes cuelgan de la variante.
-- 5. contenido_linea_acorde:
--    - variante_id (obligatorio)
--    - desplazamiento: caracteres desde el inicio de la palabra (los
--      libros ponen el acorde sobre la sílaba acentuada)
--    - opcional: acordes entre paréntesis en el libro, "(Si)"
-- (contenido_linea_acorde está vacía: no se ha cargado contenido.)
-- =====================================================================

-- 1. I Vísperas ---------------------------------------------------------
alter table public.hora_liturgica
  add column solo_dia smallint references public.dia_semana (id);
comment on column public.hora_liturgica.solo_dia is 'Si no es NULL, la hora solo existe ese día (I Vísperas: domingo).';

insert into public.hora_liturgica (slug, nombre, orden, usa_semana, usa_dia, solo_dia)
values ('primeras-visperas', 'I Vísperas', 0, true, true, 0);

-- 2. Tipos de parte -------------------------------------------------------
insert into public.parte_liturgica (slug, nombre, postura_default, orden_sugerido) values
  ('invitatorio',       'Invitatorio',       'de_pie',  2),
  ('responsorio-breve', 'Responsorio breve', 'sentado', 4),
  ('padre-nuestro',     'Padre Nuestro',     'de_pie',  7);

-- 3. Rúbrica ---------------------------------------------------------------
alter table public.oficio_parte add column rubrica text;
comment on column public.oficio_parte.rubrica is 'Indicaciones del libro para esta parte (texto libre).';

-- 4. Variantes de cifrado ---------------------------------------------------
create table public.variante_cifrado (
  id              bigint generated always as identity primary key,
  oficio_parte_id bigint not null references public.oficio_parte (id) on delete cascade,
  orden           smallint not null,
  nombre          text not null,       -- 'MiM', 'Fam (sin cejillo)', 'Sol (más alto)'
  melodia         text,                -- notas de entonación: 'Mi Mi Re# Do# Mi'
  nota            text,
  constraint variante_cifrado_orden_unico unique (oficio_parte_id, orden)
);
comment on table public.variante_cifrado is 'Cifrados alternativos de una misma parte (tonalidad, cejillo).';

alter table public.variante_cifrado enable row level security;
create policy "lectura publica" on public.variante_cifrado for select to anon, authenticated using (true);
grant select on public.variante_cifrado to anon, authenticated;

-- 5. Acordes: variante + desplazamiento + opcional -----------------------------
alter table public.contenido_linea_acorde
  add column variante_id bigint not null references public.variante_cifrado (id) on delete cascade,
  add column desplazamiento smallint not null default 0 check (desplazamiento >= 0),
  add column opcional boolean not null default false;

alter table public.contenido_linea_acorde drop constraint contenido_linea_acorde_unico;
alter table public.contenido_linea_acorde
  add constraint contenido_linea_acorde_unico unique (contenido_linea_id, variante_id, posicion, orden);
create index contenido_linea_acorde_variante_idx on public.contenido_linea_acorde (variante_id);

comment on column public.contenido_linea_acorde.desplazamiento is 'Caracteres desde el inicio de la palabra `posicion` (0 = inicio de la palabra).';
comment on column public.contenido_linea_acorde.opcional is 'Acorde entre paréntesis en el libro.';

-- Vista con la rúbrica
create or replace view public.oficio_parte_detalle
with (security_invoker = true) as
select
  op.id,
  op.oficio_id,
  op.orden,
  pl.slug   as parte_slug,
  pl.nombre as parte_nombre,
  coalesce(op.titulo, pl.nombre) as titulo,
  op.antifona,
  coalesce(op.postura, pl.postura_default) as postura,
  op.rubrica
from public.oficio_parte op
join public.parte_liturgica pl on pl.id = op.parte_id;
