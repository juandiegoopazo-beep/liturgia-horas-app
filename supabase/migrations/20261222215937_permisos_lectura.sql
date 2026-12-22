-- =====================================================================
-- Migración 3: permisos de lectura para la API pública
-- Los proyectos nuevos de Supabase no otorgan privilegios automáticos a
-- anon/authenticated; RLS (migración 1) sigue limitando a SELECT.
-- =====================================================================

grant usage on schema public to anon, authenticated;
grant select on
  public.semana_salterio, public.dia_semana, public.hora_liturgica,
  public.parte_liturgica, public.version, public.oficio,
  public.oficio_parte, public.contenido_parte, public.oficio_parte_detalle
to anon, authenticated;
