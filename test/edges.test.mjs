import test from "node:test";
import assert from "node:assert/strict";
import {LocalCopy,Desk,LOCAL,unsaved} from "../src/desk.mjs";
import {lesson,blank,play,action,current,token,label,flipLost,validate,unpack,workbook,fork,finish,flipTrial} from "../src/series.mjs";
import {frame,examine,FIXED} from "../src/analysis.mjs";
import {scrim} from "../src/scrim.mjs";
import {jointPanel} from "../src/dual.mjs";
import {math,brief} from "../src/brief.mjs";
import {practice,details,lineup} from "../src/report.mjs";
import {files,sheets} from "../src/dialogs.mjs";
import {bar,finished} from "../src/views.mjs";
import {setLanguage} from "../src/marks.mjs";

function memory(data=null) {
  return {
    data,fault:false,
    getItem(k){assert.equal(k,LOCAL);return this.data;},
    setItem(k,v){assert.equal(k,LOCAL);if(this.fault)throw new Error("Quota");this.data=v;},
    removeItem(k){assert.equal(k,LOCAL);this.data=null;}
  };
}

test("Compare before save and before deletion, including on Undo and Redo",async()=>{
  const storage=memory(JSON.stringify(lesson()));
  const a=new LocalCopy(()=>storage),b=new LocalCopy(()=>storage);
  await a.claim();await b.claim();
  const dA=new Desk(a.boot.book,x=>a.write(x)),dB=new Desk(b.boot.book,x=>b.write(x));
  dA.apply(s=>{s.note="Run the exit route on Monday.";});
  dB.apply(s=>flipTrial(s,0,1,"Drift"));
  assert.equal(dB.warning.code,"conflict");
  assert.equal(dB.sheet.teams[0].trial[1][0],"Drift");
  assert.equal(unpack(storage.data).sheets[0].note,dA.sheet.note);
  assert.throws(()=>b.write(null),e=>e.code==="conflict");
  a.write(null);dB.move("undo");dB.move("redo");
  assert.equal(storage.data,null);assert.equal(dB.warning.code,"conflict");
  await assert.rejects(b.claim(),e=>e.code==="conflict");
});

test("A second writer must wait for an exclusive lock, and recheck contents",async()=>{
  let busy=false;
  const locks={async request(k,o,fn){
    assert.equal(k,LOCAL);assert.equal(o.mode,"exclusive");assert(o.ifAvailable);
    if(busy)return fn(null);
    busy=true;try{return await fn({name:k});}finally{busy=false;}
  }};
  const storage=memory(),a=new LocalCopy(()=>storage,locks),b=new LocalCopy(()=>storage,locks);
  await a.claim();await assert.rejects(b.claim(),e=>e.code==="busy");
  a.write(JSON.stringify(lesson()));a.drop();await Promise.resolve();
  await assert.rejects(b.claim(),e=>e.code==="conflict");
  const c=new LocalCopy(()=>storage,locks);
  await c.claim();c.write(null);assert.equal(storage.data,null);
});
test("Quota failures leave the draft active and the file pane honest",async()=>{
  const storage=memory(),a=new LocalCopy(()=>storage);
  await a.claim();a.write(JSON.stringify(lesson()));
  const d=new Desk(lesson(),x=>a.write(x));
  storage.fault=true;d.apply(s=>{s.note="Survives a quota error";});
  assert.equal(d.warning.code,"writeFailed");assert.equal(d.sheet.note,"Survives a quota error");
  assert.doesNotMatch(files(true,d.warning),/Edits are saved/);
  assert.match(files(true,d.warning),/Retry local save/);
  assert.match(files(true,d.warning),/Disable local copy/);
  assert.doesNotMatch(files(false,d.warning),/Disable local copy/);
  storage.fault=false;d.persist();assert.equal(d.warning,null);
  assert.equal(unpack(storage.data).sheets[0].note,d.sheet.note);
});
test("On a page cache restore, a lock alone cannot clear an outstanding quota failure",async()=>{
  const storage=memory(),c=new LocalCopy(()=>storage);
  const d=new Desk(lesson(),x=>c.write(x));
  await c.claim();c.sync(d.book);
  storage.fault=true;
  d.apply(s=>{s.note="New, still in RAM";});
  const before=storage.data;
  assert.equal(d.warning.code,"writeFailed");
  c.drop();
  await c.claim();
  assert.throws(()=>c.sync(d.book),/Quota/);
  assert.equal(c.last,before);
  assert(!storage.data.includes("New, still in RAM"));
  storage.fault=false;
  c.sync(d.book);
  assert.equal(storage.data,c.last);
  assert.equal(unpack(storage.data).sheets[0].note,d.sheet.note);
  c.drop();
  storage.data=null;
  await assert.rejects(c.claim(),e=>e.code==="conflict");
});
test("Corrupt storage is not overwritten by guessing",async()=>{
  const storage=memory("partial");
  const c=new LocalCopy(()=>storage);
  assert.equal(c.boot.warning,"readFailed");
  await assert.rejects(c.claim(),e=>e.code==="readFailed");
  assert.equal(storage.data,"partial");
});
test("Invisible selectors do not create extra picks or visually duplicate team labels",()=>{
  const s=lesson().sheets[0];flipLost(s,"Kite");
  for(const code of ["\u034F","\uFE0F","\u200B","\u115F","\u2800","\u2060","\u{e0100}"]){
    assert.throws(()=>token("Kite"+code));
    assert.throws(()=>label("Kite"+code));
    assert.throws(()=>play(s,"Kite"+code));
    const v=structuredClone(s);v.teams[0].ready[0].push("Kite"+code);
    assert.throws(()=>validate(workbook(v)));
  }
  assert.equal(current(s).moves.length,0);
});
test("Last-game locks requiring a practice edge have no vanishing-pick target",()=>{
  const s=blank("Final","Blue","Red",1);
  s.teams[0].ready=[["A"],["B"],["C"],["D"],[]];s.teams[0].learn[4]=["E"];
  s.teams[1].ready=["F","G","H","I","J"].map(k=>[k]);
  const ids=[["A","B","C","D","E"],["F","G","H","I","J"]];
  for(let i=0;i<20;i++){
    const m=action(current(s));play(s,m.ban?null:ids[m.team].shift());
  }
  const q=examine(frame(s,0));
  assert.equal(q.fixed.kind,FIXED);
  assert.deepEqual(scrim(s,0).fix,[{name:"E",team:0,r:4}]);
  for(const language of ["en","es"]){
    setLanguage(language);
    assert.doesNotMatch(practice(s,0,q),/Survive one|Resistir una/);
    assert.doesNotMatch(brief(s,0,q),/To cover one loss|Para cubrir una baja/);
    assert.match(jointPanel(s,0),/Test 1 drill|Probar 1 práctica/);
  }
  setLanguage("en");flipTrial(s,0,4,"E");
  assert.equal(scrim(s,0).gap,0);
  assert.doesNotMatch(math(examine(frame(s,0))),/tight group/);
});

