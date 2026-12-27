import test from "node:test";
import assert from "node:assert/strict";
import {setLanguage} from "../src/marks.mjs";
import {handoff,receipt} from "../src/handoff.mjs";
import {lesson,fork,sheetOf,action,current,finish,play} from "../src/series.mjs";
import {examine,frame,simulate} from "../src/analysis.mjs";
const resources={styles:"body{color:black}",licenses:"Test & front"};
test("Shared copy excludes other scenarios, unlisted pools, private notes and history by default",()=>{
  const w=lesson();w.sheets[0].name="Scout private";w.sheets[0].note="Scout note";
  fork(w,"Scrim A");
  const s=sheetOf(w);
  simulate(s,0,"shield");s.note="Staff only </script><b>Proposed</b>";
  s.teams[0].learn[4].push("Private name");
  for(const lng of ["en","es"]){
    setLanguage(lng);
    const a=examine(frame(s,0));
    assert.match(receipt(s,0),/include-history/);
    const print=receipt(s,0,true);
    assert.match(print,/data-do="print-now"/);
    assert.doesNotMatch(print,/create-sheet| checked/);
    assert.match(print,/include-notes/);
    assert.match(print,/include-history/);
    const data=handoff(s,0,a,resources);
    assert.doesNotMatch(data,/Scout private|Scout note|Staff only|Private name|Bramble|<script|<button|data-do=|<input|textarea|localStorage/);
    assert.match(data,/Scrim A/);assert.match(data,/Kite/);
    const consent=handoff(s,0,a,{...resources,notes:true,history:true});
    assert.match(consent,/Bramble/);
    assert.match(consent,/Staff only &lt;\/script&gt;&lt;b&gt;Proposed/);
    assert.doesNotMatch(consent,/Private name|Scout private|Scout note/);
  }
});
test("Finished scrims still allow a selected history export",()=>{
  const s=sheetOf(lesson());
  s.lost=["OpponentLostAlias"];
  setLanguage("en");
  assert.match(receipt(s,0),/simulated absences, trials, suggested drills/);
  for(let i=0;i<20;i++)play(s,action(current(s)).ban?null:"Last"+i);
  finish(s,0);
  for(const lng of ["en","es"]){
    setLanguage(lng);
    for(const history of [false,true])assert.doesNotMatch(handoff(s,0,null,{...resources,history}),/OpponentLostAlias|Unavailable for the remaining games|Bajas del resto de la serie/);
  }
  assert(!handoff(s,0,null,resources).includes("Last19"));
  assert(handoff(s,0,null,{...resources,history:true}).includes("Last19"));
  assert.throws(()=>handoff(s,0,null,{...resources,styles:"</style>"}));
});
