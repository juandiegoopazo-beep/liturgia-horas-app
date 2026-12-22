-- =====================================================================
-- Migración 4: contenido estructurado (líneas + acordes + anotaciones)
-- =====================================================================
--
--   contenido_parte ──< contenido_linea ──< contenido_linea_acorde >── acorde
--                              │
--                              └──< anotacion
--
-- * contenido_linea: cada línea de letra, en texto plano (sin acordes).
-- * contenido_linea_acorde: un acorde ubicado en un índice de carácter de
--   la línea (cifrado tradicional: el acorde va sobre esa letra).
-- * acorde: catálogo único y reutilizable en toda la app; las
--   explicaciones, digitaciones y medios se agregan después sin tocar
--   las líneas ya cargadas.
-- * anotacion: notas sobre una línea (explicación, referencia bíblica…).
--
-- La versión "coro" usa solo contenido_linea; la versión "acordes" usa
-- además contenido_linea_acorde.
-- contenido_parte.texto se mantiene como respaldo / texto original.
-- =====================================================================

create table public.contenido_linea (
  id                 bigint generated always as identity primary key,
  contenido_parte_id bigint not null references public.contenido_parte (id) on delete cascade,
  orden              integer not null,
  texto              text not null default '',   -- '' = línea en blanco (separador de estrofa)
  constraint contenido_linea_orden_unico unique (contenido_parte_id, orden)
);
comment on table public.contenido_linea is 'Líneas de letra de una parte en una versión, en texto plano.';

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
  posicion           integer not null check (posicion >= 0), -- índice de carácter en contenido_linea.texto
  acorde_id          integer not null references public.acorde (id),
  constraint contenido_linea_acorde_unico unique (contenido_linea_id, posicion)
);
create index contenido_linea_acorde_acorde_idx on public.contenido_linea_acorde (acorde_id);
comment on column public.contenido_linea_acorde.posicion is 'Índice (desde 0) del carácter de la línea sobre el que va el acorde. Puede ser = largo de la línea (acorde al final).';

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
