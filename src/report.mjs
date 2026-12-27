import { key, action } from "./series.mjs";
import {
  GAP, THIN, CONFLICT, FIXED, LOCK, BAN, OUT, countTrial, topology, cellsForMask
} from "./analysis.mjs";
import {
  tr, esc as h, roleName as role, gc, nominal, slots, picks, drills, and, icon, roleMark, rc, patch,
  button as b, tool, caption, rate, indicators, legend
} from "./marks.mjs";

const chooseRole=r=>`<span class="role role-${r}">${roleMark(r)} ${role(r)}</span>`;
const gamesTitle=({start:a,total:z})=>a===z?gc(a):tr(`Games ${a}–${z}`,`Partidas ${a}–${z}`);
export function positions(p,games){
  const cells=cellsForMask(p.groups,games);
  return [0,1,2,3,4].map(r=>({r,cells:cells.filter(c=>c%5===r)})).filter(x=>x.cells.length);
}
export function details(a) {
  const {input:f,base:p}=a, ids=p.members, groups=positions(p,f.games);
  const names=ids.map(i=>f.names[i]);
  const roles=and(groups.map(g=>role(g.r)));
  const shortage=p.need-p.have;
  const shared=names.filter(x=>groups.filter(g=>linked(x,g,p,f)).length>1);
  const dual=shared[0];
  const target=p.exposure.length===1?f.names[p.exposure[0]].name:null;
  let title,sub,foot;
  if(p.kind===GAP) {
    title=shortage===1?tr("One slot short","Falta un puesto"):tr(`${shortage} slots short`,`Faltan ${shortage} puestos`);
    if(dual&&groups.length===2&&shortage===1){
      title=shared.length>1?tr(`${shared.length} picks overlap.`,`Se repiten ${shared.length} opciones.`):
        tr(`${dual.name} is on both lists.`,`${dual.name} figura en ambas listas.`);
    }
    if(groups.length===1&&p.have===0){
      sub=tr(`${roles} has no options for ${slots(p.need)}.`,`No hay opciones para ${slots(p.need)} de ${roles.toLowerCase()}.`);
    }else if(groups.length===1){
      sub=tr(`${roles} needs ${slots(p.need)} and has ${picks(p.have)}.`,`${roles} necesita cubrir ${slots(p.need)} y tiene ${picks(p.have)}.`);
    }else{
      sub=tr(`${roles} need ${p.need} distinct picks. They share a pool of ${p.have}.`,`${roles} necesitan ${p.need} opciones distintas. Entre todos tienen ${p.have}.`);
    }
    foot=shared.length>1?tr("Each flexible pick can cover just one slot in the series.","Cada opción flexible solo puede cubrir un puesto en toda la serie."):dual?tr(`${dual.name} can cover just one slot across this series.`,`${dual.name} solo puede ocupar un puesto en toda la serie.`)
      :tr("A pick used by either team stays out for the rest of the series.","Elegir una opción la retira de ambos equipos por el resto de la serie.");
  }else if(p.kind===CONFLICT){
    title=tr("The picks don’t fit.","Las selecciones chocan.");
    sub=p.have===0?(p.need===1?tr("A locked pick has no ready role this game.","Una selección fija no tiene puesto preparado en esta partida."):
      tr(`${p.need} locked picks have no ready role this game.`,`Hay ${p.need} selecciones fijas sin puesto preparado en esta partida.`))
      :tr(`${p.need} locked picks compete for ${slots(p.have)} this game.`,`Hay ${p.need} selecciones fijas para ${slots(p.have)} de esta partida.`);
    foot=tr("Add a role in Pools, test practice or rewind the draft.","Añade un puesto en Repertorios, ensaya o vuelve a un turno anterior.");
  }else if(p.kind===FIXED){
    title=tr("Five picks locked.","Cinco selecciones fijas.");
    sub=tr("Each has a different role in this scenario. The current lineup is complete.","Cada una tiene un puesto distinto en este escenario. La alineación está completa.");
    foot=action(a.input.today)?
      tr("The other side still has a turn. Finish the draft before recording the result.","Queda un turno del otro equipo. Termina la selección antes de registrar el resultado."):
      tr("Review the lineup below, then record the result in the draft.","Revisa la alineación y registra el resultado en la selección.");
  }else if(p.loss===1){
    title=tr("Full, but fragile.","Todo cubierto, sin margen.");
    sub=tr(`Losing ${target} would open a gap. ${roles} ${groups.length===1?"has":"have"} ${picks(p.have)} for ${slots(p.need)}.`,
      `Sin ${target} quedaría un hueco. ${roles} ${groups.length===1?"tiene":"tienen"} ${picks(p.have)} para ${slots(p.need)}.`);
    foot=tr("Test a loss before committing to this rehearsal.","Prueba una pérdida antes de cerrar el ensayo.");
  }else{
    title=p.loss===2?tr("Any one loss covered.","Una baja cubierta."):tr(`Safe through ${p.loss-1} losses.`,`Margen de ${p.loss-1} bajas.`);
    sub=tr(`Reassign after a loss. It takes at least ${p.loss} more unavailable picks to open a gap.`,
      `Reorganiza tras una baja. Deben faltar al menos otras ${p.loss} opciones para abrir un hueco.`);
    foot=tr("The diagram shows one of the tightest groups.","El diagrama muestra uno de los grupos con menos margen.");
  }
  return {title,sub,foot,groups,names};
}
function linked(x,g,p,f){
  return Boolean(topology(f.ready[x.i],x.status,f.games)&p.groups&((1<<g.r)|(1<<(g.r+5))));
}
// Both ends of every strand use the same normalized positions as the HTML labels.
function strand(path,r,shared,delay){
  const paint=rc[r];
  return `<g fill="none" stroke-linecap="round" stroke-linejoin="round" class="strand" style="--lag:${delay}ms">
    <path d="${path}" stroke="#0a1227" stroke-width="22"/>
    <path d="${path}" stroke="${paint}" stroke-width="12"/>
    <path d="${path}" stroke="#0a1227" stroke-opacity=".23" stroke-width="9" stroke-dasharray="1 6"/>
    <path d="${path}" stroke="#fff" stroke-width="2" stroke-opacity=".46" transform="translate(0 -3.2)"/>
    <path d="${path}" stroke="#09182b" stroke-width="2" stroke-opacity=".35" transform="translate(0 3.3)"/>
    ${shared?`<path class="signal" d="${path}" pathLength="100" stroke="#fff6d5" stroke-width="4" stroke-dasharray="9 100"/>`:""}
  </g>`;
}
function network(a,d){
  const {input:f,base:p}=a;
  if(p.kind===FIXED)return `<div class="settled">${p.slots.map((i,r)=>`<span>${chooseRole(r)}${patch(f.names[i].name)}${caption(f.names[i].name)}</span>`).join("")}</div>`;
  if(!d.names.length)return `<div class="empty-net">${d.groups.map(g=>`<div class="empty-role">${chooseRole(g.r)}<i></i>${slots(g.cells.length)}</div>`).join("")}
    ${b("view:pools",icon("plus")+tr("Set up your pools","Preparar repertorios"),"light")}</div>`;
  const visible=d.names.slice(0,6),more=d.names.length-visible.length;
  const total=visible.length+Number(more>0);
  const g=d.groups;
  const height=Math.max(192,g.length*66,total*53);
  const sy=(i,n)=>(i+.5)*height/n;
  const ly=i=>sy(i,total),ry=i=>sy(i,Math.max(g.length,1));
  const traces=[];
  let offset=0;
  const sources=visible.map((o,i)=>{
    const targets=g.map((v,j)=>linked(o,v,p,f)?j:-1).filter(j=>j!==-1);
    for(const j of targets){
      const path=`M0 ${ly(i)} C154 ${ly(i)} 164 ${ry(j)} 320 ${ry(j)}`;
      traces.push(strand(path,g[j].r,targets.length>1,offset++*72));
    }
    return b("entry:"+o.i,patch(o.name)+caption(o.name)+(o.status===LOCK?icon("held",15):o.trial?icon("test",14):"")+`<i></i>`,
      "net-token"+(targets.length>1?" shared":""),`style="top:${ly(i)}px" title="${h(o.name)}" aria-label="${h(o.name)} · ${tr("check availability","ver disponibilidad")}"`);
  }).join("");
  const roles=g.map((v,j)=>{
    const num=v.cells.length;
    const fixed=p.kind===CONFLICT;
    const n= v.cells.filter(c=>p.slots[c]!==-1).length;
    return b("role:"+v.r,
      `<i></i><span>${roleMark(v.r)}</span><span class="plate-copy"><b>${role(v.r)}</b> <small>${fixed?tr("This game","Esta partida"):slots(num)}</small></span>`+
      (fixed?"":`<span class="pips" aria-hidden="true">${Array.from({length:num},(_,z)=>`<em class="${z<n?"lit":"hole"}"></em>`).join("")}</span>`),
      "net-role",`style="top:${ry(j)}px;--rope:${rc[v.r]}"`);
  }).join("");
  return `<div class="net" style="height:${height}px">
    <div class="routes"><svg aria-hidden="true" viewBox="0 0 320 ${height}" preserveAspectRatio="none" width="100%" height="100%">${traces.join("")}</svg></div>
    ${sources}${more?b("proof","+"+more+" "+tr("more","más")+" "+icon("right"),"net-token extra",`style="top:${ly(total-1)}px"`):""}
    ${roles||`<span class="no-lane">${icon("warn",22)}${tr("No role yet","Sin puesto")}</span>`}
  </div>`;
}
export function field(s,t,a){
  const {base:p,input:f}=a,d=details(a);
  const status=p.kind===CONFLICT?"error":!p.complete?"issue":p.kind===THIN&&p.loss===1?"tight":"solid";
  const contested=p.kind===CONFLICT;
  return `<section class="field ${status}" aria-labelledby="call">
    <div class="stitch"></div>
    <div class="field-top"><span>${gamesTitle(f)} <i></i> ${h(s.teams[t].name)}</span>
    ${b("proof",icon("info",16)+tr("Show the math","Ver cálculo"),"math")}</div>
    <div class="read">
      <div class="read-num"><div><strong>${contested?p.missing:p.filled}</strong>${contested?"":`<span>/${p.slots.length}</span>`}</div>
      <span>${contested?tr("Unplaced","Sin puesto"):tr("Slots covered","Puestos cubiertos")}</span></div>
      <div class="read-copy"><h1 id="call">${h(d.title)}</h1><p>${h(d.sub)}</p></div>
    </div>
    <div class="seam"></div>
    ${network(a,d)}
    <div class="net-foot">${icon(p.kind===GAP||contested?"warn":status==="solid"?"shield":"info",18)}<span>${h(d.foot)}</span>
    ${p.loss?b("stress",tr("Test a loss","Probar baja")+icon("arrow",16),"ghost-cta"):""}</div>
  </section>`;
}
export function edgeText(e){return `<b>${h(e.name)}</b> ${icon("arrow",15)} ${role(e.r)}`;}
export function practice(s,t,a){
  const {input:f,one,shield,base:p,full}=a;
  const team=s.teams[t],tried=countTrial(team);
  const few=one?.length||0, fixed=p.kind===FIXED, bulk=shield?.edges.length;
  const badge=tried?b("reset-trials",icon("undoAll",15)+tr("Reset trials","Quitar pruebas"),"text"):"";
  let aim="";
  if(fixed)aim=`<p>${tr("This lineup has no open slots.","Esta alineación está cerrada.")}</p>${b("view:draft",(action(f.today)?tr("Finish draft","Terminar selección"):tr("Record result","Anotar resultado"))+icon("arrow"),"primary wide")}`;
  else if(few)aim=`<div class="goal">
    <h3>${tr("Cover every slot","Cubrir los puestos")}</h3>
    <p>${tr(`${tried?nominal(few,"more drill","more drills","",""):drills(few)} needed from your list.`,`Necesitas ${drills(few)}${tried?" más":""} de tu lista.`)}</p>
    ${b("solve:one",icon("test",19)+(few===1?tr(`Try ${h(one[0].name)} in ${role(one[0].r)}`,`Probar ${h(one[0].name)} en ${role(one[0].r).toLowerCase()}`):tr(`Test ${drills(few)}`,`Probar ${drills(few)}`)),"primary wide")}
    </div>`;
  else if(!one)aim=`<div class="goal">
    <h3>${tr("The list falls short","Faltan alternativas")}</h3>
    <p>${full.missing?tr("The current picks still conflict after every listed drill.","Las selecciones siguen chocando aun con todas las prácticas."):tr(`All drills together cover ${rate(full)}. Add a different option.`,`Todas las prácticas cubren ${rate(full)}. Añade una opción distinta.`)}</p>
    ${b("view:pools",icon("pools")+tr("Edit pools","Editar repertorios"),"primary wide")}</div>`;
  else aim=`<div class="fit-good">${icon("check",22)}<span>${tr("Every slot has a pick","Todos los puestos cubiertos")}</span></div>`;
  let insurance="";
  if(!fixed&&one&&a.fixed?.kind!==FIXED){
    const how=!shield?tr("Even the full practice list cannot protect every pick.","Ni la lista entera permite cubrir cualquier baja.")
      :!bulk?tr("Any one available name can drop out if roles are reassigned.","Puedes perder una opción disponible si reorganizas los puestos.")
      :shield.exact?(tried?tr(`${nominal(bulk,"more drill","more drills","","")} needed (${tried+bulk} in all). Reassign if needed.`,`Necesitas ${drills(bulk)} más (${tried+bulk} en total). Reasigna si hace falta.`)
        :tr(`Minimum of ${drills(bulk)} in total. Reassign if needed.`,`Mínimo de ${drills(bulk)} en total. Reasigna si hace falta.`))
      :tr(`Tested with ${drills(bulk)}. A shorter plan may exist.`,`Probado con ${drills(bulk)}. Podría haber un plan más corto.`);
    insurance=`<div class="goal shield-goal"><h3>${icon("shield",18)} ${s.lost.length?tr("Survive one more loss","Resistir otra baja"):tr("Survive one loss","Resistir una baja")}</h3><p>${how}</p>
      ${bulk?b("solve:shield",tr(`Test ${drills(bulk)}`,`Probar ${drills(bulk)}`)+icon("arrow"),"outline wide"):shield?b("stress",tr("Remove an option","Simular una baja")+icon("minus"),"primary wide"):b("view:pools",tr("Add alternatives","Añadir opciones")+icon("right"),"text")}</div>`;
  }
  const all=team.learn.flatMap((row,r)=>row.map((name,j)=>({r,j,name})));
  const rows=all.map(({r,j,name})=>{
    const o=f.names.find(x=>key(name)===x.id);
    const on=Boolean(o.trial & 1<<r);
    const unavailable=o.status===OUT||o.status===BAN&&f.games===1;
    const rec=one?.some(e=>e.i===o.i&&e.r===r);
    return b(`trial:${r}:${j}`,`<span class="mini-box">${on?icon("check",16):""}</span>${patch(name)}${caption(name)}
      <span class="to-lane">${roleMark(r)}${role(r)}</span>${unavailable?icon("block",16):rec?`<span class="shortest" aria-label="${tr("In shortest plan","En el plan mínimo")}"></span>`:""}`,
      "trial-row"+(on?" on":""),`aria-pressed="${on}" ${unavailable&&!on?"disabled":""}`);
  }).join("");
  return `<aside class="practice" aria-labelledby="practice-title">
    <header><h2 id="practice-title">${tr("Practice plan","Plan de práctica")}</h2>${badge||tool("method","help",tr("How practice works","Cómo ensayar"))}</header>
    <div class="glance">${p.missing?tr(`${p.missing} unplaced`,`${p.missing} sin puesto`):rate(p)} · ${h(details(a).title)}</div>
    ${aim}${insurance}
    <div class="tests"><header><h3>${tr("Try one at a time","Probar una por una")}</h3>${b("view:pools",tr("Edit","Editar")+icon("pen",15),"text")}</header>
    ${all.length?`<div class="trial-list">${rows}</div>`:`<p>${tr("List practice candidates in Pools.","Añade opciones de práctica en Repertorios.")}</p>`}
    </div>
    <small>${tr("Trials never change your ready pool.","Las pruebas no cambian tu repertorio disponible.")}</small>
  </aside>`;
}

