import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

/**
 * Cliente de Supabase, o `null` si faltan las variables de entorno.
 * Sin Supabase configurado la app funciona igual con datos de ejemplo.
 */
export const supabase = url && key ? createClient(url, key) : null

export const supabaseConfigurado = supabase !== null
