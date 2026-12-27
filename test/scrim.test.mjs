import {test} from "node:test";
import assert from "node:assert/strict";
import {blank,lesson,sheetOf,flipLost,flipTrial,play} from "../src/series.mjs";
import {simulate} from "../src/analysis.mjs";
import {scrim} from "../src/scrim.mjs";
import {jointPanel,together} from "../src/dual.mjs";
import {solveJoint} from "../src/core/reserve.mjs";
import {rng} from "./oracle.mjs";
import {testBoth,mockScrim} from "./two-sided.mjs";

test("Two full plans can share too few names. One drill on the partner side repairs this scrim",()=>{
  const s=sheetOf(lesson());
  simulate(s,0,"shield");flipLost(s,"Finch");
  for(const who of [0,1]){
    testBoth(s,who,true);
    const q=scrim(s,who);
    assert.deepEqual(q.plans.map(p=>p.filled),[10,10]);
    assert.equal(q.filled,19);assert.equal(q.extra,1);
    assert.equal(q.cut.length,8);assert.equal(q.supply.length,7);
    assert.equal(q.fix.length,1);assert.equal(q.fix[0].team,1);
    assert.equal(q.fix[0].name,"Stone");
    assert.match(jointPanel(s,who),/19\/20/);
    assert.match(together(s,who,true),/Stone/);
  }
  const [e]=scrim(s,0).fix;flipTrial(s,e.team,e.r,e.name);
  assert.equal(scrim(s,0).filled,20);
  testBoth(s,0,true);
});
test("Two separate callsigns with matching aliases cannot occupy both sides",()=>{
  const s=blank("Series","Us","Them",1);
  for(const [i,t] of s.teams.entries())t.ready=Array.from({length:5},(_,r)=>[r>0?"T"+i+"R"+r:i?"p.o-rt":"Port"]);
  for(const t of [0,1]){
    const q=scrim(s,t);assert.equal(q.gap,1);assert.equal(q.extra,1);
    assert.equal(q.fix,null);testBoth(s,t,true);
  }
  for(let i=0;i<6;i++)play(s,null);play(s,"Outlier");
  assert.equal(scrim(s,0).issue,"locked");testBoth(s,0);
  s.teams[0].ready[0].push("Outlier");testBoth(s,1,true);
  assert.equal(scrim(s,1).gap,0);
});
test("Joint solver validates its dimensions, lock count and role codes",()=>{
  for(const args of [[5,new Int32Array(),new Int32Array()],[10,new Int32Array(3001),new Int32Array(301)],
    [10,new Int32Array(10).fill(3),new Int32Array(1)],[20,new Int32Array(220),new Int32Array(11).fill(1)]])
    assert.throws(()=>solveJoint(...args));
  assert.deepEqual([...solveJoint(50,new Int32Array(15000).fill(2),new Int32Array(300))],Array.from({length:50},(_,i)=>i));
});
test("Joint allocation agrees with independent name-first search and practice subsets",()=>{
  const rand=rng(9867);
  for(let i=0;i<110;i++){
    const s=mockScrim(rand,i%5===4);
    for(const side of [0,1])testBoth(s,side,i%5!==4&&side===0);
  }
});
