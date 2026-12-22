-- =====================================================================
-- Migración 2: datos de catálogo (fijos, no son contenido de los PDF)
-- =====================================================================

insert into public.semana_salterio (id, nombre) values
  (1, 'I'), (2, 'II'), (3, 'III'), (4, 'IV');

insert into public.dia_semana (id, slug, nombre) values
  (0, 'domingo',   'Domingo'),
  (1, 'lunes',     'Lunes'),
  (2, 'martes',    'Martes'),
  (3, 'miercoles', 'Miércoles'),
  (4, 'jueves',    'Jueves'),
  (5, 'viernes',   'Viernes'),
  (6, 'sabado',    'Sábado');

insert into public.hora_liturgica (slug, nombre, orden, usa_semana, usa_dia) values
  ('laudes',          'Laudes',             1, true,  true),
  ('hora-intermedia', 'Hora Intermedia',    2, true,  true),
  ('visperas',        'Vísperas',           3, true,  true),
  ('completas',       'Completas',          4, false, true),
  ('difuntos',        'Oficio de difuntos', 5, false, false);

-- Posturas por defecto (ajustables por parte en oficio_parte.postura)
insert into public.parte_liturgica (slug, nombre, postura_default, orden_sugerido) values
  ('invocacion',         'Invocación',          'de_pie',  1),
  ('himno',              'Himno',               'de_pie',  2),
  ('salmo',              'Salmo',               'sentado', 3),
  ('lectura',            'Lectura',             'sentado', 4),
  ('cantico-evangelico', 'Cántico evangélico',  'de_pie',  5),
  ('preces',             'Preces',              'de_pie',  6),
  ('oracion-final',      'Oración final',       'de_pie',  7);

insert into public.version (slug, nombre, descripcion) values
  ('coro',    'Coro',    'Edición con notación para el coro'),
  ('acordes', 'Acordes', 'Edición con cifrado para instrumentistas');
