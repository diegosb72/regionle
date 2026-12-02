import fs from 'node:fs';
import { dossiers } from './chepin-t3-data.mjs';
const root = 'scripts/data/';
const codes = 'KH KP LB MN MO MY OM PK PS QA SA SY TL TM TW UZ YE'.split(' ');
const load = (name) => JSON.parse(fs.readFileSync(root + name + '.json', 'utf8'));
const save = (name, text) => fs.writeFileSync(root + name + '.json', text);
const ref = (d, key) => {
  const item = d.refs[key];
  if (!item || !URL.canParse(item.url) || new URL(item.url).protocol !== 'https:') throw Error(`bad source ${d.name} ${key}`);
  return { title: { es: item.es, en: item.en }, url: item.url };
};
const refs = (d, kind) => [...new Set(d.use[kind] ?? [])].map(key => ref(d,key));
const dedupe = (xs) => [...new Map(xs.map(x => [x.url,x])).values()];
// Replace exactly one top-level key, leaving all other countries' hand-formatted records byte-for-byte intact.
function put(name, key, data) {
  let source = fs.readFileSync(root + name + '.json','utf8');
  const heading = `  ${JSON.stringify(key)}: `;
  const start = source.indexOf(`\n${heading}`);
  const next = start === -1 ? -1 : source.slice(start + 1 + heading.length).search(/\n  "(?:[A-Z]{2}|_)": /);
  if (start === -1 || next === -1) throw Error(`${name}: no unambiguous top-level ${key}`);
  const end = start + 1 + heading.length + next;
  const old = source.slice(start+1+heading.length,end).trim();
  if (!old.endsWith(',') || JSON.stringify(JSON.parse(old.slice(0,-1))) === undefined) throw Error(`bad old entry ${key}`);
  const rendered = JSON.stringify(data,null,2).replace(/\n/g,'\n  ');
  source = source.slice(0,start+1) + heading + rendered + ',' + source.slice(end);
  save(name,source);
}
function append(name, additions) {
  let source = fs.readFileSync(root + name + '.json','utf8');
  for(const id of Object.keys(additions)) if (Object.hasOwn(JSON.parse(source), id)) throw Error(`${name} already contains ${id}`);
  const end = source.lastIndexOf('\n}');
  if(end < 0) throw Error(`not a JSON object: ${name}`);
  const rendered=Object.entries(additions).map(([id,v])=>`  ${JSON.stringify(id)}: ${JSON.stringify(v,null,2).replace(/\n/g,'\n  ')}`).join(',\n');
  source=source.slice(0,end)+',\n'+rendered+source.slice(end);
  JSON.parse(source);
  save(name,source);
}
for(const id of codes){
  const d=dossiers[id];
  if(!d || d.audit.length<1 || !d.about || !d.flag || !d.use) throw Error(`incomplete ${id}`);
  if(d.about.es.length!==d.about.en.length || d.flag.es.length!==d.flag.en.length)throw Error(`not parallel ${id}`);
  for(const keys of d.audit)for(const key of keys)ref(d,key);
}
const historical=load('profiles-history'), fixed=load('profiles-fixes'), times=load('profiles-times');
const toHistory={};
const editorial={};
for(const id of codes){
  const d=dossiers[id], h=historical[id];
  if(!h?.history || h.history.es.length!==h.history.en.length || !h.history.en.length)throw Error(`missing reviewed history ${id}`);
  const next = {...h};
  if(d.textTimeline){if(times[id])throw Error(`cannot replace illustrated ${id}`);next.flagHistory=d.textTimeline;}
  if(!times[id] && !next.flagHistory)throw Error(`no timeline ${id}`);
  if(!times[id] && next.flagHistory.length!==d.audit.length)throw Error(`milestone source count ${id}`);
  if(times[id] && times[id].times.length!==d.audit.length)throw Error(`illustrated source count ${id}`);
  next.historySources=dedupe([...(h.historySources??[]),...refs(d,'history')]);
  if(next.flagHistory)next.flagHistorySources=dedupe([...(id==='MO'?[]:h.flagHistorySources??[]),...refs(d,'chronology')]);
  put('profiles-history',id,next);
  editorial[id]={about:d.about,flag:{text:d.flag,...(d.parts?.length?{parts:d.parts}:{})},sources:{about:refs(d,'about'),flag:refs(d,'flag')}};
}
append('profiles-editorial',editorial);
const corrections={
 KP:{flag:{changed:'2026'}},
 MN:{flag:{changed:null}},
 PS:{flag:{adopted:'1964-12-01'}},
 QA:{flag:{adopted:'1960',by:null}},
 TW:{flag:{adopted:'1928-12-17'}},
};
for(const [id,change] of Object.entries(corrections)){
  const old=fixed[id]??{};
  const revised={...old,flag:{...(old.flag??{}),...change.flag}};
  if (fixed[id])put('profiles-fixes',id,revised);
  else { // Insert just before the following top-level entry (same sorted local neighbourhood).
    let txt=fs.readFileSync(root+'profiles-fixes.json','utf8');
    const pos=txt.indexOf(`\n  "${id==='QA'?'RE':'MO'}": `);
    if (pos < 0) throw Error(`cannot insert ${id}`);
    txt=txt.slice(0,pos)+`\n  ${JSON.stringify(id)}: ${JSON.stringify(revised)},`+txt.slice(pos);
    JSON.parse(txt); save('profiles-fixes',txt);
  }
}
const timeEdits={
  MN: (v)=>{v.note.es += ' El estándar MNS 6262:2011 se anunció en 2011 y entró en vigor el 22-2-2012: no se fija el 8-7-2011 como nueva adopción.';v.note.en += ' Standard MNS 6262:2011 was reported in 2011 and took effect on 22 February 2012: 8 July 2011 is not treated as a new adoption.';},
  MY: (v)=>{v.source=dossiers.MY.refs.D.url;},
  SA: (v)=>{v.source=dossiers.SA.refs.L.url;},
  SY: (v)=>{v.source=dossiers.SY.refs.F.url;v.times[0].from=1932;v.times[0].text.es=v.times[0].text.es.replace('La constitución siria de mayo de 1930 estableció','La Constitución siria de 1930 estableció').replace('Siguió siendo la bandera','Empezó a izarse en 1932 y siguió siendo la bandera');v.times[0].text.en=v.times[0].text.en.replace("Syria's May 1930 constitution established",'The 1930 Syrian constitution established').replace("It remained the country's flag","It was first raised in 1932 and remained the country's flag");},
  TM: (v)=>{v.source=dossiers.TM.refs.L.url;},
  TW: (v)=>{v.source=dossiers.TW.refs.M.url;v.times[1].when={es:'Nacional en la República de China desde el 17-12-1928; en Taiwán desde 1945',en:'National in the Republic of China since 17 Dec 1928; in Taiwan since 1945'};v.times[1].text.es=v.times[1].text.es.replace('el 28 de octubre de 1928','con la promulgación del 17 de diciembre de 1928');v.times[1].text.en=v.times[1].text.en.replace('on 28 October 1928','on its promulgation of 17 December 1928');},
};
for(const [id,change]of Object.entries(timeEdits)){let updated=times[id]; if(!updated)throw Error(`time absent: ${id}`);change(updated);put('profiles-times',id,updated);}
const rel=load('release-gallery');
const select=(id,title)=>{const row=rel.countries[id]?.find(p=>p.title===title);if(!row)throw Error(`photo not found ${id}: ${title}`);return row;};
const p=select('PK','Ceiling of Frere Hall.jpg');
p.by='Madiha Naqsh Siddiqui (Chyczx)';p.es='Mural de Sadequain en el techo de Frere Hall, Karachi';p.en='Sadequain’s mural on the ceiling of Frere Hall, Karachi';
const q=select('PS','Beit Jala Hospital 002.jpg');q.es='Entrada del hospital de Beit Jala, Cisjordania';q.en='Entrance to Beit Jala Hospital, West Bank';
const o=select('OM','Dhofar University.jpg');o.en='Dhofar University near Salalah, Oman';
fs.writeFileSync(root+'release-gallery.json',JSON.stringify(rel,null,2)+'\n');
console.log(`Prepared ${codes.length} editorial entries, checked histories and the T3 photo-caption layer.`);
