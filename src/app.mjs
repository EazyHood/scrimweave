import {
  key, label, current, action, over, catalog,
  five, workbook, blank, lesson, flipTrial, flipLost, fork, rewind, play, finish, editRoster, table,
  pasteTable, splitNames, unpack, issue, recap
} from "./series.mjs";
import {Desk, LOCAL, LocalCopy, storageIssue, unsaved} from "./desk.mjs";
import {frame, examine, simulate} from "./analysis.mjs";
import {tr, es, setLanguage, esc as h, gc, button as b, tool, roleName} from "./marks.mjs";
import {bar,foot,summary,breadth,finished,draft,suggestions,pools} from "./views.mjs";
import {brief,math,method,optionInfo,roleInfo,stress} from "./brief.mjs";
import {routeDetail} from "./responses.mjs";
import {scrim} from "./scrim.mjs";
import {jointPanel} from "./dual.mjs";
import {handoff,receipt} from "./handoff.mjs";
import {copyOpening} from "./openings.mjs";
import {historyPanel, openingTitle} from "./tape.mjs";
import {
  files, sheets, explain, newSeries, rewindPanel, branchName, input, gamePanel, spent, tablePanel, about, help, recapPanel
} from "./dialogs.mjs";

const $=id=>document.getElementById(id);
const region=$("app"), dialog=$("panel"), status=$("status");
const currentUrl=new URL(location.href);
setLanguage(currentUrl.searchParams.get("lang"));
const shelf=new LocalCopy(()=>localStorage,(()=>{try{return navigator.locks;}catch{return null;}})());
const boot=shelf.boot;
let remember=boot.remember;
const storeText=text=>shelf.write(text);
const db=new Desk(boot.book||lesson(),remember?storeText:null);
let lastExport=remember?null:JSON.stringify(db.book);
let saving=false;
let view="coverage",side=0,lastTrigger=null,dirty=false,waitAction="",pendingFile=null;
let analysis=null,activeTimer=null;

