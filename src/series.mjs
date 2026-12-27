// Staff rehearsal sheets only. The first drafter and blue side are independent.
// A null event is a passed or unrecorded ban. A null result is still open.
export const ROLES = ["Top","Jungle","Mid","Bot","Support"];
export const ROLES_ES = ["Superior","Jungla","Medio","Inferior","Apoyo"];
export const SCHEMA = "scrimweave/1";
export const LIMIT = 8;
export const ORDER = Object.freeze(["ababab","abbaab","baba","baab"].flatMap((stage,p) =>
  [...stage].map(k => Object.freeze({relative:k==="a"?0:1, ban:p%2===0, phase:p}))));
export const five = () => Array.from({length:5},()=>[]);
export const team = name => ({name,ready:five(),learn:five(),trial:five()});
export const game = (first=0,blue=0) => ({first,blue,moves:[],winner:null});
export const workbook = sheet => ({schema:SCHEMA,active:0,sheets:[sheet]});
export const sheetOf = book => book.sheets[book.active];
export const blank = (name="Session",a="Home",b="Away",best=5) => ({
  name,best,teams:[team(a),team(b)],log:[game()],lost:[],note:"",sample:false
});
export const issue = (code,detail="") => Object.assign(new Error(code),{code,detail});
const ensure = (ok,code="format",detail) => { if (!ok) throw issue(code,detail); };
export const tidy = value => {
  ensure(typeof value==="string","badName");
  return value.normalize("NFKC").replace(/[’‘\u02bc]/gu,"'").trim().replace(/\s+/gu," ");
};
// Meeting notes frequently mix straight/curly apostrophes, spaces and spelling
// variants with punctuation. Treat an internal English or Spanish conjunction
// as an ampersand, keeping the original spelling for display and export.
export const key = name => tidy(name).toLowerCase()
  .replace(/ (?:and|y)(?= )/gu,"")
  .replace(/[ .'_&\-\u2010-\u2015]/gu,"");
export function token(value){
  const s=tidy(value);
  ensure(!/\p{Default_Ignorable_Code_Point}/u.test(s),"badName");
  ensure(/^[\p{L}\p{N}][\p{L}\p{N}\p{M} ._&'\-\u2010-\u2015]{0,31}$/u.test(s) &&
    s.split("&").every(part=>/[\p{L}\p{N}]/u.test(part)),"badName",s.slice(0,44));
  return s;
}
export function label(value){
  const s=tidy(value);
  ensure(s.length && s.length<=36 && !/[\p{C}\p{Default_Ignorable_Code_Point}\u2800<>]/u.test(s),"label",s.slice(0,44));
  return s;
}
export function unique(names){
  ensure(Array.isArray(names) && names.length<=300,"limit");
  const seen=new Set();
  return names.map(raw=>{
    const s=token(raw),k=key(s);
    ensure(!seen.has(k),"duplicate",s);seen.add(k);
    return s;
  });
}
const has=(list,name)=>list.some(n=>key(n)===key(name));
export function splitNames(value){
  return unique(value.split(/[,\n;\t|]+/).map(x=>x.trim()).filter(Boolean));
}
export function groups(value){
  ensure(Array.isArray(value)&&value.length===5);
  return value.map(unique);
}
export function roster(data){
  const name=label(data.name),ready=groups(data.ready),learn=groups(data.learn),trial=groups(data.trial);
  for(let r=0;r<5;r++){
    const live=new Set(ready[r].map(key)),offered=new Set(learn[r].map(key));
    for(const s of learn[r])ensure(!live.has(key(s)),"double",s);
    for(const s of trial[r])ensure(offered.has(key(s)),"trial",s);
  }
  return {name,ready,learn,trial};
}
export function editRoster(sheet,t,name,ready,learn){
  const was=sheet.teams[t];
  const trial=was.trial.map((row,r)=>{
    const keep=new Set(learn[r].map(key));
    return row.filter(s=>keep.has(key(s)));
  });
  sheet.teams[t]=roster({name,ready,learn,trial});
  const available=new Set(catalog(sheet).map(key));
  sheet.lost=sheet.lost.filter(s=>available.has(key(s)));
}
export function pasteTable(raw){
  // Five rows of up to 300 pick names. Each of the 32 code points in a
  // normalized name may require two UTF-16 code units. Include separators.
  ensure(typeof raw==="string" && raw.length<=100000,"limit");
  const lines=raw.replace(/^\uFEFF/,"").replace(/\r\n?/g,"\n").split("\n").filter(l=>l.trim().length);
  if(lines.length===6 && /^(role|puesto|rol|position)\s*\t/i.test(lines[0]))lines.shift();
  ensure(lines.length===5,"rows");
  const ready=five(),learn=five(),seen=new Set();
  for (const line of lines) {
    const parts=line.split("\t");
    ensure(parts.length>=2 && parts.length<=3,"columns");
    const r=[["top","superior"],["jungle","jng","jg","jungla"],["mid","middle","medio"],["bot","bottom","adc","inferior"],["support","sup","apoyo"]].findIndex(a=>a.includes(key(parts[0])));
    ensure(r!==-1&&!seen.has(r),"roles",parts[0]);
    seen.add(r);ready[r]=splitNames(parts[1]);learn[r]=splitNames(parts[2]||"");
  }
  return roster({name:"Paste",ready,learn,trial:five()});
}
export function table(team){
  return ["Role\tReady\tPractice",...ROLES.map((s,r)=>[s,team.ready[r].join(", "),team.learn[r].join(", ")].join("\t"))].join("\n");
}
export const current=s=>s.log.at(-1);
export function action(g,i=g.moves.length){
  const item=ORDER[i];
  return item ? {...item,team:item.relative^g.first,index:i} : null;
}
export const wins=s=>[0,1].map(t=>s.log.filter(g=>g.winner===t).length);
export const over=s=>current(s).winner!==null && (s.log.length===s.best||Math.max(...wins(s))>s.best/2);
export function catalogueKeys(sheet){
  const unique=new Map();
  function add(s){if(s&&!unique.has(key(s)))unique.set(key(s),s);}
  for(const t of sheet.teams)for(const bucket of [...t.ready,...t.learn])bucket.forEach(add);
  for(const g of sheet.log)g.moves.forEach(add);
  return unique;
}
export function catalog(sheet){return Array.from(catalogueKeys(sheet).values());}
export function used(sheet){
  const result=new Map();
  sheet.log.forEach((g,j)=>g.moves.forEach((item,i)=>{
    if(!item)return;
    const data=action(g,i);
    if(!data.ban||j===sheet.log.length-1)result.set(key(item),{...data,j,item});
  }));
  return result;
}
export function play(sheet,name){
  const g=current(sheet),a=action(g);
  ensure(a&&g.winner===null,"noAction");
  if (name===null){
    ensure(a.ban,"pass");g.moves.push(null);
    return;
  }
  const raw=token(name),k=key(raw);
  const taken=used(sheet).get(k);
  if(taken)throw issue("taken",taken);
  const known=catalogueKeys(sheet);
  ensure(known.size<300||known.has(k),"limit");
  ensure(!has(sheet.lost,raw),"lost",raw);
  g.moves.push(known.get(k)||raw);
}
export function finish(sheet,t){
  const g=current(sheet);
  ensure(g.moves.length===20&&g.winner===null&&[0,1,2].includes(t),"notDone");
  g.winner=t;
  if(!over(sheet))sheet.log.push(game(t===2?g.first:1-t,1-g.blue));
}
// An unrecorded ban and a passed ban are deliberately both null. Never infer
// ban targets. The five picks must be listed in each side's actual pick order.
export function recap(sheet,lines,winner){
  const g=current(sheet);
  ensure(g.winner===null&&g.moves.length===0,"begun");
  const pending=structuredClone(sheet);
  const rows=[0,1].map(team=>{
    const names=splitNames(lines[team].picks);
    const txt=lines[team].bans.trim();
    const bans=txt?txt.split(/[,\n;\t|]/).map(x=>x.trim()):Array(5).fill("-");
    ensure(names.length===5,"fivePicks",sheet.teams[team].name);
    ensure(bans.length===5&&bans.every(Boolean),"fiveBans",sheet.teams[team].name);
    return {names,bans:bans.map(n=>n==="-"?null:token(n))};
  });
  for(let idx=0;idx<ORDER.length;idx++){
    const step=action(g,idx),row=rows[step.team];
    play(pending,step.ban?row.bans.shift():row.names.shift());
  }
  finish(pending,winner);
  sheet.log=pending.log;
}
export function rewind(sheet,j,i){
  ensure(Number.isInteger(j)&&Number.isInteger(i)&&sheet.log[j]&&i>=0&&i<=sheet.log[j].moves.length);
  sheet.log.length=j+1;
  const g=current(sheet);
  g.moves.length=i;
  g.winner=null;
  const pinned=used(sheet);
  const available=catalogueKeys(sheet);
  sheet.lost=sheet.lost.filter(x=>available.has(key(x))&&(!pinned.has(key(x))||pinned.get(key(x)).ban));
}
export function flipTrial(s,t,r,name){
  const team=s.teams[t],known=team.learn[r].find(a=>key(a)===key(name));
  ensure(known,"trial",name);
  const row=team.trial[r], i=row.findIndex(k=>key(k)===key(known));
  if(i===-1)row.push(known);else row.splice(i,1);
}
export function flipLost(sheet,name){
  const k=key(name),label=catalogueKeys(sheet).get(k);
  ensure(label,"missing",name);
  const index=sheet.lost.findIndex(x=>key(x)===k);
  const pinned=used(sheet).get(k);
  ensure(!pinned||pinned.ban,"taken",pinned);
  if(index===-1)sheet.lost.push(label);else sheet.lost.splice(index,1);
}
export function clearAssumptions(sheet){
  sheet.lost=[];
  sheet.teams.forEach(t=>{t.trial=five();});
}
export function fork(book,name){
  ensure(book.sheets.length<LIMIT,"full");
  name=label(name);
  ensure(!book.sheets.some(s=>s.name.toLowerCase()===name.toLowerCase()),"copyName");
  const other=structuredClone(sheetOf(book));
  other.name=name;book.active=book.sheets.length;book.sheets.push(other);
}
function readSheet(v){
  ensure(v&&[1,3,5].includes(v.best)&&Array.isArray(v.teams)&&v.teams.length===2);
  const s=blank(label(v.name),"A","B",v.best);
  s.teams=v.teams.map(roster);
  ensure(s.teams[0].name.toLowerCase()!==s.teams[1].name.toLowerCase(),"teams");
  ensure(typeof v.sample==="boolean"&&typeof v.note==="string"&&v.note.length<=900&&!/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u202a-\u202e\u2066-\u2069]/u.test(v.note),"note");
  s.sample=v.sample;s.note=v.note;
  ensure(Array.isArray(v.log)&&v.log.length>=1&&v.log.length<=s.best);
  const spent=new Set();
  s.log=[];
  for (const [i,g] of v.log.entries()) {
    ensure(i===0||(!over(s)&&current(s).winner!==null),"ended");
    ensure(g&&[0,1].includes(g.blue)&&[0,1].includes(g.first)&&[null,0,1,2].includes(g.winner));
    ensure(Array.isArray(g.moves)&&g.moves.length<=20&&(g.winner===null||g.moves.length===20));
    const draft=game(g.first,g.blue),taken=new Set(spent);
    draft.winner=g.winner;
    for (const [j,move] of g.moves.entries()) {
      const step=action(draft,j);
      if(move===null){
        ensure(step.ban,"pass");
        draft.moves.push(null);
      }else{
        const item=token(move),k=key(item);
        ensure(!taken.has(k),"duplicate",item);
        taken.add(k);if(!step.ban)spent.add(k);draft.moves.push(item);
      }
    }
    s.log.push(draft);
  }
  ensure(current(s).winner===null||over(s),"ended");
  const known=catalogueKeys(s);
  ensure(known.size<=300,"limit");
  s.lost=unique(v.lost);
  for(const n of s.lost)ensure(known.has(key(n))&&!spent.has(key(n)),"missing",n);
  return s;
}
export function validate(value){
  try{
    ensure(value?.schema===SCHEMA && Array.isArray(value.sheets) && value.sheets.length>0 && value.sheets.length<=LIMIT && Number.isInteger(value.active) && value.active>=0 && value.active<value.sheets.length);
    const sheets=value.sheets.map(readSheet);
    ensure(new Set(sheets.map(s=>s.name.toLowerCase())).size===sheets.length,"copyName");
    return {schema:SCHEMA,active:value.active,sheets};
  }catch(e){if(e.code)throw e;throw issue("format");}
}
export function unpack(text){
  ensure(typeof text==="string"&&text.length<8*1024*1024,"limit");
  try{return validate(JSON.parse(text));}catch(e){if(e.code)throw e;throw issue("format");}
}

// All labels are invented practice callsigns, not a game publisher's roster.
export function lesson(){
  const s=blank("Match 04","Harbor","Forge");
  s.sample=true;
  const home=[
    ["Crag","Ash","Parcel","Floe","Twig"],
    ["Silo","Cove","Flint","Bramble","Tide"],
    ["Bay","Laurel","Pond","Pine","Honey"]
  ], away=[
    ["Clay","Briarwood","Haze","Birch","Dune"],
    ["Quarry","Olive","Fog","Gull","Flax"],
    ["Roof","Pebble","Iris","Acorn","Flute"]
  ];
  s.teams[0].ready=[["Kiln","Kite"],["Kite","Moss"],["Cedar","Frost"],["Finch","Coral","Tern"],["Pearl","Lumen","Mica"]];
  s.teams[0].learn=[["Cedar"],["Drift"],["Tern"],[],[]];
  s.teams[1].ready=[["Kiln","Coral","Ember"],["Moss","Flame","Storm"],["Opal","Hush","Ivy"],["Drum","Grove","Bark"],["Lumen","Ink","Tusk"]];
  s.teams[1].learn=[["Stone"],[],[],["Pearl"],[]];
  for(const [t,list] of [home,away].entries()) for(const row of list) row.forEach((n,r)=>s.teams[t].ready[r].push(n));
  const bans=[
    "Tide Kiln Frost Bark Ink Kite Moss Flax Lumen Drift",
    "Opal Pearl Drift Bay Tusk Iris Mica Kite Storm Dusk",
    "Cedar Kite Hush Drift Salt Moss Finch Storm Opal Quarryhill"
  ].map(g=>g.split(" "));
  for(let j=0;j<3;j++){
    const g=current(s);
    g.blue=[1,0,0][j];g.first=[0,1,0][j];
    const picks=[[...home[j]],[...away[j]]];
    for(let i=0;i<20;i++){
      const a=action(g);
      play(s,a.ban?bans[j].shift():picks[a.team].shift());
    }
    finish(s,[0,1,0][j]);
  }
  current(s).first=0;current(s).blue=1;
  return validate(workbook(s));
}

// Sample provenance survives a branch. A generic label must not imply that
// personal names, results or notes added to it are fictitious.
const lessonData=s=>JSON.stringify([s.name,s.best,s.log,s.note,
  s.teams.map(c=>[c.name,c.ready,c.learn])]);
let initialLesson;
export function originalExample(s){
  if(!s.sample)return false;
  initialLesson??=lessonData(sheetOf(lesson()));
  return lessonData(s)===initialLesson;
}
