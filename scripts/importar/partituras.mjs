// Genera el bloque SQL que carga las partituras por frase de un día.
// Uso: node scripts/importar/partituras.mjs <partituras.json> <contenido_dia.json> <semana_id> <dia_id> [hora ...] > salida.sql
//
// - melodias: se insertan o actualizan por "clave" (reutilizables entre horas y días).
// - enlaces: se reemplazan los de cada hora indicada (o todas las del archivo).
//   Un enlace con "estrofas" se expande: la estrofa "escrita" (1..n) queda en modo literal y en las
//   demás estrofas el verso k se liga a la frase k (modo estrofa). Las estrofas se separan por línea
//   vacía; una línea suelta final (p. ej. «Amén.») no es estrofa.
// - transposiciones: semitonos de cada variante de cifrado respecto del tono del coro.
import fs from 'node:fs'

const [archivo, contenido, semana, dia, ...horasPedidas] = process.argv.slice(2)
const datos = JSON.parse(fs.readFileSync(archivo, 'utf8'))
const { horas } = JSON.parse(fs.readFileSync(contenido, 'utf8'))

function estrofas(lineas) {
  const out = []
  let actual = []
  lineas.forEach((l, i) => {
    if (l === '') { if (actual.length) out.push(actual); actual = [] }
    else if (!/^Amén\.?$/.test(l.trim())) actual.push(i + 1) // el «Amén» final se liga aparte
  })
  if (actual.length) out.push(actual)
  return out.filter((e) => e.length > 1)
}

const enlaces = []
for (const e of datos.enlaces) {
  if (horasPedidas.length && !horasPedidas.includes(e.hora)) continue
  if (!e.estrofas) { enlaces.push(e); continue }
  const hora = horas.find((h) => h.slug === e.hora)
  const parte = hora.partes[e.parte - 1]
  estrofas(parte.lineas).forEach((versos, s) => {
    if (versos.length !== e.estrofas.length) throw new Error(`${e.hora} parte ${e.parte}: la estrofa ${s + 1} tiene ${versos.length} versos`)
    versos.forEach((n, k) => enlaces.push({
      hora: e.hora, parte: e.parte, melodia: e.estrofas[k], desde: n, hasta: n,
      modo: s + 1 === e.escrita ? 'literal' : 'estrofa',
      nota: s + 1 === e.escrita ? null : 'Misma melodía que la estrofa escrita.',
    }))
  })
}
// validar contra el contenido
for (const e of enlaces) {
  const hora = horas.find((h) => h.slug === e.hora)
  const parte = hora?.partes[e.parte - 1]
  if (!parte) throw new Error(`no existe ${e.hora} parte ${e.parte}`)
  if (!datos.melodias[e.melodia]) throw new Error(`no existe la melodía ${e.melodia}`)
  if (e.desde < 1 || e.hasta > parte.lineas.length || e.desde > e.hasta || parte.lineas[e.hasta - 1] === '')
    throw new Error(`${e.hora} parte ${e.parte}: rango ${e.desde}-${e.hasta} inválido`)
}
const porParte = new Map()
for (const e of enlaces.sort((a, b) => a.parte - b.parte || a.desde - b.desde)) {
  const k = `${e.hora}|${e.parte}`
  porParte.set(k, (porParte.get(k) || 0) + 1)
  e.orden = porParte.get(k)
}
const horasUsadas = [...new Set(enlaces.map((e) => e.hora))]
const transp = datos.transposiciones.filter((t) => !horasPedidas.length || horasPedidas.includes(t.hora))
const melodias = Object.entries(datos.melodias).map(([clave, m]) => [clave, m.abc, m.descripcion, m.fuente, !!m.revisado])

const j = (x) => JSON.stringify(x).replace(/\$j\$/g, '')
console.log(`do $$
declare
  m jsonb := $j$${j(melodias)}$j$;
  e jsonb := $j$${j(enlaces.map((x) => [x.hora, x.parte, x.orden, x.melodia, x.modo, x.desde, x.hasta, x.nota || null]))}$j$;
  t jsonb := $j$${j(transp.map((x) => [x.hora, x.parte, x.variante, x.semitonos]))}$j$;
  x jsonb; n int;
begin
  for x in select value from jsonb_array_elements(m) loop
    insert into public.melodia (clave, abc, descripcion, fuente, revisado)
    values (x->>0, x->>1, x->>2, x->>3, (x->>4)::boolean)
    on conflict (clave) do update set abc = excluded.abc, descripcion = excluded.descripcion,
      fuente = excluded.fuente, revisado = excluded.revisado;
  end loop;

  delete from public.oficio_parte_melodia opm using public.oficio_parte op, public.oficio o, public.hora_liturgica h
  where opm.oficio_parte_id = op.id and op.oficio_id = o.id and o.hora_id = h.id
    and o.semana_id = ${Number(semana)} and o.dia_id = ${Number(dia)} and h.slug in (${horasUsadas.map((h) => `'${h}'`).join(', ')});

  for x in select value from jsonb_array_elements(e) loop
    insert into public.oficio_parte_melodia (oficio_parte_id, melodia_id, orden, modo, linea_desde_id, linea_hasta_id, nota)
    select op.id, me.id, (x->>2)::smallint, x->>4, ld.id, lh.id, x->>7
    from public.oficio o
    join public.hora_liturgica h on h.id = o.hora_id and h.slug = x->>0
    join public.oficio_parte op on op.oficio_id = o.id and op.orden = (x->>1)::int
    join public.contenido_linea ld on ld.oficio_parte_id = op.id and ld.orden = (x->>5)::int
    join public.contenido_linea lh on lh.oficio_parte_id = op.id and lh.orden = (x->>6)::int
    join public.melodia me on me.clave = x->>3
    where o.semana_id = ${Number(semana)} and o.dia_id = ${Number(dia)};
    get diagnostics n = row_count;
    if n <> 1 then raise exception 'enlace sin resolver: %', x; end if;
  end loop;

  for x in select value from jsonb_array_elements(t) loop
    update public.variante_cifrado vc set transposicion = (x->>3)::smallint
    from public.oficio_parte op, public.oficio o, public.hora_liturgica h
    where vc.oficio_parte_id = op.id and op.oficio_id = o.id and o.hora_id = h.id
      and o.semana_id = ${Number(semana)} and o.dia_id = ${Number(dia)}
      and h.slug = x->>0 and op.orden = (x->>1)::int and vc.nombre = x->>2;
    get diagnostics n = row_count;
    if n <> 1 then raise exception 'variante sin resolver: %', x; end if;
  end loop;
end $$;`)
console.error(`${melodias.length} melodías, ${enlaces.length} enlaces (${enlaces.filter((x) => x.modo === 'estrofa').length} en modo estrofa), ${transp.length} transposiciones`)
