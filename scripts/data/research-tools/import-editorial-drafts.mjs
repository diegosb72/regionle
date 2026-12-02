// One-off transcription of the remaining Sigma/Chepin proposals. NOT a fact-check or a build step:
// edits to the generated editorial JSON are not automatically overwritten by npm run data:profiles.
// Run deliberately with --write after changing profiles-editorial-draft-overrides.json.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const read = (file) => JSON.parse(fs.readFileSync(path.join(ROOT, file), 'utf8'));
const directory = 'scripts/data/profiles-research';
const { _: _curated, ...curated } = read('scripts/data/profiles-editorial.json');
const { _: _fixes, ...fixes } = read('scripts/data/profiles-fixes.json');
const overrides = read('scripts/data/profiles-editorial-draft-overrides.json');
const assignment = read('scripts/data/profiles-completion-batches.json');
const sigma = new Set([...assignment.pilot.user, ...assignment.rounds.flatMap((round) => round.user)]);
const chepin = new Set([...assignment.pilot.agent, ...assignment.rounds.flatMap((round) => round.agent)]);
const ids = read('public/data/index.json').countries.filter((country) => country.fl).map((country) => country.id).sort();

const drafts = new Map();
for (const owner of ['sigma-uploads', 'chepin-uploads']) {
  for (const batch of fs.readdirSync(path.join(ROOT, directory, owner)).filter((name) => /^batch-\d\d$/.test(name))) {
    for (const filename of fs.readdirSync(path.join(ROOT, directory, owner, batch)).filter((name) => /^[A-Z]{2}(?:-2)?\.md$/.test(name))) {
      const id = filename.slice(0, 2);
      if ((owner === 'sigma-uploads' && !sigma.has(id)) || (owner === 'chepin-uploads' && !chepin.has(id))) continue;
      if (drafts.has(id)) throw new Error(`${id}: more than one assigned draft`);
      drafts.set(id, `${directory}/${owner}/${batch}/${filename}`);
    }
  }
}
const section = (text, n) => text.match(new RegExp(`^## ${n}\\. [^\\n]*\\n([\\s\\S]*?)(?=^## [1-8]\\. |$(?![\\s\\S]))`, 'm'))?.[1] ?? '';
const field = (text, key) => text.match(new RegExp(`^(?:-\\s*)?\\*\\*${key}\\*\\*\\s*(.*)$`, 'mi'))?.[1]?.trim();
const natural = (text, lang) => (text ?? '')
  .replace(/\[([^\]]+)\]\(https?:\/\/[^)]+\)/g, '$1')
  .replace(/\*+|`/g, '')
  .replace(/"([^"\n]+)"/g, lang === 'es' ? '«$1»' : '“$1”')
  .replace(/\s+/g, ' ').trim();
const intro = (sectionText, lang) => {
  const label = lang === 'es' ? 'ES, párrafo 1:' : 'EN, paragraph 1:';
  let text = natural(field(sectionText, label), lang);
  // The Chepin introductions embed an often disputed adoption day and repeat the whole flag
  // description. The territorial account belongs here; the flag gets its own section.
  text = text.replace(lang === 'es' ? /, cuya bandera\b.*$/iu : /, whose (?:national )?flag\b.*$/iu, '.');
  return text;
};
const provisional = (urls) => Object.entries(urls).map(([lang, url]) => ({
  title: lang === 'es'
    ? { es: 'Wikipedia en español · referencia provisional', en: 'Spanish Wikipedia · provisional reference' }
    : { es: 'Wikipedia en inglés · referencia provisional', en: 'English Wikipedia · provisional reference' },
  url,
}));
const output = {
  _: 'Integración local de los manuscritos Sigma/Chepin para cubrir los 249 países/territorios, sin cotejo exhaustivo. Cada sección es un borrador editorial ES/EN, no una ficha validada. Las referencias de Wikipedia de la ficha previa se conservan como referencias PROVISIONALES, no como texto principal ni prueba de cada afirmación. Las fuentes propuestas en §2 de cada manuscrito no se han certificado; localizarlo por código bajo scripts/data/profiles-research/{sigma,chepin}-uploads/. No copiar fechas de consulta futuras de esos archivos. Las correcciones puntuales se registran en profiles-editorial-draft-overrides.json. No se cambian fotos, dibujos, historia, cronologías ni textos ya revisados.',
};
const counts = { about: 0, flag: 0 };
for (const id of ids) {
  const needAbout = id !== 'BR' && !fixes[id]?.about && !curated[id]?.about;
  const needFlag = id !== 'BR' && !fixes[id]?.flag?.text && !curated[id]?.flag?.text && !fixes[id]?.flag?.of;
  if (!needAbout && !needFlag) continue;
  const file = drafts.get(id);
  if (!file) throw new Error(`${id}: no assigned manuscript for an unfilled section`);
  const md = fs.readFileSync(path.join(ROOT, file), 'utf8');
  const previous = read(`public/data/profiles/${id}.json`);
  const entry = { sources: {} };
  if (needAbout) {
    const block = section(md, 3);
    entry.about = overrides[id]?.about ?? { es: [intro(block, 'es')], en: [intro(block, 'en')] };
    entry.sources.about = provisional(previous.read);
    counts.about++;
  }
  if (needFlag) {
    const block = section(md, 5);
    entry.flag = { text: overrides[id]?.flag ?? {
      es: [natural(field(block, 'ES, explicación:'), 'es')],
      en: [natural(field(block, 'EN, explanation:'), 'en')],
    } };
    entry.sources.flag = provisional(previous.readFlag);
    counts.flag++;
  }
  for (const [part, text] of [['about', entry.about], ['flag', entry.flag?.text]]) {
    if (!text) continue;
    if (text.es.length !== text.en.length || !text.es.length || ![...text.es, ...text.en].every((p) => p.length >= 40 && /[.!?][»”]?$/.test(p) && !/\*|\s{2}|\n|https?:|[{}\[\]<>|=]/.test(p)))
      throw new Error(`${id}: ${part} needs equally many clean, complete ES/EN paragraphs in ${file}`);
  }
  output[id] = entry;
}
for (const id of Object.keys(overrides)) if (!output[id]) throw new Error(`${id}: override for a country with no missing sections`);
if (counts.about !== 160 || counts.flag !== 149 || Object.keys(output).length !== 161) throw new Error(`Unexpected coverage: ${JSON.stringify(counts)}, ${Object.keys(output).length - 1} sheets`);
const dest = 'scripts/data/profiles-editorial-drafts.json';
if (process.argv.includes('--write')) fs.writeFileSync(path.join(ROOT, dest), `${JSON.stringify(output, null, 2)}\n`);
console.log(`${Object.keys(output).length - 1} manuscripts used: ${counts.about} introductions, ${counts.flag} own-flag accounts + 2 inherited flags (SH from GB, BQ from NL). ${process.argv.includes('--write') ? `Wrote ${dest}` : 'Pass --write to transcribe.'}`);
for (const [id, entry] of Object.entries(output)) {
  if (id === '_') continue;
  const first = entry.about?.es[0];
  if (first && (first.length < 95 || /^.{0,40}bandera\b/i.test(first) || /cuya bandera|whose flag|, whose national flag/i.test(first))) console.log(`Check ${id} intro: ${first}`);
}
