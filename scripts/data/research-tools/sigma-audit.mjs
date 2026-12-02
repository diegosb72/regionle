// Read-only audit of Sigma's archived Markdown uploads. It checks coverage, local bytes and
// syntactic evidence, NOT whether any linked page was opened or a historical claim is true.
//
//   node scripts/data/research-tools/sigma-audit.mjs --write  initial local manifest + matrix
//   node scripts/data/research-tools/sigma-audit.mjs          verify the same bytes and matrix
//
// The first command deliberately refuses to bless changed manuscript bytes if a manifest already
// exists. Investigate such a change instead of silently re-pinning it. No public profile is written.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const ARCHIVE = path.join(ROOT, 'scripts/data/profiles-research/sigma-uploads');
const MANIFEST = path.join(ARCHIVE, 'MANIFEST-LOCAL-SHA256.txt');
const MATRIX = path.join(ARCHIVE, 'MATRIZ-DE-COTEJO.md');
const ASSIGNMENT = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/data/profiles-completion-batches.json'), 'utf8'));
const ROUNDS = [{ name: 'P0', codes: ASSIGNMENT.pilot.user }, ...ASSIGNMENT.rounds.map((round, i) => ({ name: `T${i + 1}`, codes: round.user }))];
const SIGMA = new Set(ROUNDS.flatMap(({ codes }) => codes));
const CHEPIN = new Set([...ASSIGNMENT.pilot.agent, ...ASSIGNMENT.rounds.flatMap((round) => round.agent)]);
const P0_REVIEWED = new Set(['AD', 'CA', 'JP', 'NZ', 'SH']);
const PARTIAL = new Set(['AT', 'AX', 'BE', 'BG', 'CH', 'FI', 'IE', 'IT', 'LU']);
const BLOCKED = new Set(['TF']);
// Fecha fijada por la sesión que encargó el cotejo; el reloj del entorno no determina
// las fechas de consulta que un manuscrito pueda atribuirse a sí mismo.
const REVIEW_AS_OF = '2026-11-15';
const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');
const isoDate = (text) => /^\d{4}-\d\d-\d\d$/.test(text) ? text : /^\d\d-\d\d-\d{4}$/.test(text) ? `${text.slice(6)}-${text.slice(3, 5)}-${text.slice(0, 2)}` : null;
const fail = (why) => { throw new Error(`Auditoría Sigma: ${why}`); };

