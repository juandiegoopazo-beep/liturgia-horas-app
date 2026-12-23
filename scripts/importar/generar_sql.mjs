// Genera el SQL de inserción a partir del JSON de importar.mjs.
// Cada hora es un bloque DO atómico. Reejecutable: borra antes el oficio
// de esa semana/día/hora (y en cascada sus partes, líneas, variantes y acordes).
//
// Uso: node scripts/importar/generar_sql.mjs <dia.json> <semana_id> <dia_id> > salida.sql

import fs from 'node:fs'

const [archivo, semanaId, diaId] = process.argv.slice(2)
const { horas } = JSON.parse(fs.readFileSync(archivo, 'utf8'))

const q = (v) => (v === null || v === undefined ? 'null' : `'${String(v).replace(/'/g, "''")}'`)

const out = []
out.push('-- Generado por scripts/importar/generar_sql.mjs — no editar a mano')
out.push('begin;')

// catálogo de acordes
const nombres = [...new Set(horas.flatMap((h) => h.partes.flatMap((p) => p.variantes.flatMap((v) => v.acordes.map((a) => a.nombre)))))].sort()
out.push(`insert into public.acorde (nombre) values ${nombres.map((n) => `(${q(n)})`).join(', ')} on conflict (nombre) do nothing;`)

for (const h of horas) {
  out.push('')
  out.push(`-- ${h.titulo}`)
  out.push('do $$')
  out.push('declare v_oficio bigint; v_op bigint; v_var bigint; v_lin bigint; lineas bigint[];')
  out.push('begin')
  out.push(
    `  delete from public.oficio where semana_id = ${semanaId} and dia_id = ${diaId} and hora_id = (select id from public.hora_liturgica where slug = ${q(h.slug)});`,
  )
  out.push(
    `  insert into public.oficio (semana_id, dia_id, hora_id, titulo) values (${semanaId}, ${diaId}, (select id from public.hora_liturgica where slug = ${q(h.slug)}), ${q(h.titulo)}) returning id into v_oficio;`,
  )
  h.partes.forEach((p, i) => {
    out.push(`  -- ${p.titulo}`)
    out.push(
      `  insert into public.oficio_parte (oficio_id, parte_id, orden, titulo, postura, rubrica) values (v_oficio, (select id from public.parte_liturgica where slug = ${q(p.tipo)}), ${i + 1}, ${q(p.titulo)}, ${q(p.postura)}::public.postura, ${q(p.rubrica)}) returning id into v_op;`,
    )
    out.push('  lineas := array[]::bigint[];')
    p.lineas.forEach((texto, k) => {
      out.push(`  insert into public.contenido_linea (oficio_parte_id, orden, texto) values (v_op, ${k + 1}, ${q(texto)}) returning id into v_lin; lineas := lineas || v_lin;`)
    })
    p.variantes.forEach((v, k) => {
      out.push(
        `  insert into public.variante_cifrado (oficio_parte_id, orden, nombre, melodia, nota) values (v_op, ${k + 1}, ${q(v.nombre)}, ${q(v.melodia)}, ${q(v.nota)}) returning id into v_var;`,
      )
      if (v.acordes.length) {
        const filas = v.acordes.map(
          (a) =>
            `(lineas[${a.linea + 1}], v_var, ${a.posicion}, ${a.desplazamiento}, ${a.orden}, ${a.opcional}, (select id from public.acorde where nombre = ${q(a.nombre)}))`,
        )
        out.push(
          `  insert into public.contenido_linea_acorde (contenido_linea_id, variante_id, posicion, desplazamiento, orden, opcional, acorde_id) values\n    ${filas.join(',\n    ')};`,
        )
      }
    })
  })
  out.push('end $$;')
}
out.push('')
out.push('commit;')
process.stdout.write(out.join('\n') + '\n')
