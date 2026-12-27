import test from "node:test";
import assert from "node:assert/strict";
import {blank,workbook,recap,lesson,sheetOf,action,current,flipLost,flipTrial,validate,finish,play,table,pasteTable,unpack,token,key,unique} from "../src/series.mjs";
import {simulate,frame,examine,run} from "../src/analysis.mjs";
import {banLog,previewOpening,copyOpening} from "../src/openings.mjs";
import {historyPanel,tape,openingTitle} from "../src/tape.mjs";
import {setLanguage} from "../src/marks.mjs";
import {Desk} from "../src/desk.mjs";
import {scrim} from "../src/scrim.mjs";

test("A compound name costs one slot even when the staff switches language",()=>{
  const pair="Oak & Ash";
  for(const second of ["Oak y Ash","Oak and Ash","OAK  Y  aSh","Oak&Ash"]){
    assert.equal(key(second),key(pair));
    assert.throws(()=>unique([pair,second]),e=>e.code==="duplicate");
    const s=blank("Series","Home","Away",1);
    const lines=[pair,second].map((label,i)=>{
      const picks=["Pine"+i,label,"Birch"+i,"Moss"+i,"Beech"+i];
      s.teams[i].ready=picks.map(n=>[n]);
      return {picks:picks.join(", "),bans:""};
    });
    for(const focus of [0,1])assert.equal(scrim(s,focus).filled,9);
    assert.throws(()=>recap(s,lines,0),e=>e.code==="taken");
    assert.equal(current(s).moves.length,0);
    const multi=blank("Long","Home","Away",3);
    lines[1].picks=lines[1].picks.replace(second,"Alder");
    recap(multi,lines,1);
    for(let i=0;i<6;i++)play(multi,null);
    assert.throws(()=>play(multi,second),e=>e.code==="taken");
    assert.deepEqual(unpack(JSON.stringify(workbook(multi))),workbook(multi));
    current(multi).moves.push(second);
    assert.throws(()=>unpack(JSON.stringify(workbook(multi))),e=>e.code==="duplicate");
  }
  assert.notEqual(key("Sandy Bay"),key("S Bay"));
  assert.notEqual(key("Oak Y"),key("Oak"));
  assert.notEqual(key("Y Ash"),key("Ash"));
});

test("An internal ampersand round-trips rich labels but never creates another option",()=>{
  assert.equal(token("Oak & Ash"),"Oak & Ash");
  assert.equal(key("Oak & Ash"),key("Oak ash"));
  assert.throws(()=>unique(["Oak & Ash","OakAsh"]));
  for(const invalid of ["& Oak","Oak&","Oak & & Ash","Oak&." ])assert.throws(()=>token(invalid));
  const b=lesson(),s=sheetOf(b);
  s.teams[0].learn[1].push("Oak & Ash");
  s.log[0].moves[1]="Oak & Ash";
  const v=unpack(JSON.stringify(b)),row=sheetOf(v).teams[0];
  assert.deepEqual(pasteTable(table(row)).learn,row.learn);
  const text=historyPanel(v,0,examine(frame(sheetOf(v),0)));
  assert.match(text,/Oak &amp; Ash/);
  assert.doesNotMatch(text,/Oak & Ash/);
});

