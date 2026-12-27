import test from "node:test";
import assert from "node:assert/strict";
import {blank,workbook,lesson,recap,play,action,current,used,over,validate,flipLost,rewind,wins} from "../src/series.mjs";
import {Desk} from "../src/desk.mjs";

const rows=(suffix="")=>[0,1].map(i=>({
  picks:Array.from({length:5},(_,k)=>(i?"Sea":"Moon")+suffix+(k+1)).join(i?"\t":", "),bans:""
}));
const bad=(s,line,w,code)=>{
  const copy=structuredClone(s);
  assert.throws(()=>recap(s,line,w),e=>e?.code===code);
  assert.deepEqual(s,copy);
};
test("A single quick entry preserves both pick orders, side and partial bans",()=>{
  for(const first of [0,1])for(const blue of [0,1]){
    const s=blank(),r=rows();
    current(s).first=first;current(s).blue=blue;
    r[0].bans="A, B, -, C, D";
    recap(s,r,1);
    const a=s.log[0];
    assert.equal(a.first,first);assert.equal(a.blue,blue);
    assert.deepEqual(a.moves.filter((_,i)=>!action(a,i).ban&&action(a,i).team===0),["Moon1","Moon2","Moon3","Moon4","Moon5"]);
    assert.deepEqual(a.moves.filter((_,i)=>action(a,i).ban&&action(a,i).team===0),["A","B",null,"C","D"]);
    assert.deepEqual(a.moves.filter((_,i)=>action(a,i).ban&&action(a,i).team===1),Array(5).fill(null));
    assert.deepEqual(wins(s),[0,1]);
    assert.equal(used(s).size,10);
    play(s,"C");
    assert.throws(()=>play(s,"sEA-5"),e=>e.code==="taken");
    validate(workbook(s));
  }
});
test("Mixed formats recover the exact original practice series",()=>{
  const source=lesson().sheets[0],s=structuredClone(source);
  rewind(s,0,0);
  const db=new Desk(workbook(s));
  for(const [j,ref] of source.log.slice(0,3).entries()){
    const lines=[0,1].map(t=>{
      const row=ban=>ref.moves.filter((_,i)=>action(ref,i).team===t&&action(ref,i).ban===ban).join("\t");
      return {picks:row(false),bans:row(true)};
    });
    db.apply(v=>{
      Object.assign(current(v),{first:ref.first,blue:ref.blue});
      recap(v,lines,ref.winner);
    });
    assert.deepEqual(db.sheet.log[j],ref);
  }
  assert.equal(db.sheet.log.length,4);
  db.move("undo");assert.equal(db.sheet.log.length,3);assert.equal(current(db.sheet).moves.length,0);
  db.move("redo");assert.equal(used(db.sheet).size,30);
});
test("Reject wrong counts, aliases, exhausted picks, held options and partial edits atomically",()=>{
  const s=blank(),r=rows();
  const wrong=patch=>[r[0],{...r[1],...patch}];
  bad(s,wrong({picks:"One,Two"}),0,"fivePicks");
  bad(s,wrong({bans:"One,,Three,Four,Five"}),0,"fiveBans");
  bad(s,wrong({bans:"Ban"}),1,"fiveBans");
  bad(s,wrong({picks:"mo-on1,f,g,h,k"}),2,"taken");
  bad(s,wrong({picks:"u,v,w,U,x"}),1,"duplicate");
  bad(s,wrong({bans:"-, -, -, -,Sea4"}),2,"taken");
  bad(s,r,null,"notDone");
  s.teams[0].ready[0].push("Moon1");flipLost(s,"Moon1");
  bad(s,r,0,"lost");flipLost(s,"Moon1");
  recap(s,r,0);bad(s,r,1,"taken");
  play(s,null);bad(s,rows("B"),0,"begun");
});
test("End at the correct score, including unspecified winners",()=>{
  for(const best of [1,3,5])for(const winner of [0,1,2]){
    const s=blank("Practice","Left","Right",best);
    const goal=winner===2?best:Math.floor(best/2)+1;
    for(let n=0;n<goal;n++){
      assert(!over(s));recap(s,rows("X"+n+"F"),winner);
    }
    assert(over(s));assert.equal(s.log.length,goal);
    bad(s,rows("Z"),2,"begun");validate(workbook(s));
  }
});