function announce(text,error=false){
  clearTimeout(activeTimer);status.textContent=text;status.className=error?"toast error":"toast";
  activeTimer=setTimeout(()=>{status.removeAttribute("class");status.textContent="";},error?7300:3800);
}
function warn(error){
  const m=explain(error);
  if(dialog.open){
    const node=$("panel-error");node.textContent=m;node.hidden=false;
    node.scrollIntoView({block:"nearest",behavior:"instant"});
  }else announce(m,true);
}
function focusByAction(op){
  if(!op)return;
  const next=[...region.querySelectorAll("button[data-do]")].find(node=>node.dataset.do===op&&!node.disabled);
  next?.focus({preventScroll:true});
}
function pop(title,content,wide=false,protectInput=false){
  if(!dialog.open)lastTrigger=document.activeElement?.dataset?.do||null;
  dialog.className=wide?"large":"";
  dialog.innerHTML=`<div class="panel-head"><h2 id="modal-heading">${h(title)}</h2>
    ${tool("close","close",tr("Close","Cerrar"))}</div>
    <div class="panel-content">${content}<p id="panel-error" role="alert" hidden></p>
    ${protectInput?
      `<div id="input-exit" hidden><p role="alert">${tr("Your entries have not been applied yet.","Todavía no se han aplicado tus datos.")}</p>
        <div class="field-row">${b("keep-input",tr("Keep editing","Seguir editando"),"outline")}
          ${b("discard-input",tr("Discard entries","Descartar datos"),"text hot")}</div></div>`:""}</div>`;
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
  const primary=dialog.querySelector("[autofocus]")||dialog.querySelector("button");
  primary?.focus({preventScroll:true});
}
function close(){
  if(dialog.open)dialog.close();
  dialog.innerHTML="";
  if(lastTrigger)focusByAction(lastTrigger);
  lastTrigger=null;
}
function notePending(){
  return dialog.open && $("note") && $("note").value!==db.sheet.note.replace(/\r\n?/g,"\n");
}
function inputPending(){
  if(!dialog.open||!$("input-exit"))return false;
  return ["table-paste","picks-0","picks-1","bans-0","bans-1"].some(id=>$(id)?.value.trim())||
    Boolean($("recap-winner")&&$("recap-winner").value!=="2");
}
function dismiss(){
  if(inputPending()){
    const prompt=$("input-exit");
    prompt.hidden=false;
    prompt.querySelector("button").focus();
    return;
  }
  if(!notePending()){close();return;}
  const prompt=$("note-exit");
  prompt.hidden=false;
  prompt.querySelector("button").focus();
}
function problem(){
  return shelf.blocked||db.warning;
}
function progressLabel(){
  const issue=problem(),node=$("persistence");
  if(!node)return;
  node.hidden=!issue;
  node.textContent=issue?explain(issue):"";
  if($("save-state"))$("save-state").textContent=issue?tr("Browser save paused. Save a file.","Guardado local en pausa. Guarda un archivo."):
    remember?tr("Saved in this browser","Guardado en este navegador"):tr("Session only. Save a file to keep it.","Solo sesión. Guarda un archivo para conservarla.");
  const dot=region.querySelector(".file .dot");
  if(dot)dot.hidden=Boolean(issue);
}
async function enableCopy(booting=false,resuming=false){
  if(saving)return;
  saving=true;
  try{
    await shelf.claim();
    if(!booting||resuming)shelf.sync(db.book);
    remember=true;db.save=storeText;db.warning=null;
    if(resuming){progressLabel();return;}
    close();draw();
    if(!booting)announce(tr("Local copy enabled on this device.","Copia local activada en este equipo."));
  }catch(e){
    if(!remember)shelf.drop();
    db.warning=storageIssue(e);
    if(resuming)progressLabel();
    else if(booting)draw();
    else{progressLabel();warn(problem());}
  }finally{
    saving=false;
    if(resuming&&dialog.open&&dialog.querySelector(".local-option"))act("files");
  }
}
function tabView(v,focus=false){
  close();view=v;draw(null,true);
  if(focus)$("workspace").focus({preventScroll:true});
}
function draw(restore=null,top=false){
  const s=db.sheet;
  document.documentElement.lang=tr("en","es");
  document.title=tr("Scrimweave · Series planning","Scrimweave · Preparar una serie");
  const now=examine(frame(s,side));
  analysis=now;
  const ended=over(s);
  const page=view==="sheet"?brief(s,side,now):view==="pools"?pools(s,side):
    ended?finished(s,side):view==="draft"?draft(s,side,now):breadth(s,side,now);
  region.innerHTML=bar(db,side,view,remember)+
    `<main class="wrap" id="workspace" tabindex="-1">${page}</main>`+foot(remember);
  if(top)window.scrollTo({top:0,behavior:"instant"});
  if(restore)focusByAction(restore);
  progressLabel();
}
function edit(fn,options={}){
  const {to=view,focus=null,notice=null,top=false,resetSide=false,keepQuery=false}=options;
  db.apply(fn);
  dirty=false;
  if(resetSide)side=0;
  close();view=to;
  draw(focus,top);
  if(!db.warning&&notice)announce(notice);
  if(keepQuery){
    if($("query"))$("query").focus({preventScroll:true});
    else region.querySelector(".choice-top button")?.focus({preventScroll:true});
  }
}
const get=id=>$(id).value;
function download(body,name,mime){
  const link=document.createElement("a");
  const ref=URL.createObjectURL(new Blob([body],{type:mime}));
  link.href=ref;link.download=name;
  document.body.append(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(ref),4000);
}
function answerDraft(item){
  edit(s=>play(s,item),{keepQuery:true});
  if(!db.warning){
    const g=current(db.sheet),a=action(g);
    announce(a?tr(`Turn ${a.index+1}. ${db.sheet.teams[a.team].name} ${a.ban?"bans":"picks"}.`,`Turno ${a.index+1}. ${db.sheet.teams[a.team].name} ${a.ban?"veta":"elige"}.`)
      :tr("Draft complete. Record the result.","Selección completa. Anota el resultado."));
  }
}
function confirmChange(title,body,action,verb){
  pop(title,`<p>${body}</p><div class="field-row">${b("close",tr("Cancel","Cancelar"),"outline")}${b(action,verb,"primary")}</div>`);
}
function changeViewAfterEdit(op) {
  waitAction=op;
  pop(tr("Unsaved pool edits","Cambios sin guardar"),`<p>${tr("Save or discard those edits before moving on.","Guarda o descarta los cambios antes de seguir.")}</p>
    <div class="field-row">${b("discard",tr("Discard edits","Descartar cambios"),"outline")}
    ${b("apply-pending",tr("Save and continue","Guardar y continuar"),"primary")}</div>`);
}
function storePools(to="coverage"){
  const rows=k=>Array.from({length:5},(_,r)=>splitNames(get(k+"-"+r)));
  const name=get("team-name"),ready=rows("ready"),learn=rows("learn");
  edit(s=>editRoster(s,side,name,ready,learn),{to,top:true,notice:tr("Team pools saved in this workbook.","Repertorios guardados en el libro.")});
}
function markDirty(){
  dirty=true;
  $("write-alert").innerHTML=tr("Unsaved edits","Cambios pendientes")+" "+b("revert-pools",tr("Revert","Deshacer"),"text hot");
}
function suggest(){
  const node=$("query");if(node)$("suggestions").innerHTML=suggestions(db.sheet,node.value);
}
function act(op){
  const [k,x,y]=op.split(":"),i=Number(x),j=Number(y);
  const s=db.sheet,t=side,a=analysis;
  if(dirty&&!["discard","apply-pending","apply-pools","revert-pools","close","paste","fill-table","keep-input","discard-input","help","method","about","licenses"].includes(k)){
    changeViewAfterEdit(op);return;
  }
  switch(k){
    case "close":dismiss();break;
    case "keep-input":$("input-exit").hidden=true;($("table-paste")||$("picks-0")).focus();break;
    case "discard-input":close();break;
    case "keep-note":$("note-exit").hidden=true;$("note").focus();break;
    case "discard-note":close();break;
    case "discard":
    case "apply-pending":{
      const pending=waitAction;
      if(k==="apply-pending")storePools("pools");
      else {dirty=false;close();draw();}
      waitAction="";
      if(pending)act(pending);
      break;
    }
    case "view":tabView(x,true);break;
    case "lang":
      close();setLanguage(es()?"en":"es");currentUrl.searchParams.set("lang",es()?"es":"en");
      try{history.replaceState(null,"",currentUrl.href);}catch{/* file: origins may not accept URL changes */}
      draw("lang");break;
    case "side":close();side=1-t;draw("side");if(!problem())announce(tr("Analyzing ","Analizando ")+s.teams[side].name);break;
    case "undo":
    case "redo":
      if(db.move(k)){
        close();draw(op);
        if(!db.warning)announce(k==="undo"?tr("Change undone.","Cambio deshecho."):tr("Change restored.","Cambio recuperado."));
      }
      break;
    case "help":pop(tr("Quick guide","Guía rápida"),help());break;
    case "files":pop(tr("Workbook","Libro de trabajo"),files(remember,problem()));break;
    case "about":pop(tr("Method & credits","Método y créditos"),about());break;
    case "licenses":pop(tr("Software licenses","Licencias de software"),`<pre>${h($("licenses").content.textContent)}</pre>`,true);break;
    case "method":pop(tr("Practice assumptions","Supuestos de práctica"),method());break;
    case "openings":
      pop(tr("Opponent ban log","Vetos del rival"),historyPanel(db.book,t,a),true);break;
    case "replay":{
      const name=openingTitle(db.book,i);
      edit((_,z)=>copyOpening(z,t,i,name),{
        to:"coverage",top:true,
        notice:tr(`${name} · ${gc(i+1)} opening copied. Your first three bans are blank.`,
          `${name} · Apertura de la partida ${i+1} copiada. Tus primeros tres vetos están en blanco.`)
      });
      $("workspace").focus({preventScroll:true});
      break;
    }
    case "joint":pop(tr("Two-team rehearsal","Ensayo conjunto"),jointPanel(s,t),true);break;
    case "joint-practice":{
      const actions=scrim(s,t).fix;
      if(!actions?.length)throw issue("trial");
      db.apply(q=>{
        for(const e of actions)flipTrial(q,e.team,e.r,e.name);
        if(scrim(q,t).gap!==0)throw issue("trial");
      });
      draw();
      pop(tr("Two-team rehearsal","Ensayo conjunto"),jointPanel(db.sheet,t),true);
      if(db.warning)warn(db.warning);
      break;
    }
    case "proof":if(a)pop(tr("Why this number?","Cómo se calcula"),math(a),true);break;
    case "entry":pop(tr("Pick details","Detalle de opción"),optionInfo(a,i));break;
    case "role":pop(roleName(i),roleInfo(a,i));break;
    case "pivot":{
      const board=$("route-map");
      board.innerHTML=routeDetail(a,i);
      for(const control of region.querySelectorAll(".absence"))
        control.setAttribute("aria-pressed",String(control.dataset.do===op));
      if(window.innerWidth<=780)board.scrollIntoView({block:"nearest",behavior:"instant"});
      break;
    }
    case "trial":{
      const n=s.teams[t].learn[i][j];
      edit(q=>flipTrial(q,t,i,n),{focus:op});
      if(!db.warning)announce(n+" · "+roleName(i)+" · "+summary(analysis)); break;
    }
    case "solve":{
      edit(q=>simulate(q,t,x),{top:false});
      const focus=x==="one"?"solve:shield":x==="loss"?"restore:all":"stress";
      focusByAction(focus);
      if(!db.warning)announce(summary(analysis)+" · "+tr("Simulation only","Solo simulación"));
      if(window.innerWidth<800)region.querySelector(".field")?.scrollIntoView({block:"start",behavior:"instant"});
      break;
    }
    case "reset-trials":
      edit(q=>{q.teams[t].trial=five();},{notice:tr("Trials reset for this team.","Pruebas del equipo retiradas.")});break;
    case "stress":
      if(a)pop(tr("Stress test","Simular bajas"),stress(a,s));
      else pop(tr("Tested absences","Bajas simuladas"),`<p>${h(s.lost.join(", "))}</p><p>${tr("The series is over. Reopen a turn to change assumptions.","La serie ha terminado. Reabre un turno para cambiar los supuestos.")}</p>`);
      break;
    case "deny":{
      const chosen=x==="select"?Number(get("single-loss")):i;
      const name=a.input.names[chosen].name;
      edit(q=>flipLost(q,name),{focus:"stress",top:true});
      if(!db.warning)announce(name+" · "+summary(analysis));break;
    }
    case "restore":
      edit(q=>{if(x==="all")q.lost=[];else flipLost(q,s.lost[i]);},{focus:"stress"});
      if(!db.warning)announce(summary(analysis));break;
    case "save":
      download(JSON.stringify(db.book),"scrimweave.scrim.json","application/json");
      lastExport=JSON.stringify(db.book);
      close();
      announce(tr("Workbook download requested.","Descarga del libro solicitada."));break;
    case "export-sheet":
      pop(tr("Save this run sheet","Descargar esta guía"),receipt(s,t));break;
    case "create-sheet":{
      const html=handoff(s,t,a,{
        notes:$("include-notes").checked,history:$("include-history").checked,
        styles:$("woven-style").textContent,licenses:$("licenses").content.textContent
      });
      download(html,"scrimweave-run-sheet.html","text/html;charset=UTF-8");close();
      announce(tr("Read-only sheet download requested.","Descarga de guía de solo lectura solicitada."));break;
    }
    case "open":$("open-json").value="";$("open-json").click();break;
    case "load":
      if(!pendingFile)throw issue("format");
      edit(()=>pendingFile,{resetSide:true,to:"coverage",top:true,notice:tr("Workbook restored.","Libro recuperado.")});pendingFile=null;break;
    case "remember":{
      if(remember){
        confirmChange(tr("Clear the local copy?","¿Quitar la copia local?"),tr("The current workbook stays open. Your downloaded files will remain.","El libro actual sigue abierto y tus archivos descargados se conservan."),"forget",tr("Disable local copy","Desactivar copia local"));
        return;
      }
      void enableCopy();break;
    }
    case "retry-copy":void enableCopy();break;
    case "forget":{
      try{shelf.write(null);}catch(e){db.warning=storageIssue(e);progressLabel();throw db.warning;}
      remember=false;db.save=null;db.warning=null;close();draw();
      announce(tr("Only this session is active.","Solo está activa esta sesión."));break;
    }
    case "new":pop(tr("New series","Nueva serie"),newSeries(s));break;
    case "start":{
      const next=workbook(blank(label(get("new-name")),label(get("home")),label(get("away")),+get("best")));
      edit(()=>next,{resetSide:true,to:"pools",top:true});break;
    }
    case "load-example":
      confirmChange(tr("Open the example?","¿Abrir el ejemplo?"),tr("This replaces the workbook. Undo can recover it in this session.","Se sustituirá el libro. Deshacer permite recuperarlo en esta sesión."),"example",tr("Load example","Abrir ejemplo"));break;
    case "example":edit(()=>lesson(),{to:"coverage",top:true,resetSide:true});break;
    case "sheets":pop(tr("Scenarios","Escenarios"),sheets(db.book,t));break;
    case "switch":edit((_,z)=>{z.active=i;},{top:true});break;
    case "rename":{
      const name=label(get("sheet-name"));edit(q=>{q.name=name;});break;
    }
    case "copy-sheet":
      pop(tr("Duplicate scenario","Duplicar escenario"),input(tr("New name","Nuevo nombre"),"copy",branchName(db.book),"autofocus")+b("confirm-copy",tr("Open copy","Abrir copia"),"primary wide"));break;
    case "confirm-copy":{
      const name=label(get("copy"));edit((_,z)=>fork(z,name),{notice:tr("Working in the copy.","Estás en la copia.")});break;
    }
    case "remove-sheet":
      confirmChange(tr("Remove scenario?","¿Quitar escenario?"),h(s.name)+" · "+tr("Undo restores it during this session.","Deshacer lo recupera en esta sesión."),"confirm-remove",tr("Remove","Quitar"));break;
    case "confirm-remove":
      edit((_,z)=>{if(z.sheets.length>1){z.sheets.splice(z.active,1);z.active=Math.max(0,z.active-1);}});break;
    case "notes":
      pop(tr("Staff notes","Notas del cuerpo técnico"),`<label>${tr("Owner, practice date and review","Responsable, fecha y revisión")}<textarea id="note" maxlength="900" rows="7" autofocus>${h(s.note)}</textarea></label>${b("save-notes",tr("Save notes","Guardar notas"),"primary wide")}
        <div id="note-exit" hidden><p role="alert">${tr("This note has unsaved changes.","La nota tiene cambios pendientes.")}</p>
          <div class="field-row">${b("keep-note",tr("Keep editing","Seguir editando"),"outline")}
          ${b("discard-note",tr("Discard note edits","Descartar edición de nota"),"text hot")}</div></div>`);
      $("note").value=s.note;break;
    case "save-notes":{
      const note=get("note");edit(q=>{q.note=note;},{focus:"notes"});break;
    }
    case "print":
      pop(tr("Print this run sheet","Imprimir esta guía"),receipt(s,t,true));break;
    case "print-now":{
      const opts={copy:true,notes:$("include-notes").checked,history:$("include-history").checked};
      const paper=document.createElement("div");
      paper.id="approved-print";paper.className="wrap";
      paper.innerHTML=brief(s,t,a,opts);
      close();
      document.body.append(paper);
      try{window.print();}finally{paper.remove();}
      break;
    }
    case "game":
      if(i===s.log.length-1&&!over(s)){tabView("draft");return;}
      pop(gc(i+1),gamePanel(s,i,t),true);break;
    case "focus-query":$("query")?.focus();break;
    case "rewind":pop(tr("Revisit draft","Revisar selección"),rewindPanel(db.book,i,j));break;
    case "back-copy":
    case "back-here":{
      const name=k==="back-copy"?label(get("copy")):null;
      edit((_,z)=>{
        if(name)fork(z,name);
        rewind(z.sheets[z.active],i,j);
      },{to:"draft",top:true,keepQuery:true});break;
    }
    case "spent":pop(tr("Retired picks","Selecciones retiradas"),spent(s));break;
    case "recap":pop(tr("Quick entry","Registro rápido")+" · "+gc(s.log.length),recapPanel(s),true,true);break;
    case "commit-recap":{
      const rows=[0,1].map(i=>({picks:get("picks-"+i),bans:get("bans-"+i)}));
      const winner=+get("recap-winner");
      edit(q=>recap(q,rows,winner),{to:"draft",top:true,notice:gc(s.log.length)+" · "+tr("Game logged","Partida anotada")});
      break;
    }
    case "new-pick":answerDraft(get("query"));break;
    case "pick":answerDraft(catalog(s)[i]);break;
    case "pass":answerDraft(null);break;
    case "finish":edit(q=>finish(q,i),{to:"draft",top:true,keepQuery:true});break;
    case "paste":pop(tr("Paste a role table","Pegar tabla de puestos"),tablePanel(),false,true);break;
    case "fill-table":{
      const value=pasteTable(get("table-paste"));
      for(const field of ["ready","learn"])value[field].forEach((row,r)=>{$(field+"-"+r).value=row.join(", ");});
      markDirty();close();announce(tr("Review and save your pools.","Revisa y guarda los repertorios."));break;
    }
    case "export-table":download(table(s.teams[t]),"scrimweave-pools.tsv","text/tab-separated-values");break;
    case "apply-pools":storePools();break;
    case "revert-pools":dirty=false;draw();break;
  }
}
function attempt(fn) {
  try { fn(); }catch(e){if(!e?.code)console.error(e);warn(e);}
}
document.addEventListener("click",event=>{
  const button=event.target.closest("button[data-do]");
  if(button&&!button.disabled)attempt(()=>act(button.dataset.do));
});
dialog.addEventListener("input",()=>{const err=$("panel-error");if(err)err.hidden=true;});
dialog.addEventListener("cancel",event=>{event.preventDefault();dismiss();});
region.addEventListener("input",event=>{
  if(event.target.id==="query")attempt(suggest);
  if(event.target.matches("[data-pool]"))markDirty();
});
region.addEventListener("change",event=>{
  const prop=event.target.dataset.setting;
  if(!["first","blue"].includes(prop))return;
  const value=+event.target.value;
  attempt(()=>{
    edit(s=>{const g=current(s);if(!g.moves.length)g[prop]=value;});
    region.querySelector(`[data-setting="${prop}"]`)?.focus({preventScroll:true});
  });
});
document.addEventListener("keydown",event=>{
  if(event.isComposing||dialog.open)return;
  const editTarget=event.target.matches("input,textarea,select,[contenteditable]");
  if(event.target.id==="query"&&event.key==="Enter"){
    event.preventDefault();attempt(()=>{
      const input=get("query"),id=key(input),pool=catalog(db.sheet);
      const exact=pool.find(x=>key(x)===id);
      if(!exact)throw issue("unknown");answerDraft(exact);
    });
  }else if(!editTarget&&(event.ctrlKey||event.metaKey)&&["z","y"].includes(event.key.toLowerCase())){
    event.preventDefault();attempt(()=>act(event.shiftKey||event.key.toLowerCase()==="y"?"redo":"undo"));
  }
});
$("open-json").addEventListener("change",async event=>{
  const f=event.target.files[0];if(!f)return;
  try {
    if(f.size>=8*1024*1024)throw issue("limit");
    const data=unpack(await f.text());
    pendingFile=data;
    const q=data.sheets[data.active];
    confirmChange(tr("Open workbook?","¿Abrir el libro?"),`${h(q.name)} · ${h(q.teams[0].name)} / ${h(q.teams[1].name)}<br>${tr("Replaces this workbook. Undo can restore it during this session.","Sustituye este libro. Deshacer lo restaura durante la sesión.")}`,"load",tr("Open workbook","Abrir libro"));
  }catch(e){pendingFile=null;warn(e);}
});
window.addEventListener("storage",e=>{
  if((e.key!==LOCAL&&e.key!==null)||!remember)return;
  try{shelf.check();}catch(err){
    db.warning=storageIssue(err);progressLabel();
    if(dialog.open&&dialog.querySelector(".local-option"))act("files");
    else if(dialog.open)warn(problem());
  }
});
window.addEventListener("beforeunload",e=>{
  const important=dirty||notePending()||inputPending()||unsaved(db.book,lastExport,remember,problem());
  if(important){e.preventDefault();e.returnValue=true;}
});
window.addEventListener("pagehide",()=>shelf.drop());
window.addEventListener("pageshow",e=>{if(e.persisted&&remember)void enableCopy(true,true);});
if(remember)void enableCopy(true);else draw();
