// Recreate the offline coaching pack without network access or any club files.
import {mkdirSync, readFileSync as read, writeFileSync as write} from "node:fs";
import {join} from "node:path";
import assert from "node:assert/strict";
import {lesson,sheetOf,table,pasteTable,flipTrial,flipLost,fork,unpack} from "../src/series.mjs";
import {frame,examine,simulate} from "../src/analysis.mjs";
import {scrim} from "../src/scrim.mjs";
import {copyOpening} from "../src/openings.mjs";
import {setLanguage} from "../src/marks.mjs";
import {handoff} from "../src/handoff.mjs";

const root=".build/field-kit";
mkdirSync(root,{recursive:true});
const save=(name,content)=>write(join(root,name),content);
const html=read("docs/index.html","utf8");
const styles=html.match(/<style id="woven-style">([\s\S]+?)<\/style>/)[1];
const licenses=html.match(/<template id="licenses">([\s\S]+?)<\/template>/)[1].replaceAll("&lt;","<").replaceAll("&amp;","&");
save("scrimweave.html",html);
save("LEEME.md",read("FIELD_GUIDE.md"));
save("LICENSE",read("LICENSE"));
const book=lesson();
const here=()=>sheetOf(book);
const verdict=()=>examine(frame(here(),0));
for(const club of here().teams){
  const data=table(club);
  const pasted=pasteTable(data);
  assert.deepEqual(pasted.ready,club.ready);
  assert.deepEqual(pasted.learn,club.learn);
  save(club.name.toLowerCase()+".tsv",data+"\n");
}
assert.equal(verdict().base.filled,9);
fork(book,"Drift");
simulate(here(),0,"one");
assert.equal(verdict().base.loss,1);
book.active=0;
fork(book,"Three drills");
simulate(here(),0,"shield");
assert.equal(verdict().base.loss,2);

copyOpening(book,0,2,"Game 3 bans");
assert.equal(verdict().base.slots[1],-1);
assert.equal(verdict().one,null);
fork(book,"Wren trial");
here().teams[0].learn[1].push("Wren");
flipTrial(here(),0,1,"Wren");
assert.equal(verdict().base.filled,10);
assert.equal(verdict().base.loss,1);
assert.equal(scrim(here(),0).filled,20);
here().note="Trial only. Practice Wren in Jungle against the opening from Game 3. Recheck before promoting.";
for(const lang of ["en","es"]){
  setLanguage(lang);
  const leaflet=handoff(here(),0,verdict(),{styles,licenses});
  assert(leaflet.includes("Wren trial"));
  assert(!/Trial only|Game 3 bans|Bramble|data-do="replay:|<script|<button/.test(leaflet));
  save(`wren-${lang}.html`,leaflet);
}

book.active=2;
fork(book,"Finch out");
flipLost(here(),"Finch");
const pair=scrim(here(),0);
assert.deepEqual([pair.filled,pair.cut.length,pair.supply.length],[19,8,7]);
assert.deepEqual(pair.fix,[{name:"Stone",team:1,r:0}]);
fork(book,"Stone trial");
for(const e of pair.fix)flipTrial(here(),e.team,e.r,e.name);
assert.equal(scrim(here(),0).filled,20);
book.active=0;
const packed=JSON.stringify(book);
assert.deepEqual(unpack(packed),book);
save("harbor.scrim.json",packed);

console.log("Practice pack with seven checked scenarios, two pool tables and two read-only sheets");
for(const sheet of book.sheets){
  const a=examine(frame(sheet,0));
  console.log(sheet.name,a.base.filled+"/10",scrim(sheet,0).filled+"/20");
}