test("Kite moved between phases across three games with different first teams",()=>{
  const s=sheetOf(lesson()),log=banLog(s,0);
  assert.equal(log.rows.length,3);
  assert.deepEqual(log.rows[0].early,["Kiln","Bark","Kite"]);
  assert.deepEqual(log.rows[2].early,["Kite","Drift","Moss"]);
  assert.equal(log.repeated[0].name,"Kite");
  assert.deepEqual(log.repeated[0].seen.map(z=>z.opening),[true,false,true]);
  for(const hit of log.repeated[0].seen){
    const g=s.log[hit.j];
    assert.equal(g.moves[hit.turn-1],"Kite");
    assert.equal(action(g,hit.turn-1).team,1);
  }
  assert.equal(banLog(s,1).repeated[0].name,"Storm");
  assert(!banLog(s,1).repeated.some(o=>o.name==="Kite"));
});
test("One loss covered, three simultaneous opening bans still close Jungle",()=>{
  const book=lesson(),s=sheetOf(book);simulate(s,0,"shield");
  const input=frame(s,0),before=JSON.stringify(book);
  assert.equal(run(input).loss,2);
  const rows=banLog(s,0).rows;
  const checks=rows.map(row=>previewOpening(s,0,row));
  assert.deepEqual(checks.map(q=>q.plan.filled),[10,10,9]);
  assert.equal(checks[2].plan.slots[1],-1);
  assert.equal(checks[2].drills,null);
  assert.equal(JSON.stringify(book),before);
  const d=new Desk(book);
  d.apply((_,w)=>copyOpening(w,0,2,"Game 3 bans"));
  assert.deepEqual(d.book.sheets[0],s);
  assert.equal(d.sheet.name,"Game 3 bans");
  assert.equal(openingTitle(d.book,2),"Game 3 bans · 2");
  assert.deepEqual(current(d.sheet).moves,[null,"Kite",null,"Drift",null,"Moss"]);
  assert.deepEqual(run(frame(d.sheet,0)).slots,checks[2].plan.slots);
  d.apply(v=>{v.teams[0].learn[1].push("Wren");});
  assert.deepEqual(examine(frame(d.sheet,0)).one.map(o=>o.name),["Wren"]);
  d.apply(v=>flipTrial(v,0,1,"Wren"));
  assert.equal(run(frame(d.sheet,0)).filled,10);
  for(let i=0;i<3;i++)d.move("undo");
  assert.equal(JSON.stringify(d.book),before);
  d.move("redo");
  assert.equal(d.sheet.name,"Game 3 bans");
});
test("Replays follow first selection independent of blue and only spend bans for one game",()=>{
  for(const t of [0,1])for(const first of [0,1])for(const blue of [0,1]){
    const b=lesson(),s=sheetOf(b);
    current(s).blue=blue;current(s).first=first;
    const row=banLog(s,t).rows[2];
    copyOpening(b,t,2,"Third");
    const w=sheetOf(b),g=current(w);
    assert.equal(g.blue,blue);
    assert.equal(g.first,first);
    assert.deepEqual(g.moves.filter((_,i)=>action(g,i).team!==t),row.early);
    assert(g.moves.every((n,i)=>action(g,i).team!==t||n===null));
    for(let i=6;i<20;i++)play(w,action(g).ban?null:"Unused"+i);
    finish(w,1);
    assert.equal(w.log.length,5);
    play(w,row.early[0]);
    validate(b);
  }
});
test("Unknown bans, retired names, simulated losses and an in-progress draft do not permit an invented replay",()=>{
  const book=lesson(),s=sheetOf(book);
  s.log[0].moves[1]=null;
  const missing=banLog(s,0);
  assert.equal(missing.skipped,1);
  assert.equal(previewOpening(s,0,missing.rows[0]).reason,"unknown");
  assert.throws(()=>copyOpening(book,0,0,"Invalid"));
  assert.equal(book.sheets.length,1);
  flipLost(s,"Moss");
  assert.equal(previewOpening(s,0,missing.rows[2]).reason,"spent");
  assert.equal(previewOpening(s,1,banLog(s,1).rows[0]).reason,"spent");
  assert.deepEqual(previewOpening(s,1,banLog(s,1).rows[1]).missing,["Bay","Iris"]);
  assert.throws(()=>copyOpening(book,1,1,"Already spent"));
  play(s,null);
  assert.equal(previewOpening(s,0,missing.rows[1]).reason,"started");
  assert.throws(()=>copyOpening(book,0,1,"Too late"));
  validate(book);
});
test("The bilingual panel offers only legal replays, including on the last game and after a clinch",()=>{
  const book=lesson(),s=sheetOf(book);
  for(const language of ["en","es"]){
    setLanguage(language);
    const text=historyPanel(book,0,examine(frame(s,0)));
    assert.equal(text.match(/data-do="replay:/g).length,3);
    assert.match(tape(s,0),/Kite/);
    assert.match(text,/Moss/);
    assert.match(text,/Drift/);
  }
  for(let i=0;i<20;i++)play(s,action(current(s)).ban?null:"Final"+i);
  finish(s,0);
  assert.doesNotMatch(historyPanel(book,0,null),/data-do="replay:/);
  setLanguage("en");
});
