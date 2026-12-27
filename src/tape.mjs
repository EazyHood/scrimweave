import {current, over, LIMIT} from "./series.mjs";
import {banLog, previewOpening} from "./openings.mjs";
import {tr,gc,icon,patch,rate,roleName,button as b,esc as h,nominal} from "./marks.mjs";

const archives=(s,t)=>tr(`${h(s.teams[1-t].name)}’s bans`,`Vetos de ${h(s.teams[1-t].name)}`);
const count=n=>nominal(n,"logged game","logged games","partida anotada","partidas anotadas");
export function openingTitle(book,index){
  const base=tr(`Game ${index+1} bans`,`Vetos P${index+1}`);
  const taken=new Set(book.sheets.map(s=>s.name.toLowerCase()));
  let n=2,name=base;
  while(taken.has(name.toLowerCase()))name=base+" · "+n++;
  return name;
}
const missingText=n=>tr(`${nominal(n,"blank ban","blank bans","","")} left out of the tally.`,
  n===1?"Se omite un veto en blanco.":`Se omiten ${n} vetos en blanco.`);
function tally(log){
  const top=log.repeated[0];
  if(!top)return tr("No repeated ban recorded yet.","Aún no hay vetos repetidos registrados.");
  const early=top.seen.filter(e=>e.opening).length;
  return tr(`${h(top.name)} was banned in ${top.seen.length} of ${log.rows.length} games (${early} in the opening phase).`,
    `Vetaron a ${h(top.name)} en ${top.seen.length} de ${log.rows.length} partidas (${early} en la primera fase).`);
}
export function tape(s,t,print=false){
  const log=banLog(s,t);
  if(!log.rows.length)return "";
  const live=!over(s)&&!current(s).moves.length;
  if(print)return `<p class="log-proof"><b>${archives(s,t)}</b> · ${tally(log)} ${log.skipped?missingText(log.skipped):""}</p>`;
  return `<section class="tape">
    <div><h2>${archives(s,t)}</h2><p>${tally(log)} ${log.skipped?missingText(log.skipped):""}</p></div>
    ${b("openings",icon("compare",18)+ (live?tr("Test past openings","Probar aperturas anteriores"):tr("Review bans","Repasar vetos")),"outline")}
  </section>`;
}
function strip(row){
  const band=cells=>cells.map(n=>n?`<span>${patch(n)}${h(n)}</span>`:`<span>${tr("Blank","En blanco")}</span>`).join("");
  return `<div class="bands"><div><h4>${tr("First three","Primeros tres")}</h4>${band(row.early)}</div>
    <div><h4>${tr("Last two","Últimos dos")}</h4>${band(row.late)}</div></div>`;
}
function outcome(result){
  if(result.reason==="unknown")return tr("An opening ban is blank. No replay.","Falta al menos un veto inicial. No se simula.");
  if(result.reason==="spent")return tr(`Already unavailable · ${h(result.missing.join(", "))}`,`Ya no disponible · ${h(result.missing.join(", "))}`);
  if(result.reason)return "";
  const p=result.plan;
  if(p.complete)return tr("All slots still covered.","Se cubren todos los puestos.");
  const empty=p.slots.slice(0,5).map((i,r)=>i<0?roleName(r):null).filter(Boolean);
  let note=empty.length?tr(`Open now · ${empty.join(", ")}. `,`Sin cubrir ahora · ${empty.join(", ")}. `):
    tr("A later game falls short. ","Faltan opciones en otra partida. ");
  if(!result.drills)return note+tr("Even all listed drills leave a gap.","Quedan huecos incluso con todas las prácticas.");
  return note+tr("Try ","Prueba ")+result.drills.map(e=>`${h(e.name)} → ${roleName(e.r)}`).join(", ")+".";
}
export function historyPanel(book,t,a){
  const s=book.sheets[book.active],log=banLog(s,t),live=!over(s)&&!current(s).moves.length;
  const name=h(s.teams[t].name),capacity=book.sheets.length<LIMIT;
  const when=j=>gc(j+1);
  const gapWord=tr("No repeat bans recorded.","Sin vetos repetidos registrados.");
  const repeated=log.repeated.map(x=>
    `<li><b>${patch(x.name)}${h(x.name)}</b>${x.seen.map(item=>`<span class="${item.opening?"early":"late"}" style="grid-column:${item.j+2}">${when(item.j)} · ${item.opening?tr("Early","Inicial"):tr("Late","Final")} · ${tr("Turn","Turno")} ${item.turn}</span>`).join("")}</li>`);
  const games=log.rows.map(row=>{
    const result=previewOpening(s,t,row),p=result.plan;
    return `<section class="tape-card${p?(p.complete?" passes":" strained"):""}">
      <header><h3>${when(row.j)}</h3>${p?`<strong>${rate(a.base)} ${icon("arrow",16)} ${rate(p)}</strong>`:""}</header>
      ${strip(row)}
      ${live?`<div class="op-result"><p>${outcome(result)}</p>${p&&capacity?
        b("replay:"+row.j,icon("copy",15)+tr(`Copy ${when(row.j)} opening`,`Copiar apertura de la partida ${row.j+1}`),"outline"):""}</div>`:""}
    </section>`;
  }).join("");
  return `<div class="reel">
    <p><b>${archives(s,t)}</b> · ${count(log.rows.length)}. ${log.skipped?missingText(log.skipped):""}
      ${tr("Only this scenario’s log is counted. Missing bans stay unknown.","Solo se cuenta el historial de este escenario. Los vetos en blanco se consideran desconocidos.")}</p>
    ${live?`<p class="live-test">${tr(`What if the first three bans return in ${when(s.log.length-1)}? The scores show ${name}’s coverage now and with those bans for one game. A copy fills six turns and leaves ${name}’s own three bans blank. Other choices stay open.`,
      `¿Y si se repiten los tres primeros vetos en la partida ${s.log.length}? Compara la cobertura de ${name} antes y después de esos vetos por una partida. La copia anota seis turnos con los tres vetos de ${name} en blanco. Las demás decisiones quedan abiertas.`)}</p>`:
      `<p>${tr("Replay is available before the first turn of an open game.","Puedes ensayar aperturas antes del primer turno de una partida pendiente.")}</p>`}
    ${live&&!capacity?`<p class="hot">${tr("All eight scenarios are in use. Save a workbook before making room for a copy.","Los ocho escenarios están ocupados. Guarda el libro antes de hacer espacio para una copia.")}</p>`:""}
    <div class="tape-cards">${games}</div>
    <h3>${tr("Repeat bans by phase","Vetos repetidos por fase")}</h3>
    ${repeated.length?`<ul class="sightings" style="--logs:${log.rows.length}">${repeated.join("")}</ul>`:`<p>${gapWord}</p>`}
    <p>${tr("Past drafts are rehearsal material. Scores count fillable slots and assume no further interference.","Estos registros sirven para ensayar. Las cifras cuentan puestos cubiertos sin más interferencias.")}</p>
  </div>`;
}
