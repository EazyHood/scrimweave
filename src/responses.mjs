import { pivots } from "./pivots.mjs";
import { tr, esc as h, icon, roleName as role, patch, nominal, button as b, rc, caption } from "./marks.mjs";

const tag=(f,c)=>tr("G","P")+(f.start+Math.floor(c/5))+" · "+role(c%5);
const changes=n=>nominal(n,"change","changes","cambio","cambios");

function routeMarkup(f,{absent,route}){
  const name=i=>h(f.names[i].name);
  const without=tr("Without ","Sin ")+name(absent);
  const label=route?changes(route.length):tr("No cover","Sin relevo");
  return `<header><h3>${without}</h3><strong>${label}</strong></header>`+
    (route?`<ol>${route.map(({slot,from,to},j)=>
      `<li style="--step:${Math.min(5,j)};--yarn:${rc[slot%5]}">
        <span class="response-seat">${tag(f,slot)}</span>
        <span class="response-path"><span>${name(from)}</span>${icon("right",16)}
        ${patch(f.names[to].name)}<b>${name(to)}</b></span>
      </li>`).join("")}</ol><p>${tr("Keep every other pick in place.","Conserva el resto de la alineación.")}</p>`
    :`<p>${tr("No reassignment can fill every slot. Add a practice option or widen the pools before this scrim.",
      "Ningún cambio cubre todos los puestos. Añade una práctica o amplía los repertorios antes del ensayo.")}</p>`);
}

export function responses(a,print=false){
  const f=a.input,rows=pivots(f,a.base);
  if(!rows.length)return "";
  const longest=rows.reduce((x,y)=>(y.route?.length??0)>(x.route?.length??0)?y:x);
  const covered=rows.filter(x=>x.route).length;
  const heading=tr("If a pick disappears","Si se pierde una opción");
  const score=tr(`${covered} of ${rows.length} have cover`,`${covered} de ${rows.length} con relevo`);
  const advice=tr("Try one loss at a time. Only unlocked picks in the lineup above need a backup. Each route changes as few slots as possible.",
    "Ensaya una baja a la vez. Solo se muestran las opciones sin fijar de la alineación anterior. Cada ruta cambia el mínimo de puestos.");
  const title=`<div class="responses-head"><h2>${heading}</h2><span>${score}</span></div>`;
  if(print){
    const name=i=>h(f.names[i].name);
    return `<section class="route-list">${title}<p>${advice}</p>
      <table><thead><tr><th scope="col">${tr("Missing","Baja")}</th><th scope="col">${tr("Reassign only these slots","Cambia solo estos puestos")}</th></tr></thead><tbody>
      ${rows.map(({absent,route})=>`<tr><th scope="row">${name(absent)}</th><td>${route?
          route.map(m=>`<span>${tag(f,m.slot)} → <b>${name(m.to)}</b></span>`).join(' <i> / </i> ')
          :`<b class="hot">${tr("No cover","Sin relevo")}</b>`}</td></tr>`).join("")}
      </tbody></table></section>`;
  }
  return `<section class="responses">${title}<p>${advice}</p>
    <div class="rally">
      <div class="response-keys" role="group" aria-label="${tr("Test an absence","Ensayar una baja")}">
      ${rows.map(({absent,route})=>{
        const name=f.names[absent].name;
        const count=route?.length;
        const label=count?changes(count):tr("No cover","Sin relevo");
        return b("pivot:"+absent,patch(name)+caption(name)+` <small>${count??icon("warn",17)}</small>`,
          "absence"+(route?"":" uncovered"),
          `title="${h(name)} · ${label}" aria-pressed="${absent===longest.absent}" aria-controls="route-map" aria-label="${tr("Without","Sin")} ${h(name)} ${label}"`);
      }).join("")}</div>
      <div id="route-map" aria-live="polite" aria-atomic="true">${routeMarkup(f,longest)}</div>
    </div>
    <div class="response-foot"><span>${tr("Number = slots to change.","Número = puestos que cambian.")} ${icon("warn",15)} ${tr("No cover","Sin relevo")}</span>
      ${b("view:sheet",tr("Print all routes","Imprimir todas las rutas")+icon("right",15),"text")}</div>
  </section>`;
}
export function routeDetail(a,i){
  const row=pivots(a.input,a.base).find(item=>item.absent===i);
  if(!row)throw new Error("Unknown pick in response table");
  return routeMarkup(a.input,row);
}
