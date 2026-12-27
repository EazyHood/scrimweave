// A slower audit, independent of the normal UI tests and the Kotlin compiler.
import {examine,run,withTraining,protectedPlan,without,THIN,FIXED} from "../src/analysis.mjs";
import {lesson} from "../src/series.mjs";
import {credentials,rng,trial,bruteLoss,oracle} from "../test/oracle.mjs";
import {frame} from "../src/analysis.mjs";
import assert from "node:assert/strict";
const start=performance.now();
const rand=rng(1938493);
const counts={sheets:0,full:0,feasibleRepairs:0,feasibleShields:0,requiresTrainingForShield:0,
 minimumShieldProved:0,trainingSubsets:0,singleRemovals:0,allLossSheets:0,
 subsetsOfLosses:0,randomLarge:0,cutChecks:0,bounded:0,maxVisited:0};
function audit(input) {
  const {base,one,shield}=examine(input);
  const {best,hardened,branches,attacks}=credentials(input);
  assert.equal(one?.length??Infinity,best);
  assert.equal(shield?.edges.length??Infinity,hardened);
  counts.sheets++;counts.trainingSubsets+=branches;counts.singleRemovals+=attacks;
  if(base.complete)counts.full++;
  if(one?.length>0)counts.feasibleRepairs++;
  if(shield){
    counts.feasibleShields++;counts.requiresTrainingForShield+=Number(shield.edges.length>0);
    assert.ok(shield.exact && protectedPlan(run(withTraining(input,shield.edges))));
    counts.minimumShieldProved++;
    counts.maxVisited=Math.max(counts.maxVisited,shield.nodes);
  }
}
const opening=frame(lesson().sheets[0],0);
const example=credentials(opening);
for(let j=0;j<10000;j++) {
  const v=trial(rand,1+rand(5),undefined,j%5===0?8:6);
  audit(v);
}
for(let j=0;j<1800;j++){
  const v=trial(rand,1+rand(2),5+rand(8));
  const a=run(v),b=bruteLoss(v);
  assert.equal(a.complete?(a.kind===FIXED?Infinity:a.loss):0,b.least);
  counts.allLossSheets++;counts.subsetsOfLosses+=b.count;
}
for(let i=0;i<2000;i++){
  const v=trial(rand,1+rand(5),5+rand(110),10+rand(81));
  const {base,full,one,shield}=examine(v,{budget:100});
  const a=oracle(v.games,v.ready,v.status);
  assert.equal(a.filled,base.filled);assert.equal(a.missing,base.missing);
  if(base.kind===THIN){
    let f=v;
    for(const idx of base.exposure)f=without(f,idx);
    assert.ok(!oracle(v.games,v.ready,f.status).complete);counts.cutChecks++;
  }
  if(full.complete)assert.ok(run(withTraining(v,one)).complete);
  if(shield){
    counts.bounded+=Number(!shield.exact);
    const more=withTraining(v,shield.edges);
    assert.ok(oracle(v.games,more.ready,v.status).complete);
    for(const n of v.ready.keys())if(![1,3].includes(v.status[n]))assert.ok(oracle(v.games,more.ready,v.status,n).complete);
  }
  counts.randomLarge++;
}
console.log(JSON.stringify({seed:1938493,example,counts,ms:Math.round(performance.now()-start)},null,2));
