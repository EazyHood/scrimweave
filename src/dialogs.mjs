import {current, used, wins, LIMIT} from "./series.mjs";
import {examine, frame} from "./analysis.mjs";
import {tr, esc as h, gc, icon, patch, caption, button as b, opt} from "./marks.mjs";
import {summary,gameRecord,orderRows,gameTag} from "./views.mjs";
import {method} from "./brief.mjs";

export const input=(name,id,v="",attrs="")=>`<label>${name}<input value="${h(v)}" id="${id}" maxlength="36" ${attrs}></label>`;
export function files(remember,problem=null){
  return `<div class="menu-grid">
    ${b("save",icon("download")+tr("Save workbook","Guardar libro"),"primary")}
    ${b("open",icon("upload")+tr("Open file","Abrir archivo"),"outline")}
    ${b("new",icon("plus")+tr("New series","Nueva serie"),"outline")}
    ${b("sheets",icon("divide")+tr("Manage scenarios","Gestionar escenarios"),"outline")}
    ${b("view:sheet",icon("sheet")+tr("Run sheet","Guía de práctica"),"outline")}
    ${b("load-example",icon("undoAll")+tr("Load example","Abrir ejemplo"),"outline")}
  </div>
  <p>${tr("The file includes every scenario, team pool, tested drill and note. Keep it private. You can undo a replacement in this session.","El archivo incluye escenarios, repertorios, prácticas y notas. Mantenlo privado. Puedes deshacer una sustitución en esta sesión.")}</p>
  <div class="local-option"><p>${problem?h(explain(problem)):remember?tr("Edits are saved in this browser. Turning this off clears the browser copy.","Se guarda en este navegador. Al desactivarlo se borra la copia local."):tr("Session only. An optional browser copy is readable by anyone using this profile and other pages on the same origin. For private plans, save a file instead.","Solo sesión. La copia opcional es legible por quien use este perfil y por otras páginas del mismo origen. Para planes privados, guarda un archivo.")}</p>
    ${problem&&["conflict","readFailed"].includes(problem.code)?"":
      problem?`<div class="field-row">${b("retry-copy",tr("Retry local save","Reintentar guardado"),"outline")}
        ${remember&&problem.code==="writeFailed"?b("remember",icon("close")+tr("Disable local copy","Desactivar copia local"),"outline"):""}</div>`:
      b("remember",icon(remember?"close":"held")+ (remember?tr("Disable local copy","Desactivar copia local"):tr("Remember on this device","Recordar en este equipo")),"outline")}</div>
  <div class="field-row">${b("about",tr("Method & credits","Método y créditos"),"text")}${b("help",tr("Quick guide","Guía rápida"),"text")}</div>`;
}
export function help(){
  const steps=[
    tr("Choose a team in the score line. Coverage checks its ready pool for every remaining game.","Cambia de equipo en el marcador. Cobertura comprueba su repertorio para las partidas restantes."),
    tr("In the example, try Cedar in Top. The vacancy moves to Mid. Reset trials and try Drift in Jungle. All ten roles now fit.","En el ejemplo prueba Cedar en Superior. El hueco pasa a Medio. Quita las pruebas y ensaya Drift en Jungla. Ya encajan los diez puestos."),
    tr("Before the first turn, test past openings below the lineup. A copy replays the opponent’s first three bans for one game and keeps your original scenario intact.","Antes del primer turno, prueba aperturas anteriores bajo la alineación. Se crea una copia con los tres primeros vetos del rival para una partida y se conserva el escenario original."),
    tr("Prepare for one loss. Test the suggested drills, then remove any one available name. The new lineup can use a different assignment.","Prepara una baja. Prueba las prácticas sugeridas y retira un nombre disponible. La nueva alineación puede cambiar de puestos."),
    tr("For real planning start a new series. In Pools type names separated by commas or paste a role table for each team. A training candidate is an option its role could learn.","Para planificar, inicia una serie. En Repertorios, separa nombres con comas o pega una tabla por equipo. Propón opciones que cada puesto podría aprender."),
    tr("Log both teams’ picks and bans in Draft room. Review the suggested side and first team separately before each game starts. Use a completed turn to rewind or branch.","Anota las selecciones y vetos de ambos en Selección. Antes de cada partida, comprueba por separado el lado y quién empieza. Vuelve a un turno anterior o crea otra variante."),
    tr("Save a file to keep the full workbook. Print a run sheet for the next practice. Trials are assumptions until a coach changes the ready pools.","Guarda un archivo con el libro completo e imprime la guía para el próximo entrenamiento. Las pruebas son supuestos hasta que el entrenador modifique el repertorio.")
  ];
  return `<ol class="guide">${steps.map(x=>`<li>${x}</li>`).join("")}</ol>
    <p>${tr("Ctrl or ⌘ + Z undoes changes. Add Shift to redo. Esc closes this window.","Ctrl o ⌘ + Z deshace cambios. Añade Mayús para rehacer. Esc cierra esta ventana.")}</p>
    <div class="field-row">${b("view:coverage",tr("Open coverage","Ver cobertura"),"primary")}${b("method",tr("How it works","Cómo funciona"),"outline")}</div>`;
}
export function sheets(book,t){
  const s=book.sheets[book.active];
  return `<p>${tr("Each scenario keeps a separate draft, training list and notes. Numbers refer to the selected side in each copy.","Cada escenario tiene su propia selección, lista de prácticas y notas. Las cifras se refieren al mismo lado del libro en cada copia.")}</p>
    <div class="sheet-switch">${book.sheets.map((v,i)=>{
      const q=examine(frame(v,t),{budget:0});
      const w=wins(v),winner=w.findIndex(k=>k>v.best/2);
      const state=winner<0?summary(q):tr(`${v.teams[winner].name} wins`,`Gana ${v.teams[winner].name}`);
      const partial=v.log.some(g=>g.winner===2)?tr(" · Partial score"," · Marcador parcial"):"";
      return b("switch:"+i,`<span>${icon(i===book.active?"check":"divide")}${caption(v.name)}</span><small>${h(v.teams[t].name)} ${w[t]}–${w[1-t]}${partial} · ${gc(v.log.length)} · ${h(state)}</small>`,
        "sheet-choice"+(i===book.active?" active":""),`aria-pressed="${i===book.active}"`);
    }).join("")}</div>
    ${input(tr("Scenario name","Nombre del escenario"),"sheet-name",s.name)}
    <div class="field-row">${b("rename",tr("Rename","Cambiar nombre"),"outline")}
      ${b("copy-sheet",icon("divide")+tr("Duplicate current","Duplicar actual"),"primary",book.sheets.length>=LIMIT?"disabled":"")}
      ${book.sheets.length>1?b("remove-sheet",icon("bin")+tr("Remove","Quitar"),"text hot"):""}
    </div>${book.sheets.length>=LIMIT?`<p>${tr("Eight scenarios per workbook. Save a backup before removing one.","Ocho escenarios por libro. Guarda una copia antes de quitar uno.")}</p>`:""}`;
}
export function branchName(book){
  let i=2,name;
  do{name=tr(`Plan ${i}`,`Plan ${i}`);i++;}while(book.sheets.some(s=>s.name.toLowerCase()===name.toLowerCase()));
  return name;
}
export function newSeries(s){
  return `<div class="field-row">${input(tr("Team 1","Equipo 1"),"home",tr("Home","Local"))}
    ${input(tr("Team 2","Equipo 2"),"away",tr("Away","Visitante"))}</div>
    <div class="field-row">${input(tr("Scenario","Escenario"),"new-name",tr("Session 1","Sesión 1"))}
    <label>${tr("Series","Serie")}<select id="best">${[1,3,5].map(n=>opt(n,tr(`Best of ${n}`,`Al mejor de ${n}`),n===5)).join("")}</select></label></div>
    <p>${tr("Starts a fresh workbook. Save your current file first if needed. Undo restores it until you leave this page.","Abre un libro en blanco. Guarda antes el actual si lo necesitas. Puedes recuperarlo con Deshacer mientras sigas aquí.")}</p>
    <div class="field-row">${b("save",icon("download")+tr("Save current","Guardar actual"),"outline")}
      ${b("start",tr("Start with pools","Crear repertorios")+icon("arrow"),"primary")}</div>`;
}
export function rewindPanel(book,j,i){
  const s=book.sheets[book.active];
  const what=i===20?tr("result","resultado"):tr(`turn ${i+1}`,`turno ${i+1}`);
  return `<p>${tr(`Reopen ${gc(j+1)} before the ${what}. This also removes later turns and results in the edited scenario.`,`Reabrir la partida ${j+1} antes del ${what}. Se retirarán los turnos y resultados posteriores del escenario editado.`)}</p>
    ${book.sheets.length<LIMIT?`${input(tr("Keep this version and name a copy","Guardar esta versión y nombrar la copia"),"copy",branchName(book))}
    ${b(`back-copy:${j}:${i}`,icon("divide")+tr("Branch at this turn","Crear variante aquí"),"primary wide")}`:""}
    ${b(`back-here:${j}:${i}`,icon("undo")+tr("Rewind this scenario","Retroceder en este escenario"),"outline wide")}`;
}
export function gamePanel(s,j,t){
  return gameRecord(s,j,t)+orderRows(s,j,t,false)+`<div class="field-row">
    ${s.log[j].winner!==null?b("rewind:"+j+":20",tr("Change result","Cambiar resultado"),"outline"):""}
    ${b("view:draft",tr("Current draft","Selección actual")+icon("arrow"),"primary")}</div>`;
}
export function tablePanel(){
  const sample=tr("Top\tKiln, Kite\tCedar\nJungle\tKite, Moss\tDrift\nMid\tCedar, Frost\tTern\nBot\tCoral, Tern\nSupport\tPearl, Lumen",
   "Superior\tKiln, Kite\tCedar\nJungla\tKite, Moss\tDrift\nMedio\tCedar, Frost\tTern\nInferior\tCoral, Tern\nApoyo\tPearl, Lumen");
  return `<p>${tr("Paste five spreadsheet rows. Use tabs between role, ready picks and optional practice candidates. Commas separate names in a cell.","Pega cinco filas de una hoja de cálculo. Usa tabuladores entre puesto, opciones preparadas y prácticas opcionales. Separa los nombres de una celda con comas.")}</p>
    <label>${tr("Role / Ready / Practice","Puesto / Preparadas / Prácticas")}<textarea id="table-paste" spellcheck="false" rows="7" placeholder="${h(sample)}" autofocus></textarea></label>
    <p>${tr("This fills the editor. Review it before saving.","Se rellenará el editor. Revisa los valores antes de guardar.")}</p>
    ${b("fill-table",tr("Fill editor","Rellenar editor"),"primary")}`;
}
export function recapPanel(s){
  const g=current(s);
  const name=i=>h(s.teams[i].name);
  const example=["Crag, Ash, Parcel, Floe, Twig","Gull, Birch, Olive, Haze, Flute"];
  return `<p class="recap-sides">${tr("Blue","Azul")} · <b>${name(g.blue)}</b>　${tr("Drafts first","Elige primero")} · <b>${name(g.first)}</b></p>
    <p>${tr("Paste each team’s five picks in selection order. Use commas or spreadsheet tabs. If you know the bans, list five in order with a dash for any missing turn. Leave the row empty for unknown bans.",
      "Pega las cinco selecciones de cada equipo en el orden en que se hicieron. Separa con comas o tabulaciones. Si sabes los vetos, pon cinco en orden y usa un guion para cada turno que falte. Deja la fila vacía si los desconoces.")}</p>
    <div class="recap-form">${s.teams.map((m,i)=>`<div><h3>${name(i)}</h3>
      <label>${tr("Picks","Selecciones")} · ${name(i)}<textarea maxlength="1000" spellcheck="false" id="picks-${i}" rows="2" ${!i?"autofocus":""} placeholder="${example[i]}"></textarea></label>
      <label>${tr("Bans","Vetos")} · ${name(i)}<textarea maxlength="1000" spellcheck="false" id="bans-${i}" rows="2" placeholder="${tr("Optional","Opcional")}"></textarea></label>
    </div>`).join("")}</div>
    <div class="recap-foot"><label>${tr("Winner","Ganador")}<select id="recap-winner">${opt(2,tr("Unrecorded","Sin anotar"),true)}
      ${s.teams.map((m,i)=>opt(i,m.name,false)).join("")}</select></label>
      ${b("commit-recap",tr("Log game ","Anotar partida ")+s.log.length+icon("check",18),"primary")}</div>
    <p>${tr("The game is saved as a single edit. Undo removes all twenty turns together.","La partida se anota como un cambio. Deshacer retira los veinte turnos a la vez.")}</p>`;
}
export function spent(s){
  const all=[...used(s).values()].filter(m=>!m.ban);
  return `<p>${tr("Retired for both teams. Ordinary bans reset next game.","Retiradas para ambos equipos. Los vetos normales se liberan en la siguiente partida.")}</p>
    <div class="pool-status">${all.map(o=>`<div>${patch(o.item)}${caption(o.item)}<span>${gameTag(o.j)} · ${h(s.teams[o.team].name)}</span></div>`).join("")||"—"}</div>`;
}
export function about(){
  return `<div class="prose"><h3>Scrimweave 1.0 · EazyHood</h3>
    <p>${tr("An independent coaching worksheet for tabletop preparation. All example names, lineups, scrim results and observations are fictional. Use authorized names or your own aliases. No connection to a game client, analytics service or player account.","Herramienta independiente para entrenadores. Los nombres del ejemplo, las alineaciones, los resultados y las observaciones son ficticios. Usa nombres autorizados o códigos propios. No se conecta a un cliente de juego, servicio de análisis ni cuenta de jugador.")}</p>
    <p>${tr("Code and original artwork under MIT. Created with OpenAI Codex. Kotlin compiled with IntelliJ IDEA tools. Archivo and Saira Condensed by their respective authors under SIL OFL 1.1.","Código y arte propio bajo MIT. Creado con OpenAI Codex. Kotlin compilado con herramientas de IntelliJ IDEA. Archivo y Saira Condensed de sus respectivos autores bajo SIL OFL 1.1.")}</p>
    ${b("licenses",tr("Included licenses","Licencias incluidas"),"text")}</div>${method()}`;
}
export function explain(e){
  const msg={
    format:tr("Use an intact Scrimweave workbook.","Abre un libro de Scrimweave válido."),
    badName:tr("Start with a letter or number. Up to 32 characters. Spaces, dots, hyphens, underscores, apostrophes and & between words are allowed.","Empieza con letra o número. Máximo 32 caracteres. Se permiten espacios, puntos, guiones, guiones bajos, apóstrofos y & entre palabras."),
    label:tr("Use 1–36 visible characters for a name.","Usa entre 1 y 36 caracteres visibles para el nombre."),
    limit:tr("Use up to 300 different names per scenario and a file under 8 MB.","Usa hasta 300 nombres distintos por escenario y archivos de menos de 8 MB."),
    duplicate:tr("This name is already in the list or the draft.","El nombre se repite en la lista o la selección."),
    trial:tr("Choose an eligible drill from practice candidates.","Elige una de las prácticas disponibles."),
    double:tr("A role cannot list the same name as ready and practice.","Un puesto no puede repetir la misma opción en preparadas y prácticas."),
    rows:tr("Include all five roles, one per row.","Incluye los cinco puestos, uno por fila."),
    columns:tr("Use two or three tab-separated columns.","Usa dos o tres columnas separadas por tabuladores."),
    roles:tr("Include Top, Jungle, Mid, Bot and Support exactly once.","Incluye Superior, Jungla, Medio, Inferior y Apoyo una sola vez."),
    noAction:tr("This game is already drafted.","La selección de esta partida ya está completa."),
    begun:tr("Use an empty game for quick entry.","El registro rápido requiere una partida sin turnos."),
    fivePicks:tr("Enter five picks in selection order for","Anota cinco selecciones en orden para"),
    fiveBans:tr("Enter five bans with a dash for gaps or leave the entire row blank for","Anota cinco vetos con guiones para los huecos o deja vacía la fila para"),
    pass:tr("Only bans can be passed.","Solo puedes omitir un veto."),
    taken:tr("This name was already used.","Esta opción ya se utilizó."),
    lost:tr("Release this test loss before drafting it.","Quita la baja simulada antes de elegirla."),
    missing:tr("Choose a name still available for rehearsal.","Elige una opción aún disponible para ensayar."),
    copyName:tr("Give the scenario a unique name.","Dale un nombre único al escenario."),
    full:tr("The workbook already has eight scenarios.","El libro ya contiene ocho escenarios."),
    ended:tr("The series record has an invalid result or extra game.","Hay un resultado incorrecto o una partida de más."),
    teams:tr("Give the teams different names.","Usa nombres de equipo distintos."),
    note:tr("Notes can contain up to 900 characters.","Las notas admiten 900 caracteres."),
    busy:tr("Another tab has the browser copy. Local save paused. Save this file or close the other tab and retry.","Otra pestaña está usando la copia local. Guardado en pausa. Guarda un archivo o cierra la otra pestaña y reintenta."),
    conflict:tr("The browser copy changed or was cleared. Saving paused. Save this file, then reload to see the latest copy.","La copia local cambió o se eliminó. Guardado en pausa. Guarda este archivo y recarga para ver la copia más reciente."),
    writeFailed:tr("Couldn’t update the local copy. Save a file before leaving.","No se pudo actualizar la copia local. Guarda el archivo antes de salir."),
    readFailed:tr("Local copy unavailable. No saved file was replaced.","Copia local no disponible. No se sobrescribió ningún archivo."),
    blocked:tr("This browser blocked the operation. Save your work as a file.","El navegador bloqueó la operación. Guarda un archivo."),
    unknown:tr("Type a full name and choose it from the list.","Escribe el nombre completo y elígelo de la lista."),
    dirty:tr("Save pools or discard your edits first.","Guarda los repertorios o descarta los cambios.")
  };
  const suffix=e.detail?.item?`${e.detail.item} · ${gc(e.detail.j+1)}`:typeof e.detail==="string"?e.detail:"";
  return (msg[e.code]||msg.format)+(suffix?" "+suffix:"");
}