test("A recorded clinch with an unknown result is visibly partial",()=>{
  const b=lesson();const s=b.sheets[0];s.log[1].winner=2;
  for(let i=0;i<20;i++)play(s,action(current(s)).ban?null:"Z"+i);
  finish(s,0);
  const d=new Desk(b);assert.match(bar(d,0,"coverage",false),/Partial score/);
  assert.match(finished(s,0),/Partial score/);assert.match(brief(s,0,null),/Partial score/);
  fork(b,"Branch");
  assert.match(sheets(b,0),/Harbor 3–0.*Harbor wins/);
  assert.match(sheets(b,0),/Harbor 3–0 · Partial score/);
});

test("Personalizing the example and branching count as edits even without notes",()=>{
  const book=lesson(),last=JSON.stringify(book);
  assert.equal(unsaved(book,last,false,null),false);
  fork(book,"Sunday");
  assert.equal(unsaved(book,last,false,null),true);
  assert.equal(unsaved(book,last,true,null),false);
  assert.equal(unsaved(book,last,true,{code:"busy"}),true);
  assert.equal(unsaved(book,JSON.stringify(book),false,null),false);
  book.sheets[1].teams[1].name="Team B";
  const d=new Desk(book);
  assert.match(bar(d,0,"coverage",false),/Adapted example/);
  assert.match(brief(d.sheet,0,examine(frame(d.sheet,0))),/Adapted from a fictional scrim/);
  assert(unsaved(d.book,last,false,null));
});

test("Turn 19 waits for the other team's last pick and describes both flags",()=>{
  const s=blank("Decider","Harbor","Forge",1);
  const names=[["A","B","C","D","E"],["F","G","H","I","J"]];
  s.teams[0].ready=[["A"],["B"],["C"],["D"],[]];
  s.teams[0].learn[4]=["E"];flipTrial(s,0,4,"E");
  s.teams[1].ready=names[1].map(k=>[k]);
  for(let i=0;i<19;i++){
    const a=action(current(s));play(s,a.ban?null:names[a.team].shift());
  }
  const a=examine(frame(s,0));
  assert.equal(a.base.kind,FIXED);
  assert.match(details(a).foot,/other side/);
  assert.doesNotMatch(details(a).sub,/ready role/);
  assert.match(practice(s,0,a),/Finish draft/);
  for(const html of [lineup(s,0,a),jointPanel(s,0)]){
    assert.match(html,/class="reader"> · Practice trial<\/span>.*class="reader"> · Locked pick<\/span>/);
    assert.match(html,/class="legend"/);
  }
  play(s,names[1].shift());
  assert.match(practice(s,0,examine(frame(s,0))),/Record result/);
});
