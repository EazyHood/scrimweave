import {scrim} from "./scrim.mjs";
import {LOCK,countTrial} from "./analysis.mjs";
import {tr, gc, nominal, roleName as role, rate, esc as h, button as b, drills, slots, icon, patch, roleMark, indicators, legend} from "./marks.mjs";

const club=(s,t)=>h(s.teams[t].name);
const tally=q=>`${q.filled}/${q.seats.length}`;
const blocks=()=>tr("Two-team rehearsal","Ensayo conjunto");
const phrase=q=>q.issue?tr("Resolve locked picks first.","Resuelve las selecciones fijas primero."):
  q.extra?tr(`${nominal(q.extra,"extra gap","extra gaps","","")} from shared picks.`,q.extra===1?"Un hueco adicional por opciones compartidas.":`${q.extra} huecos adicionales por opciones compartidas.`):
    q.gap?tr("No extra gaps from shared picks.","Compartir opciones no añade huecos."):
    tr("Both lineups fit at the same time.","Caben las dos alineaciones a la vez.");
const lesson=(s,e)=>`<span>${club(s,e.team)} · <b>${h(e.name)}</b> → ${role(e.r)}</span>`;
function counts(s,q) {
  return q.sides.map((f,k)=>`<span>${club(s,f.team)} <b>${rate(q.plans[k])}</b></span>`).join(`<i>+</i>`);
}
function details(s,q){
  return q.sides.map(f=>{
    const trials=countTrial(s.teams[f.team]);
    return `${club(s,f.team)} · ${nominal(trials,"trial","trials","prueba","pruebas")}`;
  }).join("  /  ");
}
const sharedOptions=q=>q.shared.map(e=>h(e.name)).join(", ")||tr("None","Ninguna");
export function together(s,t,print=false){
  const q=scrim(s,t);
  if(!q)return "";
  const tallyLine=q.issue?"":`<div class="sumline">${counts(s,q)} ${icon("arrow",17)}
    <strong>${tally(q)} ${tr("together","en conjunto")}</strong></div>`;
  return `<section class="twoside${q.extra?" tight":""}">
    <div><h${print?3:2}>${blocks()}</h${print?3:2}>
      <p>${phrase(q)}${!q.issue&&!print?" "+tr("Each pick can serve either side once.","Cada opción solo puede usarse una vez entre los dos equipos."):""}</p>
      ${print?`<p>${details(s,q)}</p>`:""}</div>
    ${tallyLine}
    ${print?(q.fix?.length?`<p>${tr("To finish this rehearsal, add","Para completar el ensayo, añade")} ${q.fix.map(e=>lesson(s,e)).join(" / ")}.</p>`:""):
      b("joint",tr("Compare both sides","Comparar equipos")+icon("right",16),"outline")}
  </section>`;
}