export function lineup(s,t,a,print=false){
  const {input:f,base:p}=a;
  const roles=[0,1,2,3,4];
  const heading=p.missing?tr("Unresolved roles","Puestos sin resolver"):p.complete?tr("One possible lineup","Una alineación posible"):tr("Where the gap lands","Dónde queda el hueco");
  const sub=p.missing?tr("Some current picks have no place. This example cannot be played.","Hay selecciones sin puesto. Este ejemplo aún no se puede usar.")
    :!p.complete?tr("Moving a flex pick can move the empty slot without fixing it.","Mover una opción flexible puede trasladar el hueco a otro puesto.")
    :tr("One use per pick. No further opposing picks or bans assumed.","Un solo uso por opción. Sin nuevas selecciones ni vetos del rival.");
  return `<section class="lineup">
    <header><div><h2>${heading}</h2><p>${sub}</p></div>
    ${!print?b("view:draft",tr("Rehearse draft","Ensayar selección")+icon("arrow"),"outline"):""}</header>
    <div class="table-wrap"><table class="assign"><thead><tr><th scope="col">${tr("Game","Partida")}</th>
    ${roles.map(r=>`<th scope="col">${chooseRole(r)}</th>`).join("")}</tr></thead>
    <tbody>${Array.from({length:f.games},(_,j)=>`<tr><th scope="row">${gc(f.start+j)}</th>${roles.map(r=>{
      const i=p.slots[j*5+r],o=f.names[i];
      const trial=o&&o.trial&1<<r;
      const mark=o?.status===LOCK;
      return `<td data-position="${role(r)}" class="${!o?"vacant":trial?"trial":""}">${o?
        `<span>${patch(o.name)}${caption(o.name)}${indicators(mark,trial)}</span>`:
        `<span>${icon("warn",17)}${tr("Open","Falta")}</span>`}</td>`;
    }).join("")}</tr>`).join("")}</tbody></table></div>
    ${legend(tr("Other combinations may work.","Puede haber más combinaciones."))}
  </section>`;
}
