// Huellas md5 del contenido de cada hora (texto y acordes), para comparar con la base después de cargar.
// Uso: node scripts/importar/huellas.mjs <dia.json>
import fs from 'node:fs'
import crypto from 'node:crypto'
const md5 = (s) => crypto.createHash('md5').update(s, 'utf8').digest('hex')
const { horas } = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'))
for (const h of horas) {
  const texto = h.partes.flatMap((p, i) => p.lineas.map((t, k) => `${i + 1}|${k + 1}|${t}`)).join('\n')
  const acordes = h.partes.flatMap((p, i) => p.variantes.flatMap((v, k) => [...v.acordes]
    .sort((a, b) => a.linea - b.linea || a.posicion - b.posicion || a.orden - b.orden)
    .map((a) => `${i + 1}|${k + 1}|${a.linea + 1}|${a.posicion}|${a.desplazamiento}|${a.orden}|${a.opcional}|${a.nombre}`))).join('\n')
  console.log(h.slug.padEnd(18), md5(texto), md5(acordes))
}
