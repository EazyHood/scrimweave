// Check the artifacts that a judge receives, including the inert team handout.
import {readFileSync as read, statSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {Script} from "node:vm";
import {setLanguage} from "../src/marks.mjs";
import {handoff} from "../src/handoff.mjs";
import {lesson,flipLost,flipTrial,fork,sheetOf} from "../src/series.mjs";
import {examine,frame,simulate} from "../src/analysis.mjs";
import {scrim} from "../src/scrim.mjs";

const html=read("docs/index.html","utf8");
assert.equal(html,read(".build/scrimweave.html","utf8"));
assert(statSync("docs/index.html").size<500000);
const checksum=(s,fmt="hex")=>createHash("sha256").update(s,"utf8").digest(fmt);
const scripts=[...html.matchAll(/<script>([\s\S]+?)<\/script>/g)];
assert.equal(scripts.length,1);
const bundle=scripts[0][1];
new Script(bundle);
assert(html.includes(`script-src 'sha256-${checksum(bundle,"base64")}'`));
const styles=html.match(/<style id="woven-style">([\s\S]+?)<\/style>/)[1];
const licenses=html.match(/<template id="licenses">([\s\S]+?)<\/template>/)[1].replaceAll("&lt;","<").replaceAll("&amp;","&");
for(const term of ["MIT License","EazyHood","Apache License","Kotlin","SIL OPEN FONT LICENSE"]){
  assert(licenses.toLowerCase().includes(term.toLowerCase()),term);
}
function inspect(local) {
  assert(local.includes("default-src 'none'"));
  assert(local.includes("connect-src 'none'"));
  assert(local.includes("form-action 'none'"));
  assert.doesNotMatch(local,/<(?:iframe|form|object|embed|audio|video|canvas|base|script\s+src)\b/i);
  assert.doesNotMatch(local,/\b(?:href|src)="(?:https?:|\/\/)/i);
  assert.doesNotMatch(local,/(?:C|D):[\\/]IA[\\/]|__HASH__|__CSS__|__LICENSES__|__BUNDLE__|[\\/]Users[\\/]/i);
  assert.equal([...local.matchAll(/url\(["']?data:font\/woff2;base64,/g)].length,2);
}
inspect(html);
assert.doesNotMatch(bundle,/\b(fetch|eval|XMLHttpRequest|WebSocket|EventSource|sendBeacon)\s*\(/);
assert(!bundle.includes("Authorization: Bearer"));
const book=lesson();
book.sheets[0].name="PRIVATE OTHER SCENARIO";book.sheets[0].note="Other notes hidden";
fork(book,"Table B");const s=sheetOf(book);
s.note="Only the lead sees this <br> & more";
simulate(s,0,"shield");flipLost(s,"Finch");
const before=scrim(s,0);assert.equal(before.filled,19);
for(const e of before.fix)flipTrial(s,e.team,e.r,e.name);
assert.equal(scrim(s,0).filled,20);
let copies=0;
for(const lang of ["en","es"])for(const notes of [true,false])for(const history of [true,false]){
  setLanguage(lang);
  const copy=handoff(s,0,examine(frame(s,0)),{styles,licenses,notes,history});
  inspect(copy);copies++;
  assert.doesNotMatch(copy,/<(?:script|button|input|textarea)\b| data-do=|PRIVATE OTHER SCENARIO|Other notes hidden|<br> & more|scrimweave\.opt-in/i);
  assert.equal(copy.includes("Only the lead sees this &lt;br&gt; &amp; more"),notes);
  assert.equal(copy.includes('class="history-list"'),history);
  assert(copy.includes("20/20"));assert(copy.includes("Stone"));assert(copy.includes("Table B"));
  assert(copy.includes(`lang="${lang}"`));
}
console.log("Offline file identical, CSP verified, fonts and license notices present.");
console.log(copies,"read-only exports checked. Source SHA-256",checksum(html));
