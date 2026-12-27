import {over,clearAssumptions,wins,originalExample} from "./series.mjs";
import {examine,run,frame,without,LOCK,BAN,FREE,OUT,FIXED,GAP,CONFLICT} from "./analysis.mjs";
import {tr, icon, patch, caption, roleName as role, esc as h, picks, slots, rate, gc, button as b, and} from "./marks.mjs";
import {summary,gameRecord,gameTag} from "./views.mjs";
import {lineup,details,edgeText} from "./report.mjs";
import {tape} from "./tape.mjs";
import {responses} from "./responses.mjs";
import {together,jointRecord} from "./dual.mjs";
export const strip=s=>{const clone=structuredClone(s);clearAssumptions(clone);return clone;};
const trialEdges=(s,t)=>s.teams[t].trial.flatMap((names,r)=>names.map(name=>({name,r})));

function lessonBlock(head,items,empty,extra=""){
  return `<section><h2 class="minor-title">${head}</h2>${items?.length?
    `<ul class="checklist">${items.map(e=>`<li><i></i> ${edgeText(e)}</li>`).join("")}</ul>`:`<p>${empty}</p>`}${extra}</section>`;
}
export function brief(s,t,a,{copy=false,notes=true,history=true}={}){
  const home=s.teams[t],opp=s.teams[1-t],done=over(s);
  const training=trialEdges(s,t);
  const prior=done?null:examine(frame(strip(s),t));
  const name=h(home.name),other=h(opp.name),fixed=a?.base.kind===FIXED;
  const locked=a?.fixed?.kind===FIXED||a?.input.games===1&&a?.input.names.filter(x=>x.status===LOCK).length===5;
  const title=tr("Run sheet","Guía de práctica");
  const watch=a?.base.exposure.map(i=>a.input.names[i].name)??[];
  const note=h(s.note);
  const date=originalExample(s)?tr("Fictional scrim · practice callsigns","Ensayo ficticio · nombres de ejemplo"):
    s.sample?tr("Adapted from a fictional scrim","Adaptado de un ensayo ficticio"):tr("Staff rehearsal","Ensayo técnico");
  const noteStatus=tr("Staff notes","Notas del cuerpo técnico");
  const exhausted=a&&!a.full.complete;
  const more=a?.shield&&!a?.shield?.exact?tr("Tested plan. Minimum not proven.","Plan verificado. Mínimo por demostrar."):"";
  return `<article class="brief">
    <header class="brief-head"><div><span>Scrimweave · ${h(s.name)} · ${date}</span>
      <h1>${title} · ${name}</h1>
      <p>${tr("Against","Rival")} ${other} · ${wins(s)[t]}–${wins(s)[1-t]} · ${tr("Best of","Al mejor de")} ${s.best}
        · ${done?tr("Series complete","Serie terminada"):gc(s.log.length)}${s.log.some(g=>g.winner===2)?tr(" · Partial score"," · Marcador parcial"):""}</p></div>
      ${copy?"":`<div class="field-row noprint">${b("export-sheet",icon("download")+tr("Save run sheet","Descargar guía"),"outline")}
      ${b("print",icon("print")+tr("Print / PDF","Imprimir / PDF"),"primary")}</div>`}</header>
    ${done?"":`<div class="brief-scores"><span>${tr("From pools","Con repertorios")} <b>${h(summary(prior))}</b></span>${icon("arrow")}<span>${tr("This scenario","Este escenario")} <b>${h(summary(a))}</b></span></div>`}
    ${!done&&s.lost.length?`<p class="listed">${tr("Unavailable for the remaining games","Bajas del resto de la serie")} · ${h(s.lost.join(", "))}</p>`:""}
    ${done?"":`<p class="brief-read">${h(details(a).sub)} ${watch.length?
       tr(`One smallest loss set: ${h(watch.join(", "))}.`,`Un conjunto mínimo de bajas incluye ${h(watch.join(", "))}.`):""}</p>`}
    <div class="lesson-block">
      ${lessonBlock(tr("Trials in this scenario","Pruebas del escenario"),training,tr("No trials applied.","Sin prácticas simuladas."))}
      ${done||fixed?"":lessonBlock(tr("To fill the gaps","Para cerrar huecos"),a.one,exhausted?tr("More options needed.","Faltan opciones."):tr("Covered already.","Ya cubierto."))}
      ${done||fixed||locked?"":lessonBlock(s.lost.length?tr("To cover one more loss","Para cubrir otra baja"):tr("To cover one loss","Para cubrir una baja"),a.shield?.edges,a.shield?tr("Covered already.","Ya cubierto."):tr("Not possible with this list.","Imposible con esta lista."),more?`<p>${more}</p>`:"")}
    </div>
    ${!fixed&&!done?`<p class="brief-caveat">${locked?tr("All five picks are locked. Only roles can change.","Las cinco selecciones son fijas. Solo pueden cambiar los puestos."):tr("The two targets are alternatives. Add the listed drills for one target to the active trials. Rerun after practice. No new opposing picks or bans assumed.","Las dos metas son alternativas. Suma las prácticas de una meta a las pruebas actuales y vuelve a calcular al entrenar. No se anticipan nuevas decisiones rivales.")}</p>`:""}
    ${done?"":lineup(s,t,a,true)}
    ${done?"":together(s,t,true)}
    ${notes?`<section class="staff-notes"><header><h2 class="minor-title">${noteStatus}</h2>
      ${copy?"":b("notes",icon("pen",16)+tr("Edit notes","Editar notas"),"text noprint")}</header>
      ${note?`<p>${note}</p>`:`<div class="next-lines">${copy?"":`<span class="noprint">${tr("Add a scrim date, an owner or a condition to test.","Añade fecha, responsable o condición que debe probarse.")}</span>`}</div>`}
    </section>`:""}
    ${done?"":responses(a,true)}
    ${done?"":jointRecord(s,t)}
    ${history?`<details class="history-list" open><summary>${tr("Series record","Registro de serie")}</summary>
    ${tape(s,t,true)}
    <div class="records">${s.log.map((g,j)=>gameRecord(s,j,t)).join("")}</div></details>`:""}
    <p class="scope-note">${tr("Planning exercise only. One use per name by either side. A ban expires after its game. Coverage assumes the series goes the distance and roles can be reassigned after a loss. The allocation tests availability, not match outcomes.","Solo preparación. Cada nombre se usa una vez entre ambos equipos. Un veto dura una partida. Se asume la serie completa y se permite reasignar tras una baja. La cobertura mide disponibilidad.")}</p>
  </article>`;
}

