import {
  key, wins, current, used, over, action, ORDER, catalog, ROLES, originalExample
} from "./series.mjs";
import {countTrial, FIXED} from "./analysis.mjs";
import {field, practice, lineup} from "./report.mjs";
import {responses} from "./responses.mjs";
import {together} from "./dual.mjs";
import {tape} from "./tape.mjs";
import {
  tr, esc as h, roleName as role, gc, nominal, icon, roleMark, patch,
  button as b, tool, caption, rate, logo, opt
} from "./marks.mjs";

export const actName=step=>step.ban?tr("Ban","Veto"):tr("Pick","Elección");
export const passLabel=()=>tr("Pass / unknown","Paso / sin dato");
export const sideLabel=blue=>blue?tr("Blue","Azul"):tr("Red","Rojo");
export const gameTag=j=>tr("G","P")+(j+1);
const views=()=>[
  ["coverage",tr("Coverage","Cobertura")],["draft",tr("Draft room","Selección")],
  ["pools",tr("Pools","Repertorios")],["sheet",tr("Run sheet","Guía")]
];
const emph=s=>`<b>${h(s)}</b>`;
function result(s,g,t){
  if(g.winner===null)return tr("Open","En curso");
  if(g.winner===2)return tr("Logged","Anotada");
  return g.winner===t?tr("Win","Victoria"):tr("Loss","Derrota");
}
function lane(s,t){
  const wc=wins(s);
  const index=s.log.length-1;
  const name=h(s.teams[t].name),other=h(s.teams[1-t].name);
  return `<section class="timeline" aria-label="${tr("Series setup","Preparación de serie")}">
    <div class="versus">${b("side",caption(s.teams[t].name)+icon("swap",19),"team-switch",`title="${tr("Analyze the other team","Analizar el otro equipo")}" aria-label="${tr("Analyzing","Analizando")} ${name}. ${tr("Switch to","Cambiar a")} ${other}"`)}
      <span class="score">${wc[t]}<i>–</i>${wc[1-t]}${s.log.some(g=>g.winner===2)?`<sup title="${tr("Partial score","Marcador parcial")}">*</sup>`:""}</span>${caption(s.teams[1-t].name)}
    </div>
    <div class="progress"><span class="best">${tr("Bo","Md")}${s.best}</span>
      ${Array.from({length:s.best},(_,j)=>{
        const g=s.log[j],on=j===index&&!over(s),title=g?result(s,g,t):tr("Potential game","Posible partida");
        const cls=!g?"future":on?"now":g.winner===2?"logged":g.winner===t?"won":"lost";
        const badge=cls==="won"?icon("check",13):cls==="lost"?icon("close",13):cls==="logged"?icon("minus",13):"";
        return b("game:"+j,gameTag(j)+badge,"game-btn "+cls,`aria-label="${gameTag(j)} · ${gc(j+1)} · ${title}" title="${gc(j+1)} · ${title}" ${!g?"disabled":""}${on?' aria-current="step"':""}`);
      }).join("")}
    </div>
    <div class="tools">
      ${b("sheets",icon("divide")+caption(s.name)+icon("down",14),"scenarios",`aria-label="${tr("Scenarios","Escenarios")} · ${h(s.name)}"`)}
    </div>
  </section>`;
}

