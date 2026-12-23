# Liturgia de las Horas · Verano de Misión País

PWA para organizar y mostrar la Liturgia de las Horas (edición Movimiento
Apostólico Manquehue) en las actividades de Verano de Misión País.

**Stack:** React + Vite · Supabase · Netlify · PWA (vite-plugin-pwa)

## Desarrollo

```bash
npm install
cp .env.example .env.local   # completar con URL y anon key de Supabase (opcional)
npm run dev
```

Sin variables de Supabase la app funciona con **datos de ejemplo** (`src/data/mock.js`).
Con Supabase configurado, si un oficio todavía no tiene contenido cargado también
muestra el ejemplo (con un aviso).

| Script            | Qué hace                                        |
| ----------------- | ----------------------------------------------- |
| `npm run dev`     | Servidor de desarrollo                          |
| `npm run build`   | Build de producción (incluye service worker)    |
| `npm run preview` | Sirve el build localmente                       |
| `npm run lint`    | oxlint                                          |
| `npm run icons`   | Regenera íconos PWA desde `public/favicon.svg`  |

## Navegación

`/` → Semana → `/semana/:semana` → Día → `/semana/:semana/:dia` → Hora →
`/semana/:semana/:dia/:hora` (oficio, con selector **Coro / Acordes**).

## Modelo de datos (Supabase)

Migraciones en `supabase/migrations/`:

1. `…_esquema_inicial.sql` — tablas, vista, RLS (lectura pública).
2. `…_catalogos.sql` — semanas, días, horas, tipos de parte y versiones.
3. `…_permisos_lectura.sql` — `GRANT SELECT` para `anon`/`authenticated`.
4. `…_contenido_estructurado.sql` — elimina `contenido_parte`; líneas, acordes y anotaciones.
5. `…_variantes_y_rubricas.sql` — I Vísperas, tipos de parte (invitatorio, responsorio breve, Padre Nuestro),
   `oficio_parte.rubrica`, `variante_cifrado` (tonalidades/cejillo) y `desplazamiento`/`opcional` en los acordes.

```
semana_salterio (I–IV) ─┐
dia_semana (dom–sáb)  ──┼─> oficio ──< oficio_parte >── parte_liturgica (postura por defecto)
hora_liturgica        ──┘                  │
                                     contenido_linea ──< contenido_linea_acorde >── acorde
                                           │
                                           └──< anotacion
```

- **oficio**: una hora concreta. `semana_id`/`dia_id` son `NULL` cuando no aplican
  (Completas → ciclo semanal sin semana; Oficio de difuntos → sin semana ni día).
- **oficio_parte**: partes en orden; `postura` (`de_pie` / `sentado`) sobrescribe
  la postura por defecto del tipo de parte.
- **oficio_parte_detalle** (vista): partes con postura ya resuelta.
- **contenido_linea**: cada línea de letra en texto plano (`''` = separador de estrofa).
  Es la misma para las dos vistas: *coro* muestra solo el texto, *acordes* agrega el cifrado.
- **variante_cifrado**: cifrados alternativos de una parte (p. ej. invocación en MiM y ReM, salmo con o sin cejillo).
- **contenido_linea_acorde**: acorde de una variante sobre la palabra `posicion` (índice desde 0) y la sílaba
  `desplazamiento` (caracteres desde el inicio de la palabra); `opcional` = entre paréntesis en el libro.
- **acorde**: catálogo único (`Sol`, `Re7`…) con digitación/explicación/medios opcionales.
- **anotacion**: notas sobre una línea (explicación, referencia bíblica, enlace).

Para escribir contenido con acordes se usa el formato `[Sol]Oh Dios, tú eres mi [Re]Dios`
(`parsearCifrado` en `src/lib/cifrado.js` lo convierte a texto + índices de palabra; avisa si
un acorde estaba a mitad de palabra).

Aplicar migraciones con la CLI de Supabase:

```bash
npx supabase link --project-ref <ref>
npx supabase db push
```

## Deploy (Netlify)

`netlify.toml` ya define build (`npm run build` → `dist`) y el redirect SPA.
En Netlify: *Add new site → Import from Git* → elegir este repo, y agregar
`VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` en *Environment variables*.

## Contenido

Cargado: **Domingo I** (I Vísperas, Laudes, Hora Intermedia, II Vísperas).
Fuente y proceso: `contenido/` y `scripts/importar/LEEME.md`; casos para revisar en
`contenido/semana-1/domingo-revision.md`.
