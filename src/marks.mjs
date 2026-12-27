import {ROLES, ROLES_ES,key} from "./series.mjs";

let language="en";
export function setLanguage(value){language=value==="es"?"es":"en";}
export const es=()=>language==="es";
export const tr=(a,b)=>es()?b:a;
export const roleName=r=>tr(ROLES,ROLES_ES)[r];
export const gc=g=>tr("Game "+g,"Partida "+g);
export const nominal=(v,enOne,enMany,esOne,esMany)=>v+" "+(v===1?tr(enOne,esOne):tr(enMany,esMany));
export const slots=n=>nominal(n,"slot","slots","puesto","puestos");
export const picks=n=>nominal(n,"pick","picks","opción","opciones");
export const drills=n=>nominal(n,"drill","drills","práctica","prácticas");
export const and=items=>items.length<2?items.join(""):items.slice(0,-1).join(", ")+tr(" and "," y ")+items.at(-1);
export function esc(s) {
  return String(s).replace(/[&<>"']/g,k=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[k]));
}
const paths={
  coverage:"M3 5h3c6 0 6 14 12 14h3m-4-4 4 4-4 4M3 19h3c2.3 0 3.2-1.5 4.1-3.6m3.8-7C15.3 6.2 16.4 5 18 5h3m-4-4 4 4-4 4",
  draft:"M3 5h8v6H3zm10 8h8v6h-8zM15 4h6v5h-6zM3 15h6v5H3z",
  pools:"M3 6h18M3 12h18M3 18h18 M7 4v4m10 2v4M10 16v4",
  sheet:"M8 5H5v16h14V5h-3M9 3h6v4H9zM8 12h8m-8 4h5",
  undo:"M3 10h12a6 6 0 0 1 0 12H7M9 4l-6 6 6 6",
  redo:"M21 10H9a6 6 0 0 0 0 12h8M15 4l6 6-6 6",
  down:"m6 9 6 6 6-6",right:"m9 6 6 6-6 6",left:"m15 6-6 6 6 6",
  arrow:"M3 12h17m-7-7 7 7-7 7",back:"M21 12H4m7-7-7 7 7 7",
  plus:"M5 12h14M12 5v14",minus:"M5 12h14",close:"M6 6l12 12M6 18 18 6",
  book:"M3 6a2 2 0 0 1 2-2h5l3 3h6a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 10h18",
  check:"m4 13 5 5L20 6",
  test:"m5 4 14 8-14 8z",shield:"M12 2 3 6v6q1 7 9 10 8-3 9-10V6zM8 12l3 3 5-6",
  open:"M5 6h14v14H5zM3 9h18M10 16l2-3 2 3",
  divide:"M6 3v5m0 8v5m0-9q0-5 6-5h6m-3-3 3 3-3 3M6 12q0 5 6 5h6m-3-3 3 3-3 3",
  info:"M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6m0-10v.4",
  warn:"M12 3 1 21h22ZM12 10v4m0 3v.3",
  undoAll:"M3 3v7h7M3.3 10A9 9 0 1 1 6 19",
  copy:"M4 4h11v3M4 4v12h3m2-7h11v12H9z",
  search:"M17 10A7 7 0 1 1 3 10a7 7 0 1 1 14 0Zm-2 5 6 6",
  download:"M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5",
  upload:"M12 15V3M7 8l5-5 5 5M4 16v5h16v-5",
  print:"M6 9V3h12v6M6 17H3v-7h18v7h-3M6 14h12v7H6zM17 12h1",
  swap:"m14 4 5 5H3m7 11-5-5h16",
  pen:"M4 16 16 4l4 4L8 20l-5 1zM14 6l4 4M12 21h8",
  block:"M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M5 5l14 14",
  pin:"m8 3 12 12-5 1-3 4-8-8 4-3zM8 16l-5 5",
  flag:"M5 21V4c4-4 10 4 15 0v10c-5 4-11-4-15 0",
  menu:"M3 6h18M3 12h18M3 18h18",
  globe:"M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M3 12h18M12 3c-5 4-5 14 0 18 5-4 5-14 0-18Z",
  pop:"M10 5H4v15h15v-6M14 4h6v6M10 14 20 4",
  bin:"M4 6h16M10 3h4M6 6l1 15h10l1-15M10 10v7m4-7v7",
  compare:"M11 3v18M3 7h4M3 12h4M3 17h4M15 6h6M15 12h6M15 18h6",
  held:"M6 10h12v11H6zm2 0V6a4 4 0 1 1 8 0v4m-4 5v2",
  help:"M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2.3Q12 13 12 14m0 3v.2",
};
export const icon=(k,n=18)=>`<svg aria-hidden="true" class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round" width="${n}" height="${n}"><path d="${paths[k]}"/></svg>`;
export const logo=`<svg class="mark" width="51" height="43" viewBox="0 0 54 44" aria-hidden="true"><g fill="none" stroke-width="6.6" stroke-linejoin="round"><path d="M4 15 17 35 36 5 50 25" stroke="#ff7854"/><path d="M4 29 17 9 36 39 50 19" stroke="#ffdf8c"/><path d="m21.5 28 10.8-17" stroke="#151d32" stroke-width="10.5"/><path d="m20 30.4 13-20.6" stroke="#ff7854"/></g></svg>`;
const badges=[
 "M3 19 11 5h2l8 14h-4l-5-8-5 8zm6 0 3-5 3 5z",
 "M12 21 3 14V6l4 5v2l3 2V6l2-4 2 4v9l3-2v-2l4-5v8z",
 "m12 2 10 10-10 10L2 12zm0 5-5 5 5 5 5-5zm0 3 2 2-2 2-2-2z",
 "M2 6h5l5 6 5-6h5L12 19zm7-2h6l-3 5z",
 "M12 3c4 3 7 3 9 3v5q0 6-9 11-9-5-9-11V6q4 0 9-3zm0 4-2 4H6l4 2 2 5 2-5 4-2h-4z"
];
export const rc=["#ffb482","#78d8db","#bda6ff","#fbd668","#83deb1"];
export const roleMark=r=>`<svg class="role-symbol" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" fill="currentColor" d="${badges[r]}"/></svg>`;

// A deterministic woven patch per callsign. The label always carries the identity.
function weaveSeed(s){
  let seed=17;
  for(const ch of key(s))seed=(Math.imul(seed,73)+ch.codePointAt(0))>>>0;
  return seed;
}
const pigments=[
  ["#ff7956","#ffbd86"],["#68cad9","#acf1f3"],["#a48ae9","#d6c2ff"],
  ["#f9b745","#ffde8d"],["#4cb59f","#99efd5"],["#ec789d","#ffb4c7"]
];
const shapes=[
  "M12 1 16 8 23 12 16 16 12 23 8 16 1 12 8 8Z",
  "M3 3h7l2 4 2-4h7v7l-4 2 4 2v7h-7l-2-4-2 4H3v-7l4-2-4-2Z",
  "M12 1 22 7v10l-10 6-10-6V7z",
  "M3 2h6l3 5 3-5h6v6l-5 4 5 4v6h-6l-3-5-3 5H3v-6l5-4-5-4Z",
  "M12 1 21 5l2 8-5 8-6 2-6-2-5-8 2-8Z",
  "M12 1 19 3l2 7 2 2-2 2-2 7-7 2-7-2-2-7-2-2 2-2 2-7Z"
];
const centers=["M12 6l5 9H7z","M12 6v12M6 12h12","M9 8v9m6-9v9","M7 8l5 9 5-9","M6 12l6-6 6 6-6 6z","M8 8l8 8m-8 0 8-8"];
const patchCache=new Map();
export function patch(s){
  const id=key(s);
  if(!patchCache.has(id)){
    if(patchCache.size>1040)patchCache.clear();
    const n=weaveSeed(id),[a,b]=pigments[n%6];
    const shape=shapes[Math.floor(n/7)%6], c=centers[Math.floor(n/47)%6];
    patchCache.set(id,`<svg aria-hidden="true" class="patch" width="24" height="24" viewBox="0 0 24 24"><path fill="${a}" d="${shape}"/><path fill="${b}" d="${shape}" transform="translate(3 3) scale(.75)"/><path d="${c}" stroke="#1b2440" stroke-width="2.45" fill="none" stroke-linejoin="round"/></svg>`);
  }
  return patchCache.get(id);
}
export const opt=(v,text,selected=false)=>`<option value="${esc(v)}"${selected?" selected":""}>${esc(text)}</option>`;
export function button(action,text,style="",attrs=""){
  return `<button type="button" data-do="${action}" class="${style}" ${attrs}>${text}</button>`;
}
export function tool(action,symbol,label,disabled=false,style=""){
  return button(action,icon(symbol,19),"icon-btn "+style,`title="${esc(label)}" aria-label="${esc(label)}" ${disabled?"disabled":""}`);
}
export const caption=s=>`<span class="cut" title="${esc(s)}">${esc(s)}</span>`;
export const rate=p=>`${p.filled}/${p.slots.length}`;
export function indicators(locked,trial){
  const lock=locked?icon("held",15)+`<span class="reader"> · ${tr("Locked pick","Selección fija")}</span>`:"";
  const practice=trial?icon("test",14)+`<span class="reader"> · ${tr("Practice trial","En prueba")}</span>`:"";
  return practice+lock;
}
export function legend(extra=""){
  return `<div class="legend">${icon("held",14)} ${tr("Locked pick","Selección fija")} ${icon("test",14)} ${tr("Practice trial","En prueba")}${extra?`<span>${extra}</span>`:""}</div>`;
}