export function bar(d,t,view,remember){
  const s=d.sheet;
  return `<a class="jump" href="#workspace">${tr("Jump to worksheet","Ir al área de trabajo")}</a>
    <header class="top"><div class="wrap">
      <div class="brand">${logo}<strong>Scrimweave</strong></div>
      <nav aria-label="${tr("Planning tools","Herramientas")}">${views().map(([v,n])=>b("view:"+v,icon(v,18)+n,"tab "+(view===v?"active":""),view===v?'aria-current="page"':"")).join("")}</nav>
      <div class="actions">
        ${tool("undo","undo",tr("Undo","Deshacer"),!d.past.length)}
        ${tool("redo","redo",tr("Redo","Rehacer"),!d.future.length)}
        <i></i>
        ${b("lang",tr("ES","EN"),"locale",`lang="${tr("es","en")}" aria-label="${tr("ES · Cambiar a español","EN · Switch to English")}" title="${tr("Español","English")}"`)}
        ${tool("help","help",tr("Quick guide","Guía rápida"))}
        ${b("files",icon("book")+tr("File","Archivo")+(remember?`<span class="dot"></span>`:""),"file")}
      </div>
    </div></header>
    <div class="wrap" role="region" aria-label="${tr("Current series","Serie actual")}"><p id="persistence" role="alert" hidden></p>${lane(s,t)}
    ${s.log.some(g=>g.winner===2)?`<p class="partial-mark">* ${tr("Partial score. Only recorded wins count.","Marcador parcial. Solo se cuentan las victorias anotadas.")}</p>`:""}
    <div class="status-line"><div>
      ${originalExample(s)?`<span class="example">${icon("flag",14)}${tr("Fictional scrim","Ensayo ficticio")}</span> <span class="filler">${tr("Practice callsigns","Nombres de ejemplo")}</span>`:`<span class="example">${icon("flag",14)}${s.sample?tr("Adapted example","Ejemplo adaptado"):tr("Staff rehearsal","Ensayo técnico")}</span>`}
      ${b("new",icon("plus",14)+tr("New series","Nueva serie"),"text")}
    </div><div>${s.lost.length?b("stress",icon("block",15)+nominal(s.lost.length,"loss tested","losses tested","baja de prueba","bajas de prueba"),"text hot"):""}
      ${countTrial(s.teams[t])?b("method",icon("test",14)+nominal(countTrial(s.teams[t]),"trial","trials","prueba","pruebas"),"text warm"):""}
      ${b("save",icon("download",16)+tr("Save file","Guardar archivo"),"text")}
    </div></div></div>`;
}
export function foot(remember){
  return `<footer class="wrap"><div>
    <span>${icon("held",16)}<span id="save-state">${remember?tr("Saved in this browser","Guardado en este navegador"):tr("Session only. Save a file to keep it.","Solo sesión. Guarda un archivo para conservarla.")}</span></span>
    ${b("about",tr("Method & credits","Método y créditos"),"text")}
    ${b("help",tr("Quick guide","Guía rápida"),"text")}
  </div>
  <p>Scrimweave isn't endorsed by Riot Games and doesn't reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties. Riot Games, and all associated properties are trademarks or registered trademarks of Riot Games, Inc.</p>
  </footer>`;
}
export function summary(a) {
  if(!a)return tr("Series complete","Serie terminada");
  const p=a.base;
  if(p.missing)return tr(`${p.missing} unplaced`,`${p.missing} sin puesto`);
  if(!p.complete)return rate(p)+tr(" covered"," cubiertos");
  if(p.kind===FIXED)return tr("Locked lineup","Alineación fija");
  if(p.loss===1)return rate(p)+tr(" · no backup"," · sin reserva");
  return rate(p)+tr(" · covers "," · tolera ")+nominal(p.loss-1,"loss","losses","baja","bajas");
}
export function breadth(s,t,a){
  return `<div class="coverage">${field(s,t,a)}${practice(s,t,a)}</div>
    ${lineup(s,t,a)}
    ${together(s,t)}
    ${responses(a)}
    ${tape(s,t)}
    <div class="scope"><p>${icon("info",18)}${tr("Coverage counts distinct entries in the selected team’s pools. The series is planned to its full length. Future opposing choices aren’t forecast.","La cobertura cuenta opciones distintas del equipo seleccionado. Se ensaya la serie completa sin predecir las futuras decisiones rivales.")}</p>
    ${b("stress",icon("block",16)+tr("Test unavailable picks","Simular bajas"),"text")}
    ${b("view:sheet",tr("Open run sheet","Abrir guía")+icon("arrow"),"text")}</div>`;
}
export function gameRecord(s,j,t,compact=false){
  const g=s.log[j];
  return `<section class="record"><header><h3>${gc(j+1)} · ${result(s,g,t)}</h3><small>${h(s.teams[g.first].name)} ${tr("drafts first","elige primero")} · ${sideLabel(true)} ${h(s.teams[g.blue].name)}</small></header>
    ${[t,1-t].map(k=>{
      const row=ban=>g.moves.map((n,i)=>({...action(g,i),name:n})).filter(e=>e.team===k&&e.ban===ban);
      return `<div class="rec-team"><strong>${h(s.teams[k].name)}</strong>
        <div>${row(false).map(e=>`<span>${h(e.name)}</span>`).join("")||"—"}</div>
        ${compact?"":`<small>${tr("Bans","Vetos")} · ${(!row(true).some(e=>e.name)&&row(true).length)?passLabel():row(true).map(e=>h(e.name||"—")).join(", ")||"—"}${row(true).some(e=>e.name)&&row(true).some(e=>!e.name)?" (— "+passLabel()+")":""}</small>`}</div>`;
    }).join("")}</section>`;
}
export function finished(s,t){
  const w=wins(s),champ=w.findIndex(k=>k>s.best/2);
  return `<section class="finished"><div><p>${tr("Series complete","Serie terminada")}</p>
    <h1>${champ===-1?tr("All games recorded","Todas las partidas anotadas"):tr(`${h(s.teams[champ].name)} wins`,`Gana ${h(s.teams[champ].name)}`)}</h1>
    <p>${champ===-1?tr("There are games with no recorded winner.","Hay partidas sin ganador registrado."):`${w[champ]} – ${w[1-champ]}${s.log.some(g=>g.winner===2)?tr(" · Partial score"," · Marcador parcial"):""}`}</p>
    ${b("new",tr("Start another series","Nueva serie")+icon("plus"),"primary")}
    ${b("rewind:"+ (s.log.length-1)+":20",tr("Review last result","Revisar resultado"),"light")}</div>
    <span>${logo}</span></section>${tape(s,t)}<h2 class="reader">${tr("Series record","Registro de serie")}</h2><div class="records">${s.log.map((_,j)=>gameRecord(s,j,t)).join("")}</div>`;
}
export function orderRows(s,j,t,active=false) {
  const g=s.log[j],phaseNames=[tr("Opening bans","Primeros vetos"),tr("First picks","Primeras selecciones"),tr("Second bans","Otros vetos"),tr("Last picks","Últimas selecciones")];
  return `<div class="phases">${phaseNames.map((p,k)=>{
    const moves=ORDER.map((_,i)=>action(g,i)).filter(d=>d.phase===k);
    return `<section><h3>${p}</h3>${moves.map(d=>{
      const i=d.index,tm=s.teams[d.team],done=i<g.moves.length,now=i===g.moves.length&&active;
      const sel=now?tr("Next","Ahora"):done?g.moves[i]||passLabel():"—";
      return b(done?`rewind:${j}:${i}`:"focus-query",
        `<small>${String(i+1).padStart(2,"0")}</small> <span class="team-flag ${d.team===g.blue?"blue":"red"}"></span> ${caption(tm.name)}
        ${d.ban?icon("block",15):icon("pin",15)} ${caption(sel)}<span class="reader"> · ${actName(d)}</span>`,
        "step"+(now?" now":"")+(done?" done":""),
        `${!done&&!now?"disabled":""} ${done?`title="${tr("Revisit from this turn","Volver a este turno")}"`:""}`);
    }).join("")}</section>`;
  }).join("")}</div>`;
}
export function draft(s,t,a){
  const g=current(s),d=action(g),j=s.log.length-1;
  const turn=d?tr(`Turn ${d.index+1} of 20`,`Turno ${d.index+1} de 20`):tr("Draft complete","Selección completa");
  const title=d?`${h(s.teams[d.team].name)} · ${actName(d)}`:tr("Record a result","Anotar resultado");
  const chooser=(prop,name)=>`<label>${name}<select data-setting="${prop}" ${g.moves.length?"disabled":""}>${s.teams.map((team,i)=>opt(i,team.name,g[prop]===i)).join("")}</select></label>`;
  return `<section class="draft-controls">
    <div><h1>${gc(j+1)} · ${tr("Draft room","Selección")}</h1>
    <p>${tr("Picks retire for both teams. Bans expire after this game.","Las selecciones se retiran para ambos. Los vetos expiran al acabar.")}</p></div>
    <div class="field-row">${chooser("blue",tr("Blue side","Lado azul"))}${chooser("first",tr("Drafts first","Elige primero"))}
      ${!g.moves.length?b("recap",icon("sheet",17)+tr("Quick entry","Registro rápido"),"outline recap-open"):""}</div>
    </section>
    <div class="draft-layout"><section class="draft-input">
    <div class="choice-top"><span>${turn}</span><h2>${title}</h2>
    ${d?`<label class="query">${icon("search")}<input id="query" type="text" autocomplete="off" maxlength="64" aria-label="${tr("Find or type a pick","Buscar o escribir opción")}" placeholder="${tr("Find or type a name","Busca o escribe un nombre")}"></label>
      <div id="suggestions">${suggestions(s,"")}</div>
      ${d.ban?b("pass",tr("Pass this ban","Omitir este veto")+icon("right",16),"pass"):""}
      <span class="tip">${tr("Type a new name or select one. Enter confirms an exact name.","Escribe un nombre o elige de la lista. Intro confirma una coincidencia exacta.")}</span>`:
      `<p>${tr("Who won? Skip the score if you are planning ahead.","¿Quién ganó? Puedes omitir el marcador en un ensayo.")}</p>
      ${s.teams.map((c,i)=>b("finish:"+i,icon("flag")+h(c.name),"primary wide")).join("")}
      ${b("finish:2",tr("Log without winner","Anotar sin ganador"),"light wide")}`}
    </div>
    <div class="readiness">${emph(s.teams[t].name)}<span>${h(summary(a))}</span>
    ${b("view:coverage",tr("Check coverage","Ver cobertura")+icon("right",16),"text")}
    </div></section>
    <section class="turns">
    <div class="turns-head">${tr("All 20 turns","Los 20 turnos")}${b("spent",icon("held",15)+tr("Retired","Retiradas")+" · "+[...used(s).values()].filter(m=>!m.ban).length,"text")}
    </div>
    ${orderRows(s,j,t,true)}
    <p class="after">${tr("Choose a completed turn to rewind or branch before it. Side and order lock on the first move.","Elige un turno jugado para retroceder o crear una variante. El lado y el orden se fijan al empezar.")}</p></section></div>${tape(s,t)}`;
}

