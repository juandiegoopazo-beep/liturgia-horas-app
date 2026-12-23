// Genera, para cada hora, un bloque SQL "DO" autocontenido con los datos en
// JSON compacto (arreglos en vez de objetos). Sirve para cargar por el
// conector de Supabase (execute_sql) sin funciones auxiliares en la base.
//
// Uso: node scripts/importar/generar_carga_compacta.mjs <dia.json> <semana_id> <dia_id> <carpeta_salida>
// Escribe <carpeta_salida>/<hora>.sql

import fs from 'node:fs'
import path from 'node:path'

const [archivo, semana, dia, salida] = process.argv.slice(2)
const { horas } = JSON.parse(fs.readFileSync(archivo, 'utf8'))
fs.mkdirSync(salida, { recursive: true })

for (const h of horas) {
  // parte: [tipo, titulo, postura, rubrica, [lineas], [[nombre, melodia, nota, [[linea, pos, desp, orden, opc, acorde]]]]]
  const datos = h.partes.map((p) => [
    p.tipo, p.titulo, p.postura, p.rubrica, p.lineas,
    p.variantes.map((v) => [v.nombre, v.melodia, v.nota,
      v.acordes.map((a) => [a.linea, a.posicion, a.desplazamiento, a.orden, a.opcional ? 1 : 0, a.nombre])]),
  ])
  const json = JSON.stringify(datos)
  if (json.includes('$j$')) throw new Error('el texto contiene $j$')
  const sql = `do $$
declare
  d jsonb := $j$${json}$j$;
  v_oficio bigint; v_op bigint; v_var bigint; v_lin bigint; lineas bigint[];
  p jsonb; v jsonb; a jsonb; i int := 0; k int; j int;
begin
  delete from public.oficio where semana_id = ${semana} and dia_id = ${dia}
    and hora_id = (select id from public.hora_liturgica where slug = '${h.slug}');
  insert into public.oficio (semana_id, dia_id, hora_id, titulo)
  values (${semana}, ${dia}, (select id from public.hora_liturgica where slug = '${h.slug}'), '${h.titulo.replace(/'/g, "''")}')
  returning id into v_oficio;
  for p in select value from jsonb_array_elements(d) loop
    i := i + 1;
    insert into public.oficio_parte (oficio_id, parte_id, orden, titulo, postura, rubrica)
    values (v_oficio, (select id from public.parte_liturgica where slug = p->>0), i, p->>1, (p->>2)::public.postura, p->>3)
    returning id into v_op;
    lineas := array[]::bigint[];
    for k in 0 .. jsonb_array_length(p->4) - 1 loop
      insert into public.contenido_linea (oficio_parte_id, orden, texto) values (v_op, k + 1, p->4->>k) returning id into v_lin;
      lineas := lineas || v_lin;
    end loop;
    for k in 0 .. jsonb_array_length(p->5) - 1 loop
      v := p->5->k;
      insert into public.variante_cifrado (oficio_parte_id, orden, nombre, melodia, nota)
      values (v_op, k + 1, v->>0, v->>1, v->>2) returning id into v_var;
      for j in 0 .. jsonb_array_length(v->3) - 1 loop
        a := v->3->j;
        insert into public.acorde (nombre) values (a->>5) on conflict (nombre) do nothing;
        insert into public.contenido_linea_acorde (contenido_linea_id, variante_id, posicion, desplazamiento, orden, opcional, acorde_id)
        values (lineas[(a->>0)::int + 1], v_var, (a->>1)::int, (a->>2)::smallint, (a->>3)::smallint, (a->>4)::int = 1,
                (select id from public.acorde where nombre = a->>5));
      end loop;
    end loop;
  end loop;
end $$;
`
  fs.writeFileSync(path.join(salida, `${h.slug}.sql`), sql)
  console.log(h.slug, sql.length, 'bytes')
}
