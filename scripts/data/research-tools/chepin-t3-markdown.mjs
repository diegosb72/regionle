import fs from 'node:fs';
import { dossiers } from './chepin-t3-data.mjs';
const research='scripts/data/profiles-research/';
const ids='KH KP LB MN MO MY OM PK PS QA SA SY TL TM TW UZ YE'.split(' ');
const read=(name)=>JSON.parse(fs.readFileSync(`scripts/data/${name}.json`,'utf8'));
const hist=read('profiles-history'), times=read('profiles-times'), release=read('release-gallery').countries;
const countries=JSON.parse(fs.readFileSync('public/data/index.json','utf8')).countries;
const flags=JSON.parse(fs.readFileSync('public/data/flags.json','utf8'));
const credits=JSON.parse(fs.readFileSync('public/data/flag-credits.json','utf8'));
const src=(d,key)=>{const v=d.refs[key];if(!v)throw Error(`source ${key}`);return `[${v.es}](${v.url})`};
const joined=(d,keys)=>keys.map(k=>src(d,k)).join('; ');
const commons=(title)=>`https://commons.wikimedia.org/wiki/File:${encodeURIComponent(title.replaceAll(' ','_'))}`;
function stageImage(t){
  if(t.now) return 'Dibujo actual del juego / current game drawing; no se propone una imagen nueva.';
  const rows=t.past ? (flags.past?.[t.id]??[]).filter(x=>x[2]===t.past[0]&&x[3]===t.past[1]&&(!t.pastFile||x[0]===t.pastFile))
    : flags.gone.filter(x=>x[0]===t.gone);
  if(rows.length!==1)throw Error(`ambiguous time image: ${t.id} ${t.from}`);
  const file=t.past?rows[0][0]:rows[0][3];
  const source=credits.files[file];if(!source)throw Error(`missing pinned SVG credit: ${file}`);
  const [title,author,licence]=source, terms=credits.licences[licence];if(!title||!terms)throw Error(`missing terms: ${file}`);
  return `[${title}](${commons(title)}) — ${terms[0]}${author && !/^No machine-readable|^See File History|^This \(/.test(author)?` (${author})`:''}; SVG ya fijado, sin descarga ni reemplazo / existing pinned SVG, not a new candidate. ${t.past?`\`past:${JSON.stringify(t.past)}\` (identificador técnico, no fecha)`:''}`;
}
for(const id of ids){
  const d=dossiers[id], old=JSON.parse(fs.readFileSync(`public/data/profiles/${id}.json`,'utf8'));
  const info=countries.find(c=>c.id===id);
  const h=hist[id], illustrated=times[id]?.times;
  const events=illustrated??h.flagHistory;
  if(events.length!==d.audit.length)throw Error(`unsourced stage ${id}`);
  const out=[];const add=(x='')=>out.push(x);
  add(`# ${id} — ${d.name}`);add();add(`**Tanda:** Chepin T3 · **Responsable:** Chepin · **Estado:** ${id==='OM'?'integrado para revisión, PENDIENTE gráfico del anexo':'integrado para revisión local'} · **Consultas:** 2026-11-15.`);add();
  add('## 1. Lo que ya muestra la ficha');add();
  add(`- Página: \`#/banderas/paises/${id}\` · \`#/flags/countries/${id}\`. ${info?.n?.es??d.name} en el juego; la bandera es ${id==='MO'?'regional (la nacional es la de China)':'la de la entidad descrita, no una propuesta'}; ${id==='TW'?'corresponde a la República de China, hoy usada en Taiwán.':'se mantiene el dibujo actual.'}`);
  add(`- La presentación y la explicación de la bandera venían de extractos de Wikipedia, que ahora se sustituyen por redacción propia con fuentes por sección. La historia territorial publicada se transcribe y revisa en §4; no se borra ni rehace por sistema.`);
  add(`- Cronología: **${illustrated?'ilustrada':'textual'}**, ${events.length} hitos revisados abajo. Galería: **${old.photos?.length??0} fotos** (cabecera incluida), con autores y licencias conservados salvo las correcciones expresas de §7. Fecha corta previa: \`${old.flag?.adopted??'sin dato'}\`; proporción previa: \`${old.flag?.ratio??'sin dato'}\`.`);
  add();add('## 2. Fuentes abiertas y afirmaciones verificadas');add();
  add('Cada URL acredita la afirmación de su fila; las fuentes institucionales tienen preferencia para normas. Las fuentes independientes contrastan años y contexto sin prevalecer sobre un texto legal legible. «Consulta» es el día de esta revisión, no la fecha de publicación del documento.');add();
  add('| URL HTTPS | Institución / documento | Qué acredita (no más) | Consulta |');add('| --- | --- | --- | --- |');
  for(const [key,value] of Object.entries(d.refs))add(`| [${value.es}](${value.url}) | ${value.en} | ${value.claim.replaceAll('|','/')} | 2026-11-15 |`);
  add();add('## 3. Presentación original para la ficha (ES/EN)');add();
  for(let i=0;i<d.about.es.length;i++){add(`**ES ${i+1}:** ${d.about.es[i]}`);add();add(`**EN ${i+1}:** ${d.about.en[i]}`);add();}
  add(`**Fuentes de geografía e instituciones:** ${joined(d,d.use.about)}. Las relaciones y lugares de los párrafos anteriores se cotejan con estas fuentes; no se trasladan fechas de una galería fotográfica a la historia.`);add();
  add('## 4. Historia territorial publicada: revisión');add();
  add(`**Resultado:** ${d.review}`);add();
  h.history.es.forEach((v,i)=>{add(`**ES ${i+1} (conservado):** ${v}`);add();add(`**EN ${i+1} (retained):** ${h.history.en[i]}`);add();});
  add(`**Fuentes incorporadas a la sección histórica:** ${joined(d,d.use.history)}. No se convierte una fecha de bandera en fecha de independencia.`);add();
  add('## 5. Bandera que dibuja el juego: explicación propia');add();
  const facts=JSON.parse(fs.readFileSync('scripts/data/profiles-fixes.json','utf8'))[id]?.flag??{};
  add(`**Estatus y fechas:** ${id==='MO'?'enseña oficial de la región especial, distinta del pabellón nacional chino':id==='TW'?'bandera de la República de China usada en Taiwán; estatus internacional disputado':'enseña nacional o estatal, no una propuesta'}; dato corto integrado: \`${facts.adopted??old.flag?.adopted??'sin día seguro'}\`${facts.changed?`, cambio ${facts.changed}`:''}. Las precisiones sobre diseño, uso y norma siguen abajo.`);add();
  for(let i=0;i<d.flag.es.length;i++){add(`**ES ${i+1}:** ${d.flag.es[i]}`);add();add(`**EN ${i+1}:** ${d.flag.en[i]}`);add();}
  add('**Partes respaldadas:**');for(const p of d.parts??[])add(`- **${p.es[0]} / ${p.en[0]}:** ${p.es[1]} / ${p.en[1]}`);add();
  add(`**Fuentes de estatus, partes y fechas:** ${joined(d,d.use.flag)}. La lista solo incluye elementos documentados; una interpretación oficial se presenta como tal.`);add();
  add('## 6. Todos los hitos actuales, su clase y sus dibujos');add();
  add(`**Naturaleza:** ${illustrated?'etapas ilustradas preexistentes; sus claves de catálogo no prueban un año. Se mantienen los SVG sin descargas ni cambios.':'hitos textuales documentados; no se inventan SVG anteriores.'}`);add();
  add('| Fecha/intervalo visible · clase de enseña | Hecho ES / EN | Fuente del hito | Imagen, título de Commons y licencia si existe |');add('| --- | --- | --- | --- |');
  events.forEach((e,i)=>{
    const date=e.when?`${e.when.es} / ${e.when.en}`:`${e.from}–${e.to??'hoy / today'}`;
    const kind=e.past?'pabellón previo / former flag':e.gone?'Estado anterior / former state':e.now?'dibujo actual / current design':'hito textual / text-only milestone';
    const label=e.name?.es??'';
    const image=illustrated?stageImage({...e,id}):'No hay dibujo propuesto / No image proposed.';
    add(`| **${date}** · ${kind}${label?` · ${label}`:''} | ${e.text.es} / ${e.text.en} | ${joined(d,d.audit[i])} | ${image} |`);
  });
  add();add(`**Huecos, variantes y discrepancias:** ${d.gaps}`);add();
  add('## 7. Galería existente, pies y derechos');add();
  add(`Se revisaron las **${old.photos.length} fotos** (cabecera más galería). «Conservar» no significa que la foto sea una fuente histórica de banderas: son imágenes del territorio. Ninguna candidata nueva se incorpora; no hay cuota de ocho fotos. No se descarga, sustituye ni reencuadra ningún WebP.`);add();
  add('| Foto actual y enlace a Commons | Pie ES / EN tras revisión | Autor y licencia ya fijados | Decisión |');add('| --- | --- | --- | --- |');
  for(const photo of old.photos){
    const fixed=release[id]?.find(x=>x.title===photo.title);
    const shown=fixed??photo;
    const corrected=id==='PK'&&photo.title==='Ceiling of Frere Hall.jpg'||id==='PS'&&photo.title==='Beit Jala Hospital 002.jpg'||id==='OM'&&photo.title==='Dhofar University.jpg';
    add(`| [${photo.title}](${commons(photo.title)}) | ${shown.es} / ${shown.en} | ${shown.by??'Crédito anterior sin autor explícito'} · ${shown.licence} | ${corrected?'Corregir solo crédito/pie indicado, mismos píxeles, licencia y hash':'Conservar'} |`);
  }
  add();add(`**Corrección o excepción:** ${d.photoFix??'No se encontró un pie o crédito erróneo que exigiera reemplazo; cero candidatas nuevas.'}`);add();
  add('## 8. Excepciones, paridad y entrega');add();
  add(`- Se mantienen fotos de cabecera, galería, escudos y cronologías ilustradas, salvo las correcciones explícitas de capas; no se borra un símbolo histórico por falta de una ilustración nueva. ${id==='OM'?'**PENDIENTE:** cotejo visual fino del gráfico oficial del anexo 2026 antes de certificar el trazado interno del SVG; no bloquea la lectura de la medida total 350 × 200 cm.':'Sin imagen nueva propuesta; no hay licencia de un nuevo SVG que justificar.'}`);
  add('- Textos publicables ES/EN en paralelo y redactados de cero. Cada evento tiene fuente propia en §6; la historia territorial conserva los hechos cotejados. La fecha técnica de un dibujo no se usa como prueba.');
  add('- Integración local: `profiles-editorial.json` para introducción y bandera; `profiles-history.json` para fuentes/hitos textuales; `profiles-times.json` solo si se precisó una fecha o fuente de ilustración; `profiles-fixes.json` para fecha breve; `release-gallery.json` y `release-credits.json` solo para pies/créditos acreditados. La salida se regenera, no se edita a mano.');
  fs.writeFileSync(`${research}${id}.md`,out.join('\n')+'\n');
  console.log(`${id}: ${events.length} hitos, ${old.photos.length} fotos, ${Object.keys(d.refs).length} fuentes`);
}
