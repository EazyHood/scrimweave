import {test} from "node:test";
import {strict as assert} from "node:assert";
import {lesson, sheetOf} from "../src/series.mjs";
import {frame,run,simulate} from "../src/analysis.mjs";
import {pivots} from "../src/pivots.mjs";
import {checkResponses} from "./path-oracle.mjs";
import {rng,trial} from "./oracle.mjs";
import {responses,routeDetail} from "../src/responses.mjs";

test("Six unprotected picks with one drill, none with three",()=>{
  const s=sheetOf(lesson());
  for(const mode of ["one","shield"]){
    simulate(s,0,mode);
    const f=frame(s,0),base=run(f),all=pivots(f,base);
    checkResponses(f,base,all,true);
    assert.equal(all.length,10);
    assert.equal(all.filter(v=>!v.route).length,mode==="one"?6:0);
    assert.match(responses({input:f,base},true),/Missing/);
    if(mode==="shield"){
      const {absent,route}=all.find(r=>f.names[r.absent].name==="Finch");
      assert.deepEqual(route.map(m=>[m.slot,f.names[m.to].name]),[[3,"Tern"],[7,"Cedar"],[5,"Kite"],[6,"Drift"]]);
      assert.match(routeDetail({input:f,base},absent),/4 changes/);
    }
  }
});

test("A locked flex can move today to cover a loss, but cannot disappear",()=>{
  const input={games:1,ready:Int32Array.of(3,2,4,8,16,1),practice:new Int32Array(6),status:Int32Array.of(1,0,0,0,0,0)};
  const p=run(input),rows=pivots(input,p);
  checkResponses(input,p,rows,true);
  assert(!rows.some(r=>r.absent===0));
  assert(rows.some(r=>r.route?.length===2));
});

test("Fewest changed seats against a direct assignment search",()=>{
  const rand=rng(89049);let counted=0;
  for(let j=0;j<185;j++){
    const games=1+rand(2),f=trial(rand,games,games*5+rand(4),2);
    const p=run(f),rows=pivots(f,p);
    checkResponses(f,p,rows,true);
    counted+=rows.length;
  }
  assert(counted>75);
});

test("Alternatives hold up after temporary bans, retires and locks in long sets",()=>{
  const rand=rng(90412);let counted=0;
  for(let j=0;j<360;j++){
    const games=3+rand(3),f=trial(rand,games,5*games+rand(13),0);
    const p=run(f),rows=pivots(f,p);
    checkResponses(f,p,rows);
    counted+=rows.length;
  }
  assert(counted>1800);
});
