import test from "node:test";
import assert from "node:assert/strict";
import {lesson, flipTrial, flipLost,blank} from "../src/series.mjs";
import {examine,frame,withTraining,simulate,run,protectedPlan,without,CONFLICT,GAP,THIN,FIXED,topology,cellsForMask} from "../src/analysis.mjs";
import {oracle,credentials,bruteLoss,rng,trial} from "./oracle.mjs";

const fixture=()=>lesson().sheets[0];
const read=(s,t=0,o)=>examine(frame(s,t),o);
const arr=(games,ready,practice=[],status=[])=>({games,ready:Int32Array.from(ready),practice:Int32Array.from(ready.map((_,i)=>practice[i]||0)),status:Int32Array.from(ready.map((_,i)=>status[i]||0))});

test("The staff exercise has one hole despite every role having two choices",()=>{
  const {base,one,input,fixed,shield}=read(fixture());
  assert.equal(base.filled,9);
  assert.equal(base.groups,99);
  assert.deepEqual(cellsForMask(base.groups,2),[0,1,5,6]);
  assert.equal(base.need,4);assert.equal(base.have,3);
  assert.deepEqual(base.members.map(i=>input.names[i].name),["Kiln","Kite","Moss"]);
  assert.equal(base.kind,GAP);assert.equal(one.length,1);assert.equal(one[0].name,"Drift");
  assert.equal(fixed.loss,1);assert.equal(shield.verified.loss,2);
  assert.equal(shield.edges.length,3);assert.equal(shield.exact,true);
  assert.deepEqual(credentials(input),{best:1,hardened:3,branches:8,attacks:16});
});
test("Moving a gap from jungle to mid is not a repair",()=>{
  const s=fixture();flipTrial(s,0,0,"Cedar");
  const {base,one}=read(s);
  assert.equal(base.filled,9);assert.equal(base.have,5);assert.equal(base.need,6);
  assert.equal(one[0].name,"Tern");assert.equal(one[0].r,2);
});
test("Alternative staff plan withstands each possible single loss, not every pair",()=>{
  const s=fixture();simulate(s,0,"shield");
  const input=frame(s,0);
  const p=run(input);
  assert.equal(p.loss,2);
  for(const o of input.names)if(o.status===0)assert.equal(run(without(input,o.i)).complete,true);
  simulate(s,0,"loss");
  assert.equal(s.lost.length,2);assert.equal(read(s).base.filled,9);
});
test("An option held for both teams is unique, training hypotheses stay local",()=>{
  const s=fixture();simulate(s,0,"one");flipLost(s,"Kite");
  assert.equal(read(s).base.filled,9);
  assert.equal(read(s,1).base.filled,10);
  assert.equal(s.teams[1].trial.flat().length,0);
  flipLost(s,"Kite");assert.equal(read(s).base.complete,true);
});
test("Budget stop never presents an unchecked claim of optimality",()=>{
  const c=read(fixture(),0,{budget:0});
  assert.equal(c.shield.exact,false);assert.ok(protectedPlan(c.shield.verified));
});
test("Two current picks share only one role, even with five other free picks",()=>{
  const input=arr(1,[1,1,2,4,8,16], [0,2],[1,1]);
  const bad=run(input),fixed=run(input,true);
  assert.equal(bad.filled,5);assert.equal(bad.missing,1);assert.equal(bad.kind,CONFLICT);
  assert.deepEqual(bad.members,[0,1]);assert.equal(fixed.complete,true);assert.equal(fixed.count,1);
});
test("A locked unknown cannot be silently dropped",()=>{
  const v=run(arr(1,[0,31,31,31,31,31],[],[1]));
  assert.equal(v.missing,1);assert.equal(v.have,0);assert.equal(v.need,1);
});
test("Final fixed set is independent of all unpicked names",()=>{
  const v=run(arr(1,[1,2,4,8,16,31,31],[],[1,1,1,1,1]));
  assert.equal(v.kind,FIXED);assert.equal(v.loss,0);assert.ok(v.complete);
});
test("Partial locks, one-game bans, prior picks and reassignments",()=>{
  const r=arr(2,[1,1,2,2,4,4,8,8,16,16,31],[],[2,1,0,0,0,0,0,0,0,0,3]);
  const p=run(r);assert.equal(p.slots[0],1);assert.equal(p.slots[5],0);
  assert.ok(p.complete);assert.equal(p.loss,1);
  assert.equal(topology(3,2,2),96);assert.equal(topology(3,2,1),0);
  assert.equal(topology(3,1,4),3);assert.equal(topology(31,3,2),0);
});
test("Future bans may not pair with a protected current pick of the same name",()=>{
  const input=arr(2,[1,3,2,2,4,4,8,8,16,16],[],[1,2,1,2]);
  const p=run(input);
  assert.ok(p.complete);assert.equal(p.kind,THIN);assert.ok(!p.exposure.includes(0)&&!p.exposure.includes(2));
});
test("Blank pool and maximum dense catalogue don't need random tie breakers",()=>{
  const empty=read(blank());
  assert.equal(empty.base.filled,0);assert.equal(empty.base.need,25);assert.equal(empty.one,null);
  const input=arr(5,Array(300).fill(31));
  const a=run(input);assert.equal(a.loss,276);assert.equal(a.slots.length,25);assert.deepEqual(run(input),a);
  assert.throws(()=>run(arr(5,Array(301).fill(31))));
  assert.throws(()=>run(arr(0,[])));assert.throws(()=>run(arr(6,[])));
  assert.throws(()=>run(arr(1,[32])));
  assert.throws(()=>run(arr(1,[5],[],[5])));
  assert.throws(()=>run(arr(1,[1,1,2,4,8,16],[],[1,1,1,1,1,1])));
});
test("Against seat-by-seat augmenting paths on random states and all practice edges",()=>{
  const next=rng();
  for(let j=0;j<1300;j++) {
    const v=trial(next,1+next(5),next(42));
    for(const extended of [false,true]){
      const a=run(v,extended);
      const o=oracle(v.games,v.ready.map((n,i)=>n|(extended?v.practice[i]:0)),v.status);
      assert.equal(a.filled,o.filled);assert.equal(a.missing,o.missing);assert.equal(a.complete,o.complete);
    }
  }
});
test("Minimal cost and resilient cost match exhaustive training subsets",()=>{
  const next=rng(84006);
  for(let i=0;i<190;i++){
    const v=trial(next,1+next(3),undefined,6);
    const {one,shield}=examine(v), a=credentials(v);
    assert.equal(one?.length??Infinity,a.best);
    assert.equal(shield?.edges.length??Infinity,a.hardened);
    if(shield){assert.ok(shield.exact);assert.ok(protectedPlan(run(withTraining(v,shield.edges))));}
  }
});
test("All possible permanent losses independently confirm the cut",()=>{
  const next=rng(951702);
  for(let i=0;i<180;i++){
    const v=trial(next,1+next(2),5+next(7));
    const a=run(v),b=bruteLoss(v);
    assert.equal(a.complete?(a.kind===FIXED?Infinity:a.loss):0,b.least);
    if(a.kind===THIN) {
      let removed=v;for(const name of a.exposure)removed=without(removed,name);
      assert.equal(oracle(v.games,v.ready,removed.status).complete,false);
    }
  }
});
