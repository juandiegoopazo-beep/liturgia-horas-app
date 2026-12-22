-- =====================================================================
-- Migración 4: contenido estructurado (líneas + acordes + anotaciones)
-- =====================================================================
--
--   oficio_parte ──< contenido_linea ──< contenido_linea_acorde >── acorde
--                          │
--                          └──< anotacion
--
-- La letra es la MISMA en la edición de coro y en la de acordes (el libro
-- de acordes solo agrega el cifrado encima). Por eso:
--
-- * Hay una sola serie de líneas por parte del oficio, compartida por
--   ambas vistas:
--     - vista "coro":    contenido_linea.texto
--     - vista "acordes": contenido_linea.texto + contenido_linea_acorde
-- * contenido_parte (migración 1) desaparece: con una sola fila por
--   oficio_parte ya no aportaba nada; las líneas cuelgan directamente
--   de oficio_parte. La tabla está vacía (no se ha cargado contenido).
-- * El catálogo `version` se mantiene: describe las dos vistas en la app.
--
-- Posición de los acordes = índice de PALABRA (desde 0) dentro de la
-- línea, no de carácter: corregir una tilde o una palabra no desplaza el
-- cifrado. Palabras = texto separado por espacios. posicion = N (cantidad
-- de palabras) significa "al final de la línea". Si hay varios acordes
-- sobre la misma palabra, `orden` indica la secuencia.
-- =====================================================================

drop table public.contenido_parte;

create table public.contenido_linea (
  id              bigint generated always as identity primary key,
  oficio_parte_id bigint not null references public.oficio_parte (id) on delete cascade,
  orden           integer not null,
  texto           text not null default '',   -- '' = línea en blanco (separador de estrofa)
  constraint contenido_linea_orden_unico unique (oficio_parte_id, orden)
);
comment on table public.contenido_linea is 'Líneas de letra de una parte del oficio (texto plano, común a coro y acordes).';

create table public.acorde (
  id          integer generated always as identity primary key,
  nombre      text not null unique,             -- 'Sol', 'Re7', 'Mim7'
  digitacion  text,
  explicacion text,
  audio_url   text,
  video_url   text
);
comment on table public.acorde is 'Catálogo de acordes reutilizable en toda la app.';

create table public.contenido_linea_acorde (
  id                 bigint generated always as identity primary key,
  contenido_linea_id bigint not null references public.contenido_linea (id) on delete cascade,
  posicion           integer not null check (posicion >= 0),  -- índice de palabra en la línea
  orden              smallint not null default 0,             -- varios acordes en la misma palabra
  acorde_id          integer not null references public.acorde (id),
  constraint contenido_linea_acorde_unico unique (contenido_linea_id, posicion, orden)
);
create index contenido_linea_acorde_acorde_idx on public.contenido_linea_acorde (acorde_id);
comment on column public.contenido_linea_acorde.posicion is 'Índice (desde 0) de la palabra sobre la que va el acorde; = cantidad de palabras para un acorde al final de la línea.';

create table public.anotacion (
  id                 bigint generated always as identity primary key,
  contenido_linea_id bigint not null references public.contenido_linea (id) on delete cascade,
  tipo               text not null,             -- 'explicacion', 'referencia_biblica', 'nota'
  texto              text,
  enlace_externo     text
);
create index anotacion_linea_idx on public.anotacion (contenido_linea_id);
comment on table public.anotacion is 'Notas sobre una línea: explicaciones, referencias bíblicas, enlaces.';

-- ---------------------------------------------------------------------
-- Seguridad: igual que el resto (lectura pública, escritura service_role)
-- ---------------------------------------------------------------------

alter table public.contenido_linea        enable row level security;
alter table public.acorde                 enable row level security;
alter table public.contenido_linea_acorde enable row level security;
alter table public.anotacion              enable row level security;

create policy "lectura publica" on public.contenido_linea        for select to anon, authenticated using (true);
create policy "lectura publica" on public.acorde                 for select to anon, authenticated using (true);
create policy "lectura publica" on public.contenido_linea_acorde for select to anon, authenticated using (true);
create policy "lectura publica" on public.anotacion              for select to anon, authenticated using (true);

grant select on
  public.contenido_linea, public.acorde,
  public.contenido_linea_acorde, public.anotacion
to anon, authenticated;