export function suggestions(s,query){
  const d=action(current(s));
  if(!d)return "";
  const f=key(query),reserved=used(s),dropped=new Set(s.lost.map(key));
  const ranking=new Set(s.teams[d.team].ready.flat().map(key));
  const list=catalog(s).map((name,i)=>({name,i,id:key(name)}))
    .filter(x=>!f||x.id.includes(f)).map(x=>({...x,ban:reserved.get(x.id),out:dropped.has(x.id)}));
  const priority=x=>Number(!x.id.startsWith(f))*8+Number(x.id!==f)*64+Number(!!x.ban||x.out)*32+Number(!ranking.has(x.id));
  list.sort((a,c)=>priority(a)-priority(c)||a.name.localeCompare(c.name,"en"));
  const known=list.some(x=>x.id===f);
  const newEntry=!known&&query.trim()?b("new-pick",icon("plus")+tr("Use ","Usar ")+caption(query),"option new-entry"):"";
  const heading=tr("Ready","Lista");
  return newEntry+`<div class="pick-list">${list.map(({name,i,id,ban,out})=>{
    const detail=ban?`${gameTag(ban.j)} · ${actName(ban)}`:out?tr("On hold","De baja"):ranking.has(id)?heading:"";
    return b("pick:"+i,patch(name)+caption(name)+`<small>${detail}</small>`,"option",(ban||out)?"disabled":"");
  }).join("")||(!newEntry?`<p>${tr("Start by typing a callsign.","Empieza con un nombre.")}</p>`:"")}</div>`;
}
export function pools(s,t){
  const club=s.teams[t];
  const excluded=used(s);
  const can=(n)=>!excluded.has(key(n));
  return `<section class="page-head"><div><h1>${h(club.name)} · ${tr("Role pools","Repertorios")}</h1>
    <p>${tr("Repeat a name across roles to mark a flex. Save each team separately.","Repite un nombre en varios puestos para marcar flexibilidad. Guarda cada equipo por separado.")}</p></div>
    <div class="field-row">${b("paste",icon("sheet")+tr("Paste table","Pegar tabla"),"outline")}
    ${b("export-table",icon("download")+tr("Export TSV","Exportar TSV"),"outline")}</div></section>
    <section class="pool-grid">
    <div class="pool-name"><label>${tr("Team name","Nombre del equipo")}<input id="team-name" data-pool maxlength="36" value="${h(club.name)}"></label>
    <p>${tr("Use the same names for both teams, separated by commas. Keep retired picks here. The log rules them out.","Usa los mismos nombres en ambos equipos y sepáralos con comas. Deja aquí las opciones retiradas. El historial las descuenta.")}</p></div>
    <div class="pool-head"><strong>${tr("Role","Puesto")}</strong><strong>${tr("Ready to play","Preparadas")}</strong>
      <strong>${tr("Could practice","Para practicar")}</strong></div>
    ${ROLES.map((_,r)=>`<div class="pool-line">
      <h2 class="minor-title">${roleMark(r)}${role(r)}</h2>
      ${["ready","learn"].map(k=>`<label><span>${k==="ready"?tr("Ready to play","Preparadas"):tr("Could practice","Para practicar")}</span>
        <textarea spellcheck="false" id="${k}-${r}" data-pool aria-label="${role(r)} · ${k==="ready"?tr("Ready to play","Preparadas"):tr("Could practice","Para practicar")}" rows="2">${h(club[k][r].join(", "))}</textarea>
        </label>`).join("")}</div>`).join("")}
    <div class="pool-save"><span id="write-alert">${tr("Changes apply to this scenario only.","Los cambios solo afectan a este escenario.")}</span>
    ${b("apply-pools",tr("Save pools","Guardar repertorios")+icon("check"),"primary")}</div></section>`;
}