function witness(s,q){
  if(!q.gap)return "";
  const size=q.cut.length,supply=q.supply.length;
  return `<div class="shared-cut">
    <h3>${tr(`${slots(size)}, only ${supply} distinct picks`,`${slots(size)} y solo ${supply} opciones distintas`)}</h3>
    ${q.sides.map((f,k)=>{
      const rows=q.cut.filter(c=>c.team===k);
      if(!rows.length)return "";
      const list=[0,1,2,3,4].map(r=>{
        const games=rows.filter(c=>c.slot%5===r).map(c=>f.start+Math.floor(c.slot/5)).sort();
        return games.length?role(r)+" ("+tr("G","P")+games.join(", ")+")":"";
      }).filter(Boolean);
      return `<p><b>${club(s,f.team)}</b> · ${list.join(" · ")}</p>`;
    }).join("")}
    <p>${tr("Available across those slots","Disponibles entre esos puestos")} · <b>${q.supply.map(o=>h(o.name)).join(", ")||"—"}</b></p>
    </div>`;
}
function joined(s,q){
  const [left,right]=q.sides;
  const n=q.seats.length/2;
  function seat(idx){
    const c=q.seats[idx],o=c.pick;
    if(!o)return `<td class="missing">${icon("warn",16)} ${tr("Open","Falta")}</td>`;
    const flag=indicators(o.status===LOCK,o.trial&(1<<(idx%5)));
    return `<td><span>${patch(o.name)}${h(o.name)}${flag}</span></td>`;
  }
  return `<div class="joint-games">${Array.from({length:left.games},(_,i)=>`<table>
     <thead><tr><th scope="col">${gc(i+left.start)}</th><th scope="col">${club(s,left.team)}</th><th scope="col">${club(s,right.team)}</th></tr></thead>
     <tbody>${Array.from({length:5},(_,r)=>{
       const z=i*5+r;
       return `<tr><th scope="row"><span>${roleMark(r)} ${role(r)}</span></th>${seat(z)}${seat(n+z)}</tr>`;
     }).join("")}</tbody>
   </table>`).join("")}</div>${legend()}`;
}
export function jointRecord(s,t){
  const q=scrim(s,t);
  if(!q||q.issue)return "";
  const drills=q.sides.flatMap(f=>s.teams[f.team].trial.flatMap((row,r)=>row.map(name=>lesson(s,{name,r,team:f.team}))));
  return `<section class="joint-record">
    <div class="responses-head"><h2>${tr("Lineups for the shared scrim","Alineaciones del ensayo conjunto")}</h2><span>${tally(q)}</span></div>
    <p>${tr("Both sides share the same picks here. These assignments can differ from the solo lineup and its backup routes.","Aquí ambos equipos comparten las opciones. Esta distribución puede diferir de la alineación individual y sus relevos.")}</p>
    ${drills.length?`<p><b>${tr("Tested drills","Prácticas simuladas")}</b> · ${drills.join(" / ")}</p>`:""}
    ${joined(s,q)}
    ${q.gap?witness(s,q):""}</section>`;
}
export function jointPanel(s,t){
  const q=scrim(s,t);
  if(q.issue)return `<p>${phrase(q)}</p><p>${q.sides.flatMap((f,i)=>q.plans[i].missing?[club(s,f.team)+" · "+q.plans[i].missing]:[]).join(" / ")} ${tr("unplaced","sin puesto")}.</p>
    ${q.fix?.length?`<div class="joint-action"><div><b>${tr("Minimum to fill both lineups","Mínimo para ambas alineaciones")}</b>
      ${q.fix.map(e=>lesson(s,e)).join("")}</div>
      ${b("joint-practice",tr(`Test ${drills(q.fix.length)}`,`Probar ${drills(q.fix.length)}`),"primary")}</div>`:""}
    <div class="field-row">${b("view:coverage",tr("Check coverage","Ver cobertura"),"outline")}
    ${b("view:draft",tr("Review draft","Revisar selección"),"primary")}</div>`;
  const plan=q.fix?.length?`<div class="joint-action"><div><b>${tr("Fewest new drills for both sides","Mínimo de prácticas entre ambos")}</b>
    ${q.fix.map(e=>lesson(s,e)).join("")}</div>
    ${b("joint-practice",tr(`Test ${drills(q.fix.length)}`,`Probar ${drills(q.fix.length)}`)+icon("test"),"primary")}</div>`:
    q.gap?`<p>${tr("Even all listed drills leave a gap. Add another option to a role in the group above.","Quedan huecos incluso con todas las prácticas. Añade una opción a un puesto del grupo anterior.")}</p>`:"";
  return `<div class="joint-card">
    <div class="sumline">${counts(s,q)} ${icon("arrow",17)} <strong>${tally(q)} ${tr("together","en conjunto")}</strong></div>
    <h3>${phrase(q)}</h3>
    <p>${details(s,q)}</p>${s.lost.length?`<p>${tr("Missing","Bajas")} · ${h(s.lost.join(", "))}</p>`:""}
    </div>
    <p>${tr("First we plan each side separately. Then both use a single pool. Only listed roles and active trials count. Use this to plan a scrim with a practice partner.",
      "Primero se calcula cada equipo por separado. Después se usa una sola reserva para ambos. Solo cuentan los puestos registrados y las pruebas activas. Este ensayo sirve para preparar al compañero de práctica.")}</p>
    ${witness(s,q)}${plan}
    <p><b>${tr("Available to both","Disponibles para ambos")}</b> · ${sharedOptions(q)}</p>
    ${joined(s,q)}
    <p>${tr("One possible joint arrangement. Current locks stay on their team. When slots run out, the selected team gets priority. No future bans assumed.",
      "Una distribución conjunta posible. Cada elección fija se queda en su equipo. Si faltan opciones se prioriza el equipo seleccionado. No se asumen vetos futuros.")}</p>
    <div class="field-row">${b("side",icon("swap")+tr("Change focus","Cambiar equipo"),"outline")}
      ${b("view:sheet",tr("Open run sheet","Abrir guía")+icon("right"),"primary")}</div>`;
}
