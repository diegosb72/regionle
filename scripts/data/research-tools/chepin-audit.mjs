// Auditoría LOCAL y solo de lectura de los cuatro envíos Chepin T4–T7.
// Verifica inventario, copias, estructura y señales de riesgo; NO abre las URL,
// valida las fuentes ni autoriza la integración en las fichas públicas.
// Uso: node scripts/data/research-tools/chepin-audit.mjs [--matrix|--commons-api-urls]
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const rel = 'scripts/data/profiles-research/chepin-uploads';
const archive = path.join(ROOT, rel);
const rounds = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/data/profiles-completion-batches.json'), 'utf8')).rounds;
const expected = new Map(rounds.slice(3, 7).flatMap((round, index) => round.agent.map((code) => [code, `T${index + 4}`])));
const reference = '2026-11-15'; // Fecha de referencia de la sesión, no fecha de consulta de ninguna URL.
const hash = (buf) => createHash('sha256').update(buf).digest('hex');
const fail = (message) => { throw new Error(`Auditoría Chepin: ${message}`); };

function validDate(value) {
  const match = /^(\d{2})-(\d{2})-(\d{4})$/.exec(value);
  if (!match) return null;
  const [, day, month, year] = match.map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
    ? `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}` : null;
}

export function inspect() {
  const files = [];
  for (let i = 1; i <= 4; i++) {
    const batch = `batch-${String(i).padStart(2, '0')}`;
    for (const name of fs.readdirSync(path.join(archive, batch)).sort()) {
      if (!/^(?:[A-Z]{2}-2|chepin-T[4-7]_(?:README|TEMPLATE))\.md$/.test(name)) fail(`nombre inesperado: ${batch}/${name}`);
      files.push({ batch, name, path: `${rel}/${batch}/${name}`, bytes: fs.readFileSync(path.join(archive, batch, name)) });
    }
  }
  const manifest = fs.readFileSync(path.join(archive, 'MANIFEST-LOCAL-SHA256.txt'), 'utf8').trimEnd().split('\n');
  const registered = new Map();
  for (const line of manifest) {
    const match = /^([a-f0-9]{64})  (scripts\/data\/profiles-research\/chepin-uploads\/batch-0[1-4]\/[^/]+\.md)$/.exec(line);
    if (!match || registered.has(match[2])) fail(`línea duplicada o mal formada: ${line}`);
    registered.set(match[2], match[1]);
  }
  if (files.length !== 76 || registered.size !== files.length) fail('deben existir 76 adjuntos y 76 hashes únicos');
  for (const f of files) if (registered.get(f.path) !== hash(f.bytes)) fail(`hash ausente o distinto: ${f.path}`);
  const batchCounts = Object.fromEntries([...new Set(files.map(f => f.batch))].map(b => [b, files.filter(f => f.batch === b).length]));
  if (Object.values(batchCounts).join(',') !== '20,20,20,16') fail('distribución física esperada: 20,20,20,16');
  const templates = files.filter(f => /_TEMPLATE\.md$/.test(f.name));
  if (templates.length !== 4 || new Set(templates.map(f => hash(f.bytes))).size !== 1) fail('deben existir cuatro plantillas idénticas');
  for (const [round, codes] of [...expected].reduce((map, [code, round]) => map.set(round, [...(map.get(round) ?? []), code]), new Map())) {
    const readme = files.find(f => f.name === `chepin-${round}_README.md`);
    if (!readme) fail(`falta README ${round}`);
    const listed = [...readme.bytes.toString('utf8').matchAll(/^\|\s*([A-Z]{2})\s*\|/gm)].map(m => m[1]);
    if (listed.length !== 17 || new Set(listed).size !== 17 || codes.some(c => !listed.includes(c))) fail(`${round}: README no cubre exactamente los 17 códigos`);
  }
  const entries = files.filter(f => /^[A-Z]{2}-2\.md$/.test(f.name));
  const codes = entries.map(f => f.name.slice(0, 2));
  if (entries.length !== 68 || new Set(codes).size !== 68 || codes.some(c => !expected.has(c))) fail('los expedientes no coinciden con Chepin T4–T7');
  const rows = entries.map(f => {
    const code = f.name.slice(0, 2), text = f.bytes.toString('utf8');
    if (!text.startsWith(`# ${code} — `) || !text.includes(`**Tanda:** Chepin ${expected.get(code)}`)) fail(`${code}: título o tanda equivocados`);
    const sections = [...text.matchAll(/^## ([1-8])\.\s/gm)].map(m => m[1]).join('');
    if (sections !== '12345678') fail(`${code}: apartados 1–8 incompletos o fuera de orden`);
    const section = n => text.split(new RegExp(`^## ${n}\\.`, 'm'))[1]?.split(/^## [1-8]\./m)[0] ?? '';
    const sourceLines = section(2).split('\n').filter(line => /^\|\s*https:\/\//.test(line));
    if (!sourceLines.length) fail(`${code}: sin URL HTTPS en §2`);
    const sources = sourceLines.map(line => {
      const [url, institution, claim, consulted] = line.split('|').slice(1, -1).map(s => s.trim());
      let parsed; try { parsed = new URL(url); } catch { fail(`${code}: URL no válida: ${url}`); }
      if (parsed.protocol !== 'https:' || parsed.username || parsed.password || !parsed.hostname) fail(`${code}: URL insegura: ${url}`);
      return { url, institution, claim, consulted, date: validDate(consulted) };
    });
    const milestones = section(6).split('\n').filter(line => /https:\/\/commons\.wikimedia\.org\/wiki\/File:/.test(line)).map(line => {
      const [when, description, type, source, image] = line.split('|').slice(1, -1).map(s => s.trim());
      const url = image.match(/https:\/\/commons\.wikimedia\.org\/wiki\/File:[^\s]+/)?.[0];
      const license = image.split(' — ').at(-1);
      if (!url || !/^(?:Public domain|CC0|CC BY-SA (?:2\.5|3\.0|4\.0))$/.test(license)) fail(`${code}: imagen/licencia no reconocida: ${image}`);
      return { when, description, type, source, url, license };
    });
    const dates = [...text.matchAll(/\b\d{2}-\d{2}-\d{4}\b/g)].map(m => m[0]).filter(d => !validDate(d));
    const local = JSON.parse(fs.readFileSync(path.join(ROOT, `public/data/profiles/${code}.json`), 'utf8'));
    const declared = section(5).match(/Estatus y fechas verificadas:[^\n]*?\badoptad[oa]\s+(?:en su forma actual\s+)?(?:el\s+)?(\d{2}-\d{2}-\d{4})/i)?.[1];
    const adopted = local.flag?.adopted ?? null;
    const preciseDate = /^\d{4}-\d{2}-\d{2}$/.test(adopted ?? '');
    const adoptionConflict = declared && preciseDate && validDate(declared) !== adopted ? `${declared} / ${adopted}` : null;
    // Un día propuesto en el manuscrito tampoco se valida porque la ficha solo dé el año o no dé fecha.
    const adoptionPrecisionPending = declared && validDate(declared) && !preciseDate ? `${declared} / ${adopted ?? 'sin fecha'}` : null;
    return {
      code, round: expected.get(code), batch: f.batch, path: f.path, title: text.split('\n')[0].slice(2),
      sources, milestones, invalidDates: [...new Set(dates)], adoptionConflict, adoptionPrecisionPending,
      photos: local.photos?.length ?? 0, flagOf: local.flag?.of ?? null,
      wiki: sources.some(({url}) => /wikipedia\.org|wikiwand\.com|grokipedia\.com|fandom\.com/i.test(new URL(url).hostname)),
      grok: sources.some(({url}) => new URL(url).hostname === 'grokipedia.com'),
      keep: /^- \*\*Resultado:\*\* conservar\./m.test(section(4)),
      noNewPhotos: /no se propone añadir nada/.test(section(7)),
      noBlock: /\*\*Faltan fuentes, derechos o traducción:\*\* no;/.test(section(8)),
    };
  });
  return { rows: rows.sort((a,b) => a.code.localeCompare(b.code)), files, batchCounts };
}

function printSummary(audit) {
  const { rows, files, batchCounts } = audit;
  const sources = rows.flatMap(r => r.sources), images = rows.flatMap(r => r.milestones);
  const counts = Object.fromEntries([...new Set(images.map(m => m.license))].sort().map(l => [l, images.filter(m => m.license === l).length]));
  console.log(`Adjuntos: ${files.length}, expedientes: ${rows.length} (T4–T7, 17 cada uno), guías: 8; 76/76 SHA-256 locales verificados.`);
  console.log(`Distribución: ${JSON.stringify(batchCounts)}. 4 plantillas idénticas; las 4 listas README cubren el reparto.`);
  console.log(`Secciones 1–8: ${rows.length}/${rows.length}. Fuentes §2: ${sources.length} URL HTTPS escritas (SIN probar que abran): ${sources.filter(s => s.consulted === '29-11-2026').length} con fecha declarada 29-11 y ${sources.filter(s => s.consulted === '30-11-2026').length} con 30-11; posteriores al ${reference}.`);
  console.log(`Wikipedia/Wikiwand/Grokipedia/Fandom en §2: ${rows.filter(r => r.wiki).length} expedientes; Grokipedia: ${rows.filter(r => r.grok).map(r => r.code).join(', ')}.`);
  console.log(`Imágenes citadas §6: ${images.length} referencias, ${new Set(images.map(m => m.url)).size} URL únicas; licencias DECLARADAS: ${JSON.stringify(counts)}. La validez real/histórica exige cotejo aparte.`);
  console.log(`§4 «conservar»: ${rows.filter(r => r.keep).length}; §7 «no añadir fotos»: ${rows.filter(r => r.noNewPhotos).length}; §8 «no faltan fuentes»: ${rows.filter(r => r.noBlock).length}. Galerías actuales: ${rows.reduce((sum, row) => sum + row.photos, 0)} fotos (no auditadas por ESTE inventario; véase la revisión individual posterior).`);
  console.log(`Fechas calendario imposibles: ${rows.filter(r => r.invalidDates.length).map(r => r.code + '=' + r.invalidDates.join(',')).join('; ') || 'ninguna'}. Fechas completas de adopción en conflicto con la ficha: ${rows.filter(r => r.adoptionConflict).map(r => r.code + '=' + r.adoptionConflict).join('; ') || 'ninguna'}.`);
  console.log(`Días de adopción declarados solo en manuscrito (la ficha da año o ninguna fecha, NO los corrobora): ${rows.filter(r => r.adoptionPrecisionPending).map(r => r.code + '=' + r.adoptionPrecisionPending).join('; ') || 'ninguno'}.`);
}

const audit = inspect();
if (process.argv.includes('--matrix')) {
  console.log('| Tanda | Código | Archivo original | URL §2 | Commons §6 | Observación local (no es validación histórica) |');
  console.log('| --- | --- | --- | ---: | ---: | --- |');
  for (const round of ['T4','T5','T6','T7']) for (const row of audit.rows.filter(r=>r.round===round)) {
    const alerts = [row.invalidDates.length && `fecha imposible: ${row.invalidDates.join(', ')}`,row.adoptionConflict && `adopción §5 / local: ${row.adoptionConflict}`,row.adoptionPrecisionPending && `día propuesto sin corroborar: ${row.adoptionPrecisionPending}`,row.grok && 'Grokipedia'].filter(Boolean).join('; ') || '—';
    console.log(`| ${round} | ${row.code} | [${row.batch}/${row.code}-2.md](${row.batch}/${row.code}-2.md) | ${row.sources.length} | ${row.milestones.length} | ${alerts} |`);
  }
} else if (process.argv.includes('--commons-api-urls')) {
  const titles = [...new Set(audit.rows.flatMap(r => r.milestones.map(m => decodeURIComponent(m.url.split('File:')[1]).replaceAll('_', ' '))))].sort();
  for (let i=0; i<titles.length; i+=20) {
    console.log(`Grupo ${1+i/20}: https://commons.wikimedia.org/w/api.php?action=query&format=json&formatversion=2&redirects=1&prop=imageinfo&iiprop=extmetadata&iiextmetadatafilter=LicenseShortName&titles=${encodeURIComponent(titles.slice(i,i+20).map(t=>`File:${t}`).join('|'))}`);
  }
} else printSummary(audit);