const segment=(r,cells,start)=>`<div class="ledger-row"><b>${role(r)}</b><span>${cells.map(c=>gameTag(start-1+Math.floor(c/5))).join(" · ")}</span></div>`;
export function math(a){
  const {input:f,base:p}=a,d=details(a);
  const fixed=p.kind===FIXED, conflict=p.kind===CONFLICT;
  const equation=conflict?tr(`${p.need} fixed picks for ${slots(p.have)}`,`${p.need} selecciones fijas para ${slots(p.have)}`)
    :p.kind===GAP?tr(`${slots(p.need)} − ${picks(p.have)} = ${p.need-p.have} short`,`${slots(p.need)} − ${picks(p.have)} = ${p.need-p.have===1?"falta":"faltan"} ${p.need-p.have}`)
    :tr(`${picks(p.have)} − ${slots(p.need)} + 1 = ${p.loss} to break`,`${picks(p.have)} − ${slots(p.need)} + 1 = ${p.loss} para romper`);
  return `<p class="lead">${h(d.sub)}</p>
    ${fixed?"":`<div class="formula">${equation}</div>
      <div class="split-ledger"><section><h3>${tr("Roles and games","Puestos y partidas")}</h3>
        ${d.groups.map(g=>segment(g.r,g.cells,f.start)).join("")||"—"}</section>
        <section><h3>${conflict?tr("Locked picks","Selecciones fijas"):tr("Counted once","Sin repetir")}</h3>
        ${d.names.map(n=>b("entry:"+n.i,patch(n.name)+caption(n.name)+(n.status===LOCK?icon("held",15):"")+icon("right",14),"proof-pick")).join("")||"—"}</section></div>`}
    <p>${fixed?tr("All five picks are locked. Only role assignments can change.","Las cinco selecciones son fijas. Solo pueden cambiar de puesto."):conflict?tr("These current picks must play this game. They lack distinct ready roles. A substitute cannot replace one.","Las selecciones fijas deben jugar ahora. Faltan puestos distintos preparados para ellas. No se pueden sustituir."):
      tr("We check each group of roles for this game and the remaining games. No group can use more distinct picks than its combined pool. The witness here is one tight group.","Se comprueba cada grupo de puestos para esta partida y las restantes. Un grupo no puede usar más opciones distintas que las de su repertorio combinado. Aquí se muestra uno de los grupos limitantes.")}</p>
    ${p.loss?`<p>${tr("One smallest set of additional losses","Un conjunto mínimo de bajas adicionales")} · <b>${h(p.exposure.map(i=>f.names[i].name).join(", "))}</b>. ${tr("Current locked picks cannot be taken away.","Las selecciones ya fijas no se retiran.")}</p>${b("stress",tr("Simulate losses","Simular bajas")+icon("arrow"),"primary")}`:""}
    <p>${tr("Trial picks count only while selected. Future bans and opposing picks are unknown. The result measures role coverage, not composition quality or wins.","Las pruebas cuentan solo mientras están activadas. Los vetos y las selecciones rivales futuras se desconocen. Se mide la cobertura de puestos.")}</p>
    ${b("method",tr("View method","Ver método")+icon("right"),"text")}`;
}
export function method(){
  return `<div class="prose">
  <h3>${tr("One pick, one job","Una opción, un puesto")}</h3>
  <p>${tr("Each open game needs one pick per role. A flexible pick can go to several roles, just once in total. Both teams’ prior picks retire. A ban is temporary. Today’s own picks must all fit today.","En cada partida abierta hace falta una selección por puesto. Una opción flexible puede ir a varios puestos, una sola vez en total. Las selecciones anteriores de ambos equipos se retiran. Un veto es temporal. Las selecciones propias de hoy deben encajar hoy.")}</p>
  <h3>${tr("Count drills","Cuenta de prácticas")}</h3>
  <p>${tr("The assignment first honors current locks, then fills as many slots as possible, then minimizes new role–pick pairs from your practice list. A trial assumes the coach can teach that pairing. You decide whether it is realistic. One pairing counts as one drill regardless of difficulty.","La asignación primero respeta las selecciones fijas, luego llena tantos puestos como sea posible y por último minimiza las parejas nuevas de opción y puesto de tu lista. Una prueba supone que es posible aprender esa combinación. Tú valoras si es realista. Cada pareja cuenta como una práctica sin ponderar su dificultad.")}</p>
  <h3>${tr("Prepare for one more loss","Prepara una baja más")}</h3>
  <p>${tr("For a complete lineup the response card starts at a missing pick and follows the shortest chain to a spare. Each link changes the pick in one slot. Each route starts from the same lineup. A fresh calculation can choose a different lineup.",
    "Cuando se cubren todos los puestos, cada relevo parte de la baja y sigue el camino más corto hasta una reserva. Cada paso cambia una elección. Las rutas parten de la misma alineación. Un cálculo nuevo puede elegir otra.")}</p>
  <p>${tr("A protected plan still fills every slot after any single additional unlocked name is removed from the remaining games. The assignment may change. A loss can last longer than a ban. In the final game they have the same duration. Opponent strategy, damage balance and results are outside this test.","Un plan protegido sigue llenando todos los puestos tras retirar una opción adicional sin fijar durante el resto de la serie. Se permite reorganizar después. Una baja puede durar más que un veto. En la última partida duran lo mismo. No se modelan estrategia rival, equilibrio de daño ni resultados.")}</p>
  <p>${tr("The search tests increasingly large practice sets. A verified fallback is labeled if the search reaches its limit before proving a minimum. The shortest plan for simple coverage is always computed exactly.","Se prueban conjuntos de práctica de tamaño creciente. Si se alcanza el límite antes de demostrar el mínimo, se identifica el plan alternativo comprobado. El plan más corto para la cobertura simple se calcula de forma exacta.")}</p></div>`;
}
export function optionInfo(a,i) {
  const f=a.input,o=f.names[i],p=a.base;
  const cells=p.slots.map((idx,c)=>idx===i?c:-1).filter(c=>c!==-1);
  const ready=[0,1,2,3,4].filter(r=>f.ready[i] & (1<<r)).map(role);
  const assigned=cells.length?gc(f.start+Math.floor(cells[0]/5))+" · "+role(cells[0]%5):tr("Not assigned","Sin asignar");
  const alt=o.status!==LOCK?run(without(f,i)):null;
  return `<div class="token-head">${patch(o.name)}<span>${h(o.name)}</span></div>
    <p>${tr("Available roles with trials","Puestos contando pruebas")} · <b>${and(ready)||"—"}</b></p>
    <p>${tr("Example lineup","Ejemplo")} · <b>${assigned}</b></p>
    ${o.status===BAN?`<p>${tr("Temporarily banned this game.","Vetada en esta partida.")}</p>`:""}
    ${o.status===LOCK?`<p>${tr("Locked on this team for the current game.","Fija para este equipo en esta partida.")}</p>`:`<div class="formula">${tr("Without","Sin")} ${h(o.name)} · ${alt.missing?summary({base:alt}):rate(alt)}</div>
      ${b("deny:"+i,icon("block")+tr("Test this loss","Probar esta baja"),"primary")}`}`;
}
export function roleInfo(a,r){
  const f=a.input,entries=f.names.filter(o=>f.ready[o.i]&1<<r);
  return `<p>${tr("These are the options entered for this role, including any active trials.","Opciones registradas para este puesto contando las pruebas activas.")}</p>
    <div class="pool-status">${entries.map(o=>{
      const state=o.lost?tr("Test loss","Baja de prueba"):o.status===LOCK?tr("Locked","Fija"):o.status===BAN?tr("Banned until next game","Vetada hasta la siguiente"):o.status===OUT?tr("Spent","Retirada")+" · "+gameTag(o.record.j):tr("Available","Disponible");
      return `<div>${patch(o.name)}${caption(o.name)}<span>${state}</span></div>`;
    }).join("")||"—"}</div>${b("view:pools",tr("Edit pools","Editar repertorios")+icon("right"),"outline")}`;
}
export function stress(a,s){
  const {input:f,base:p}=a;
  const marked=p.exposure.map(i=>f.names[i].name);
  const available=f.names.filter(o=>o.status===FREE||o.status===BAN&&f.games>1);
  const known=s.lost;
  return `<p>${tr("Take an unlocked name out of the remaining games. The worksheet will reassign every role it can.","Retira una opción sin fijar de las partidas restantes. Se reordenarán todos los puestos posibles.")}</p>
    ${known.length?`<h3>${tr("Already removed","Bajas simuladas")}</h3><div class="active-loss">${known.map((v,i)=>b("restore:"+i,caption(v)+icon("close",14),"pill")).join("")}</div>`:""}
    ${marked.length?`<h3>${tr("One minimum set that breaks coverage","Una combinación mínima que deja huecos")}</h3><p>${h(marked.join(", "))}</p>
      ${b("solve:loss",icon("block")+tr("Test this set","Probar estas bajas"),"primary")}`:""}
    ${available.length?`<h3>${tr("Choose one option","Elige una opción")}</h3><div class="inline-row"><select aria-label="${tr("Option to remove","Opción a retirar")}" id="single-loss">${available.map(o=>`<option value="${o.i}">${h(o.name)}</option>`).join("")}</select>
    ${b("deny:select",icon("minus")+tr("Remove","Retirar"),"outline")}</div>`:""}
    ${known.length?b("restore:all",tr("Restore all","Recuperar todas"),"text"):""}`;
}
