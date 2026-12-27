import { readFileSync } from "node:fs";
import { deepStrictEqual, equal } from "node:assert/strict";
import { solveSeries, solveJoint } from "../src/core/reserve.mjs";

const each = s => s ? Int32Array.from(s.split(",").map(Number)) : new Int32Array(0);
const inputs = readFileSync(".build/cases.txt","utf8").trim().split(/\r?\n/);
equal(inputs.length,3072);
for (const [i,row] of inputs.entries()) {
  const [g,t,p,d,f,a] = row.split("|");
  const res = solveSeries(+g,each(p),each(d),each(f),t==="true");
  deepStrictEqual(res,each(a),`Mismatched case ${i}`);
}
console.log("JVM ↔ JavaScript",inputs.length,"identical allocations, witnesses and exposures.");
const together = readFileSync(".build/joint.txt","utf8").trim().split(/\r?\n/);
equal(together.length,512);
for(const [i,row] of together.entries()){
  const [n,c,f,a]=row.split("|");
  deepStrictEqual(solveJoint(+n,each(c),each(f)),each(a),`Mismatched joint case ${i}`);
}
console.log("JVM ↔ JavaScript",together.length,"identical joint allocations.");