export function inspectArchive(dir = ARCHIVE) {
  const byCode = new Map();
  const entries = [];
  const counts = [];
  for (let i = 1; i <= 15; i++) {
    const batch = `batch-${String(i).padStart(2, '0')}`;
    const names = fs.readdirSync(path.join(dir, batch)).filter((name) => name.endsWith('.md')).sort();
    const count = { batch, sigma: 0, chepin: 0, br: 0, aux: 0, total: names.length };
    for (const name of names) {
      const rel = `${batch}/${name}`;
      const bytes = fs.readFileSync(path.join(dir, rel));
      const stem = name.slice(0, -3);
      const code = /^(?:AD|CA|JP|NZ|SH)-2$/.test(stem) ? stem.slice(0, 2) : stem;
      const kind = SIGMA.has(code) ? 'sigma' : CHEPIN.has(code) ? 'chepin' : code === 'BR' ? 'br' : /^sigma-(?:P0|T\d+)_(?:README|TEMPLATE)$/.test(stem) ? 'aux' : null;
      if (!kind) fail(`archivo inesperado: ${rel}`);
      count[kind]++;
      entries.push({ rel, sha: sha256(bytes), kind, code });
      if (kind === 'aux') continue;
      if (byCode.has(code)) fail(`${code}: duplicado ${rel} y ${byCode.get(code).rel}`);
      const text = bytes.toString('utf8');
      const sections = [...text.matchAll(/^## ([1-8])\.\s/gm)].map((match) => Number(match[1]));
      if (sections.join(',') !== '1,2,3,4,5,6,7,8') fail(`${rel}: faltan apartados 1–8 o su orden es incorrecto`);
      const sourceBlock = text.split(/^## 2\.\s.*$/m)[1]?.split(/^## 3\.\s.*$/m)[0] ?? '';
      const sourceRows = sourceBlock.split('\n').filter((line) => /^\|\s*https:\/\//.test(line));
      const urls = sourceRows.map((line) => line.match(/^\|\s*(https:\/\/\S+?)\s*\|/)?.[1]);
      if (!urls.length || urls.some((url) => !url)) fail(`${rel}: no hay URL HTTPS en la tabla de fuentes §2`);
      for (const url of urls) {
        const parsed = new URL(url);
        if (parsed.protocol !== 'https:' || parsed.username || parsed.password || !parsed.hostname) fail(`${rel}: URL insegura ${url}`);
      }
      const dates = sourceRows.map((line) => isoDate(line.split('|').at(-2).trim()));
      const photoClaim = text.split(/^## 1\.\s.*$/m)[1]?.split(/^## 2\.\s.*$/m)[0].match(/Fotografías actuales:\s*\*?\*?(\d+)/i)?.[1];
      const photos = JSON.parse(fs.readFileSync(path.join(ROOT, `public/data/profiles/${code}.json`), 'utf8')).photos?.length ?? 0;
      byCode.set(code, {
        rel, kind, urls, dates, photoClaim: photoClaim ? Number(photoClaim) : null, photos,
        pending: /PENDIENTE/i.test(text),
        wikipedia: urls.some((url) => /(?:^|\.)wikipedia\.org\b/i.test(new URL(url).hostname)),
        grokipedia: urls.some((url) => /(?:^|\.)grokipedia\.com\b/i.test(new URL(url).hostname)),
      });
    }
    counts.push(count);
  }
  const expected = new Set([...SIGMA, ...CHEPIN, 'BR']);
  if (entries.length !== 283 || byCode.size !== 249 || entries.filter((entry) => entry.kind === 'aux').length !== 34 || [...expected].some((id) => !byCode.has(id))) fail('el inventario no coincide con el reparto de 249 códigos + 34 auxiliares');
  if (SIGMA.size !== 124 || CHEPIN.size !== 124 || [...SIGMA].some((id) => CHEPIN.has(id))) fail('el reparto Sigma/Chepin no es 124/124 disjunto');
  return { byCode, entries, counts };
}

export function matrixOf({ byCode, counts }) {
  const withWiki = [...SIGMA].filter((code) => byCode.get(code).wikipedia).length;
  const withGrok = [...SIGMA].filter((code) => byCode.get(code).grokipedia).length;
  const pending = [...SIGMA].filter((code) => byCode.get(code).pending).length;
  const future = [...SIGMA].filter((code) => byCode.get(code).dates.some((date) => date > REVIEW_AS_OF)).length;
  const photoMismatch = [...SIGMA].filter((code) => { const row = byCode.get(code); return row.photoClaim !== null && row.photoClaim !== row.photos; });
  const photoUnknown = [...SIGMA].filter((code) => byCode.get(code).photoClaim === null).length;
  const sourceSizes = [...SIGMA].reduce((acc, code) => { const n = byCode.get(code).urls.length; acc[n] = (acc[n] ?? 0) + 1; return acc; }, {});
  const lines = [
    '# Matriz de cotejo de los 15 lotes Sigma', '',
    '**Alcance de esta matriz:** auditoría reproducible de los archivos locales y de las URL escritas en su tabla §2. **No** prueba que una página abra, su autoría/licencia, el día declarado de consulta ni la veracidad de fechas y banderas. Nunca autoriza a importar un manuscrito. Los SHA-256 del manifiesto son de **esta copia local**, no del ZIP de GitHub (no descargable aquí).', '',
    `**Cobertura:** ${counts.reduce((n, row) => n + row.total, 0)} Markdown = 124 Sigma + 124 Chepin + BR + 34 auxiliares. Los ${pending} Sigma dejan algo \`PENDIENTE\`; Wikipedia está en ${withWiki} tablas §2 y Grokipedia en ${withGrok}. URL por ficha Sigma: ${Object.entries(sourceSizes).sort(([a], [b]) => Number(a) - Number(b)).map(([n, count]) => `${count} con ${n}`).join(', ')}. Estos son indicadores de riesgo, **no notas de calidad ni accesos certificados**.`, '',
    `**Anacronismo de procedencia:** la fecha declarada de consulta es 29-11-2026 en los ${future} expedientes Sigma; al ${REVIEW_AS_OF} (fecha de referencia de esta sesión) **está en el futuro**. No atribuir esa fecha a accesos reales ni a esta auditoría. Los originales se mantienen intactos.`, '',
    `**Comparación con las fichas generadas locales:** ${photoMismatch.length} expedientes afirman en §1 un número de fotos distinto al visible en \`public/data/profiles/\` (${photoMismatch.join(', ')}); otros ${photoUnknown} no indican allí un número detectable. El número puede reflejar una versión anterior: no reemplazar la galería actual a partir de ese texto.`, '',
    '## Archivos por lote físico', '',
    '| Lote | Sigma | Chepin | BR | Auxiliares | Total |', '| --- | ---: | ---: | ---: | ---: | ---: |',
    ...counts.map((row) => `| ${row.batch} | ${row.sigma} | ${row.chepin} | ${row.br} | ${row.aux} | ${row.total} |`),
    '', 'Los lotes físicos son alfabéticos: un T1 editorial aparece en varios lotes; `batch-14` y `batch-15` solo contienen auxiliares. Chepin y BR están **fuera de esta revisión de integración Sigma**.', '',
    '## Estado por código de la columna Sigma', '',
    `«P0 revisado» significa cinco **versiones locales cotejadas**, no aprobación del \`-2\` recibido. Las ${PARTIAL.size} revisiones parciales (${[...PARTIAL].join(', ')}) no cierran sus fichas ni aprueban los manuscritos. Los otros ${SIGMA.size - P0_REVIEWED.size - PARTIAL.size} aún no se han integrado selectivamente desde sus borradores; TF tiene una discrepancia documentada, pero sigue en ese grupo. Cada uno requiere cotejo individual de fuentes, historia y **todas** sus imágenes.`, '',
  ];
  for (const round of ROUNDS) {
    lines.push(`### ${round.name} · ${round.codes.length} códigos`, '', '| Código | Original archivado | URL §2 | Wikipedia / Grokipedia | Imagen pendiente | Fotos §1 / local | Estado editorial |', '| --- | --- | ---: | --- | --- | ---: | --- |');
    for (const code of round.codes) {
      const row = byCode.get(code);
      const status = P0_REVIEWED.has(code) ? `[P0 revisado, sin aprobar](../${code}.md)` : PARTIAL.has(code) ? `[Revisión parcial](../${code}.md)` : BLOCKED.has(code) ? `[Incidencia cotejada; sin integrar](../${code}.md)` : 'Sin cotejo individual';
      const weak = [row.wikipedia && 'Wikipedia', row.grokipedia && 'Grokipedia'].filter(Boolean).join(', ') || '—';
      const photos = row.photoClaim === null ? `— / ${row.photos}` : `${row.photoClaim} / ${row.photos}${row.photoClaim !== row.photos ? ' ⚠' : ''}`;
      lines.push(`| ${code} | [${row.rel}](${row.rel}) | ${row.urls.length} | ${weak} | ${row.pending ? 'Sí' : 'No'} | ${photos} | ${status} |`);
    }
    lines.push('');
  }
  lines.push('## Pendientes antes de llamar a una ficha «validada»', '',
    `1. Abrir y contrastar las fuentes de cada afirmación controvertida, en particular adopción, proporción, estatus y uso de una enseña; registrar URL, apartado y fecha de acceso verificable. La fecha 29-11-2026 de §2 es posterior al ${REVIEW_AS_OF}.`,
    '2. Comprobar cada hito frente a la historia y al dibujo del juego; no cambiar automáticamente los `-2`, las fichas Chepin ni BR. No añadir SVG de bandera como foto sin procedencia y licencia.',
    '3. Cotejar autor, licencia, pie y derechos de cabecera y fotos una por una. Conservar WebP y datos previos hasta justificar un cambio concreto.',
    '4. Regenerar **solo** las capas cotejadas, comparar fichas en ES/EN y desktop/móvil, y pasar unidades, tipos, build y E2E completos. Mostrar diferencias antes de enviar o publicar.', '',
    'Ver [revisión de entrada](REVISION-DE-ENTRADA.md) y [manifiesto de esta copia local](MANIFEST-LOCAL-SHA256.txt).', '');
  return lines.join('\n');
}

function main() {
  const audit = inspectArchive();
  const manifest = audit.entries.map(({ sha, rel }) => `${sha}  ${rel}`).join('\n') + '\n';
  if (fs.existsSync(MANIFEST) && fs.readFileSync(MANIFEST, 'utf8') !== manifest) fail('cambió un manuscrito desde que se calculó el manifiesto local; no regenerar sin investigar');
  if (process.argv.includes('--write')) {
    if (!fs.existsSync(MANIFEST)) fs.writeFileSync(MANIFEST, manifest);
    fs.writeFileSync(MATRIX, matrixOf(audit));
  } else if (!fs.existsSync(MANIFEST) || !fs.existsSync(MATRIX) || fs.readFileSync(MATRIX, 'utf8') !== matrixOf(audit)) fail('falta la matriz/manifiesto o no coincide; use --write solo tras revisar el origen');
  console.log(`${audit.entries.length} Markdown locales sin duplicados; 124 Sigma / 124 Chepin / BR / 34 auxiliares; SHA-256 y matriz coherentes. No certifica hechos ni fuentes.`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
