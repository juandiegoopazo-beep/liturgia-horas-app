-- =====================================================================
-- Migración 6: partituras por frase
-- 1. melodia: una frase musical en notación ABC (texto, no imagen),
--    transcrita del libro de coro y reutilizable (Padre Nuestro,
--    invocación, tonos de salmo...).
-- 2. oficio_parte_melodia: liga una frase a una parte y a un rango de
--    líneas. modo:
--      literal  la frase canta exactamente esas líneas
--      tono     fórmula (tono de salmo, entonación de antífona) que se
--               repite en cada verso; un solo botón
--      estrofa  himnos: la frase k de la estrofa escrita aplicada al
--               verso k de las demás estrofas
-- 3. variante_cifrado.transposicion: semitonos de la variante respecto
--    del tono del coro (la partitura se transpone al elegir la variante).
-- =====================================================================

create table public.melodia (
  id          bigint generated always as identity primary key,
  clave       text not null unique,     -- 'padre-nuestro-1', 'tono-c3'
  abc         text not null,            -- notación ABC completa (X:, L:, M:, Q:, K:, notas, w:)
  descripcion text,
  fuente      text,                     -- 'coro p015, renglón 1' (para revisar contra la imagen)
  revisado    boolean not null default false
);
comment on table public.melodia is 'Frase musical en notación ABC, transcrita del libro de coro.';

create table public.oficio_parte_melodia (
  id              bigint generated always as identity primary key,
  oficio_parte_id bigint not null references public.oficio_parte (id) on delete cascade,
  melodia_id      bigint not null references public.melodia (id) on delete restrict,
  orden           smallint not null,
  modo            text not null check (modo in ('literal', 'tono', 'estrofa')),
  linea_desde_id  bigint not null references public.contenido_linea (id) on delete cascade,
  linea_hasta_id  bigint not null references public.contenido_linea (id) on delete cascade,
  nota            text,
  constraint oficio_parte_melodia_orden_unico unique (oficio_parte_id, orden)
);
comment on table public.oficio_parte_melodia is 'Frase musical ligada a un rango de líneas de una parte (el botón va bajo linea_hasta).';
create index oficio_parte_melodia_parte on public.oficio_parte_melodia (oficio_parte_id);
create index oficio_parte_melodia_melodia on public.oficio_parte_melodia (melodia_id);
create index oficio_parte_melodia_desde on public.oficio_parte_melodia (linea_desde_id);
create index oficio_parte_melodia_hasta on public.oficio_parte_melodia (linea_hasta_id);

alter table public.variante_cifrado add column transposicion smallint;
comment on column public.variante_cifrado.transposicion is 'Semitonos respecto del tono del coro; NULL = sin dato (se muestra en el tono del coro).';

alter table public.melodia enable row level security;
alter table public.oficio_parte_melodia enable row level security;
create policy "lectura publica" on public.melodia for select to anon, authenticated using (true);
create policy "lectura publica" on public.oficio_parte_melodia for select to anon, authenticated using (true);
grant select on public.melodia, public.oficio_parte_melodia to anon, authenticated;
