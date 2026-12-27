import test from "node:test";
import assert from "node:assert/strict";
import {
  ORDER,token,unique,key,roster,team,blank,validate,unpack,workbook,
  sheetOf,action,rewind,game,current,used,wins,finish,over,play,lesson,fork,
  flipLost,flipTrial,splitNames,pasteTable,table,editRoster,clearAssumptions
} from "../src/series.mjs";
import {Desk,takeStorage} from "../src/desk.mjs";
import {frame,run,examine} from "../src/analysis.mjs";
const throws=(fn,code)=>assert.throws(fn,e=>!!e.code&&(!code||e.code===code));
test("A full five-role table of long non-BMP aliases round-trips via TSV and workbook",()=>{
  const s=blank();
  const names=Array.from({length:300},(_,i)=>"𠀀".repeat(29)+String(i).padStart(3,"0"));
  for(let r=0;r<5;r++){
    const cut=75*r;
    s.teams[0].ready[r]=names.slice(0,cut);
    s.teams[0].learn[r]=names.slice(cut);
    s.teams[0].trial[r]=names.slice(cut);
  }
  const b=unpack(JSON.stringify(workbook(s))),t=sheetOf(b).teams[0];
  assert.deepEqual(t,s.teams[0]);
  const wire="\uFEFF"+table(t).replaceAll("\n","\r\n")+"\r\n";
  assert(wire.length>68000);
  const read=pasteTable(wire);
  assert.deepEqual(read.ready,t.ready);assert.deepEqual(read.learn,t.learn);
  throws(()=>pasteTable(" ".repeat(100001)),"limit");
});
const session=()=>lesson().sheets[0];
function round(s,result,skip=true){
  const g=current(s);
  for(let i=g.moves.length;i<20;i++)play(s,skip&&action(g).ban?null:`A${s.log.length}-${i}`);
  finish(s,result);
}
test("Each phase follows draft order, not map side",()=>{
  for(const first of [0,1]) for(const blue of [0,1]){
    const g=game(first,blue);
    let states="";
    ORDER.forEach((_,i)=>{const a=action(g,i);states+=(a.ban?"AB":"ab")[a.team^first];});
    assert.equal(states,"ABABABabbaabBABAbaab");
    assert.equal(action(g,20),null);
  }
});
test("Reusing picks on either side fails. Bans return next game, passes do not spend a name",()=>{
  const s=blank();
  play(s,"Ibis");throws(()=>play(s,"IBIS"),"taken");
  for(let i=0;i<5;i++)play(s,null);
  throws(()=>play(s,null),"pass");
  play(s,"Wick");play(s,"Oat");round(s,0);
  assert.equal(used(s).size,10);play(s,"Ibis");
  throws(()=>play(s,"Wick"),"taken");throws(()=>play(s,"Oat"),"taken");
  assert.equal(used(s).size,11);
});
test("An unplayed map never opens after a title-clinching result",()=>{
  for(const best of [1,3,5])for(const winner of [0,1]){
    const s=blank("Trial","A","B",best);
    for(let i=0;i<Math.ceil(best/2);i++){assert.equal(over(s),false);round(s,winner);}
    assert.ok(over(s)); assert.equal(s.log.length,Math.ceil(best/2));
    assert.equal(wins(s)[winner],Math.ceil(best/2));assert.equal(frame(s,0),null);
    throws(()=>finish(s,winner),"notDone");throws(()=>play(s,"No"),"noAction");
    const forged=workbook(s);forged.sheets[0].log.push(game());
    throws(()=>validate(forged));
  }
});
test("Full five-map snake with skips, edits and a legal 3–2 finish",()=>{
  const s=blank();
  for(const w of [0,1,1,0,0])round(s,w,false);
  assert.ok(over(s));assert.deepEqual(wins(s),[3,2]);assert.equal(used(s).size,60);
  assert.deepEqual(validate(workbook(s)),workbook(s));
  rewind(s,2,6);assert.equal(s.log.length,3);assert.equal(over(s),false);
  assert.equal(used(s).size,26);play(s,"A5-7");
  assert.deepEqual(validate(workbook(s)),workbook(s));
});
test("Unknown results do not award either team a win",()=>{
  const s=blank("Trial","A","B",3);
  round(s,2);round(s,0);round(s,1);
  assert.ok(over(s));assert.deepEqual(wins(s),[1,1]);
  rewind(s,2,20);assert.equal(over(s),false);finish(s,0);
  assert.ok(over(s));assert.deepEqual(wins(s),[2,0]);
});
test("Two teams keep separate training pools",()=>{
  const s=session();
  flipTrial(s,0,0,"Cedar");flipLost(s,"Finch");
  assert.deepEqual(s.teams[0].trial[0],["Cedar"]);
  assert.deepEqual(s.teams[1].trial[0],[]);
  throws(()=>play(s,"Finch"),"lost");
  throws(()=>flipLost(s,"Twig"),"taken");
  const edited=structuredClone(s.teams[0]);edited.learn[0]=[];
  editRoster(s,0,edited.name,edited.ready,edited.learn);
  assert.deepEqual(s.teams[0].trial[0],[]);
  clearAssumptions(s);assert.equal(s.lost.length,0);
});
test("The exact training model changes during the fourth draft",()=>{
  const s=session();play(s,"Drift"); // temporarily banned
  const a=examine(frame(s,0));assert.ok(a.full.complete);
  assert.equal(a.full.slots.indexOf(a.one[0].i),6);
  for(let i=0;i<5;i++)play(s,null);
  play(s,"Kiln");play(s,"Driftline");
  const b=frame(s,0);assert.equal(b.names.find(x=>x.name==="Kiln").status,1);
  assert.equal(run(b).slots[0],b.names.find(x=>x.name==="Kiln").i);
  assert.ok(examine(b).full.complete);
});
test("The draft records unprepared choices and requires a pool correction",()=>{
  const s=session();
  for(let i=0;i<6;i++)play(s,null);
  play(s,"Night Ride");const v=frame(s,0);
  assert.equal(run(v).missing,1);assert.ok(!run(v,true).complete);
  s.teams[0].ready[1].push("Night Ride");assert.ok(run(frame(s,0)).complete);
});
test("Temporary bans unlock, earlier picks cannot return in a pasted sheet",()=>{
  const s=session();
  const data=workbook(s);
  s.log[2].moves[9]=s.log[0].moves[6];throws(()=>validate(data),"duplicate");
});
test("Current holds are automatically pruned on a rewind if provenance disappears",()=>{
  const s=session();play(s,"Xeno");flipLost(s,"Xeno");
  rewind(s,3,0);assert.deepEqual(s.lost,[]);validate(workbook(s));
});
test("Apostrophes, spaces, case and normalized characters do not double-count",()=>{
  assert.equal(key("Ta’Lor"),key("talor"));assert.equal(key("Ｓpr-I.ng"),key("spr ing"));
  assert.deepEqual(splitNames(" Canto; Flûte|  #".replace("#","Fresco")),["Canto","Flûte","Fresco"]);
  throws(()=>unique(["Tree Frog","Tree.Frog"]),"duplicate");throws(()=>token(" =IMPORT()"),"badName");
  throws(()=>token("🌱"));throws(()=>token("A".repeat(33)));throws(()=>token("A\u202eZ"));
  assert.equal(token("九 章"),"九 章");
});
test("A TSV paste may reorder all five roles, including the Spanish template",()=>{
  const t=session().teams[0];
  const text=table(t);
  const a=pasteTable(text);
  assert.deepEqual(a.ready,t.ready);assert.deepEqual(a.learn,t.learn);
  assert.deepEqual(pasteTable(text.split("\n").slice(1).reverse().join("\n")),a);
  const v=pasteTable("Puesto\tListos\tPráctica\nSuperior\tFoo, X\tC\nJungla\tY\nMedio\tCasa\nInferior\tF\nApoyo\tX");
  assert.deepEqual(v.ready[0],["Foo","X"]);assert.deepEqual(v.learn[0],["C"]);
  throws(()=>pasteTable(text.replace("Bot","Mid")),"roles");
  throws(()=>pasteTable(text.replace("Top","Other")),"roles");
  throws(()=>pasteTable(text.replace("Top","Top\tMore")),"columns");
  throws(()=>pasteTable("Top\tA"),"rows");
});
test("Reject a role simultaneously trained and listed for practice",()=>{
  const v=team("A");v.ready[0].push("Call");v.learn[0].push("C.all");
  throws(()=>roster(v),"double");
});
test("Working copies are independent. No silent branch replacement",()=>{
  const b=lesson();const before=JSON.stringify(sheetOf(b));fork(b,"Plan B");
  sheetOf(b).teams[0].ready[0].push("Cloud");assert.equal(JSON.stringify(b.sheets[0]),before);
  throws(()=>fork(b,"plan b"),"copyName");
  for(let i=2;i<8;i++)fork(b,"Branch "+i);
  throws(()=>fork(b,"Last"),"full");
  assert.deepEqual(unpack(JSON.stringify(b)),b);
});
test("Invalid imports are atomic, even if the file has the right schema",()=>{
  const d=new Desk(lesson());const original=d.book;
  for(const change of [
    b=>{b.schema="1";},b=>{b.sheets[0].log[1].moves[10]=null;},
    b=>{b.sheets[0].teams[0].ready[2][0]="<mark>Pick</mark>";},
    b=>{b.sheets[0].teams[0].trial[4]=["Fake"];},
    b=>{b.sheets[0].log[1].winner=null;},
    b=>{b.sheets[0].log[1].blue=2;},
    b=>{b.sheets[0].log.at(-1).winner=0;},
    b=>{b.sheets[0].teams[0].name=b.sheets[0].teams[1].name;},
    b=>{b.active="0";},
    b=>{b.sheets[0].note="a".repeat(901);},
    b=>{b.sheets[0].lost=["Parcel"];},
    b=>{b.sheets[0].log[0].moves.length=0;}
  ]){
    throws(()=>d.apply((s,b)=>change(b)));
    assert.equal(d.book,original);assert.equal(d.past.length,0);
  }
  throws(()=>unpack("{"),"format");throws(()=>unpack("null"),"format");
  const b=JSON.parse('{"__proto__":{"pollute":1}}');
  const data=lesson();Object.defineProperty(data,"__proto__",{value:b});
  assert.deepEqual(Object.keys(validate(data)),["schema","active","sheets"]);
  assert.equal(({}).pollute,undefined);
});
test("Undo restores an imported board. Redo is dropped on a different edit",()=>{
  const saves=[],d=new Desk(lesson(),s=>saves.push(s));
  d.apply(s=>play(s,"Cedar"));d.apply(()=>workbook(blank()));
  assert.equal(d.sheet.sample,false);assert.ok(d.move("undo"));
  assert.equal(d.sheet.sample,true);assert.equal(current(d.sheet).moves[0],"Cedar");
  assert.ok(d.move("redo"));d.move("undo");
  d.apply(s=>play(s,null));assert.equal(d.move("redo"),false);
  assert.deepEqual(unpack(saves.at(-1)),d.book);
});
test("Opt-in persistence reports errors without losing the active sheet",()=>{
  assert.equal(takeStorage({getItem:()=>"not JSON"}).warning,"readFailed");
  assert.deepEqual(takeStorage({getItem:()=>null}),{book:null,remember:false});
  assert.equal(takeStorage({getItem:()=>JSON.stringify(lesson())}).remember,true);
  const d=new Desk(lesson(),()=>{throw new Error("Quota");});
  d.apply(s=>play(s,null));assert.equal(d.warning.code,"writeFailed");
  assert.deepEqual(current(d.sheet).moves,[null]);
  for(let i=0;i<63;i++)d.apply(s=>{s.note=String(i);});
  assert.equal(d.past.length,60);d.move("undo");assert.equal(d.sheet.note,"61");
});
