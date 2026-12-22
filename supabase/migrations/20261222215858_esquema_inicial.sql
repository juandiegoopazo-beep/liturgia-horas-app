-- =====================================================================
-- Liturgia de las Horas · Movimiento Apostólico Manquehue
-- Migración 1: esquema inicial
-- =====================================================================
--
-- Modelo:
--
--   semana_salterio (I–IV) ─┐
--   dia_semana (dom–sáb)  ──┼──> oficio ──< oficio_parte >── parte_liturgica
--   hora_liturgica        ──┘                    │             (tipo + postura por defecto)
--                                                │
--                                          contenido_parte >── version
--                                          (texto por edición: coro / acordes)
--
-- * Catálogos: semana_salterio, dia_semana, hora_liturgica,
--   parte_liturgica, version.
-- * oficio = una hora concreta (p. ej. "Laudes del lunes, Semana I").
--   semana/día son opcionales porque Completas sigue un ciclo semanal
--   (sin semana) y el Oficio de difuntos es propio (sin semana ni día).
-- * oficio_parte = cada parte del oficio, en orden, con su postura
--   (de pie / sentado). Si postura es NULL se usa la del tipo de parte.
-- * contenido_parte = el texto/notación de esa parte en cada versión
--   (coro = con notación, acordes = con cifrado para instrumentistas).
-- =====================================================================

create type public.postura as enum ('de_pie', 'sentado');

-- ---------------------------------------------------------------------
-- Catálogos
-- ---------------------------------------------------------------------

create table public.semana_salterio (
  id       smallint primary key check (id between 1 and 4),
  nombre   text not null unique            -- 'I', 'II', 'III', 'IV'
);
comment on table public.semana_salterio is 'Semanas del salterio (ciclo de 4 semanas).';

create table public.dia_semana (
  id       smallint primary key check (id between 0 and 6), -- 0 = domingo
  slug     text not null unique,           -- 'domingo', 'lunes', ...
  nombre   text not null                   -- 'Domingo', 'Lunes', ...
);
comment on table public.dia_semana is 'Días de la semana; 0 = domingo, 6 = sábado.';

create table public.hora_liturgica (
  id       smallint generated always as identity primary key,
  slug     text not null unique,           -- 'laudes', 'hora-intermedia', ...
  nombre   text not null,
  orden    smallint not null unique,
  usa_semana boolean not null default true, -- false: Completas / Difuntos
  usa_dia    boolean not null default true  -- false: Oficio de difuntos
);
comment on table public.hora_liturgica is 'Horas del oficio: Laudes, Hora Intermedia, Vísperas, Completas, Oficio de difuntos.';

create table public.parte_liturgica (
  id       smallint generated always as identity primary key,
  slug     text not null unique,           -- 'invocacion', 'himno', ...
  nombre   text not null,
  postura_default public.postura not null,
  orden_sugerido smallint not null
);
comment on table public.parte_liturgica is 'Tipos de parte del oficio, con la postura habitual (de pie / sentado).';

create table public.version (
  id       smallint generated always as identity primary key,
  slug     text not null unique,           -- 'coro', 'acordes'
  nombre   text not null,
  descripcion text
);
comment on table public.version is 'Ediciones del mismo contenido: coro (notación) y acordes (cifrado).';

-- ---------------------------------------------------------------------
-- Contenido
-- ---------------------------------------------------------------------

create table public.oficio (
  id          bigint generated always as identity primary key,
  semana_id   smallint references public.semana_salterio (id),
  dia_id      smallint references public.dia_semana (id),
  hora_id     smallint not null references public.hora_liturgica (id),
  titulo      text,                        -- p. ej. 'Laudes · Domingo I'
  notas       text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  -- una sola fila por combinación (NULL cuenta como valor: Completas del lunes es única)
  constraint oficio_unico unique nulls not distinct (semana_id, dia_id, hora_id)
);
create index oficio_hora_idx on public.oficio (hora_id);
comment on table public.oficio is 'Una hora concreta del oficio (semana + día + hora).';

create table public.oficio_parte (
  id          bigint generated always as identity primary key,
  oficio_id   bigint not null references public.oficio (id) on delete cascade,
  parte_id    smallint not null references public.parte_liturgica (id),
  orden       smallint not null,
  titulo      text,                        -- p. ej. 'Salmo 62, 2-9'
  antifona    text,
  postura     public.postura,              -- NULL = usar parte_liturgica.postura_default
  constraint oficio_parte_orden_unico unique (oficio_id, orden)
);
create index oficio_parte_parte_idx on public.oficio_parte (parte_id);
comment on column public.oficio_parte.postura is 'De pie / sentado. NULL hereda la postura por defecto del tipo de parte.';

create table public.contenido_parte (
  id              bigint generated always as identity primary key,
  oficio_parte_id bigint not null references public.oficio_parte (id) on delete cascade,
  version_id      smallint not null references public.version (id),
  texto           text,                    -- texto plano / markdown
  datos           jsonb,                   -- estructura opcional (estrofas, acordes por línea, etc.)
  pdf_pagina      smallint,                -- referencia a la página del PDF original
  updated_at      timestamptz not null default now(),
  constraint contenido_parte_unico unique (oficio_parte_id, version_id)
);
create index contenido_parte_version_idx on public.contenido_parte (version_id);
comment on table public.contenido_parte is 'Contenido de una parte en una versión (coro / acordes).';

-- Vista práctica: partes de un oficio con la postura ya resuelta
create view public.oficio_parte_detalle
with (security_invoker = true) as
select
  op.id,
  op.oficio_id,
  op.orden,
  pl.slug   as parte_slug,
  pl.nombre as parte_nombre,
  coalesce(op.titulo, pl.nombre) as titulo,
  op.antifona,
  coalesce(op.postura, pl.postura_default) as postura
from public.oficio_parte op
join public.parte_liturgica pl on pl.id = op.parte_id;

-- updated_at automático
create function public.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger oficio_updated_at before update on public.oficio
  for each row execute function public.set_updated_at();
create trigger contenido_parte_updated_at before update on public.contenido_parte
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- Seguridad (RLS): lectura pública; escritura solo con service_role
-- (carga de contenido desde scripts / panel de Supabase).
-- ---------------------------------------------------------------------

alter table public.semana_salterio enable row level security;
alter table public.dia_semana      enable row level security;
alter table public.hora_liturgica  enable row level security;
alter table public.parte_liturgica enable row level security;
alter table public.version         enable row level security;
alter table public.oficio          enable row level security;
alter table public.oficio_parte    enable row level security;
alter table public.contenido_parte enable row level security;

create policy "lectura publica" on public.semana_salterio for select to anon, authenticated using (true);
create policy "lectura publica" on public.dia_semana      for select to anon, authenticated using (true);
create policy "lectura publica" on public.hora_liturgica  for select to anon, authenticated using (true);
create policy "lectura publica" on public.parte_liturgica for select to anon, authenticated using (true);
create policy "lectura publica" on public.version         for select to anon, authenticated using (true);
create policy "lectura publica" on public.oficio          for select to anon, authenticated using (true);
create policy "lectura publica" on public.oficio_parte    for select to anon, authenticated using (true);
create policy "lectura publica" on public.contenido_parte for select to anon, authenticated using (true);
