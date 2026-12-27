import {strict as assert} from "node:assert";
import {oracle} from "./oracle.mjs";

// Independent verification by enumerating assignments. The search fixes slots
// in game order and never traverses the response graph. Prices are Hamming
// distances to the displayed lineup. Only small (one and two game) cases.
function bestKept({ready,games,status},original,absent) {
  if(games>2)throw Error("Use only with small test sheets");
  const taken=new Set([absent]);
  const choices=original.map((_,s)=>Array.from(ready.keys()).filter(i=>
    status[i]!==3 && !(status[i]===1&&s>=5) && !(status[i]===2&&s<5) &&
    (ready[i] & (1<<(s%5)))
  ).sort((x,y)=>Number(y===original[s])-Number(x===original[s])));
  const locks=Array.from(status.keys()).filter(i=>status[i]===1);
  let least=Infinity;
  function fill(slot,n){
    if(n>=least || (slot===5 && !locks.every(i=>taken.has(i))))return;
    if(slot===original.length){
      least=n;return;
    }
    for(const i of choices[slot])if(!taken.has(i)){
      taken.add(i);fill(slot+1,n+Number(original[slot]!==i));taken.delete(i);
    }
  }
  fill(0,0);
  return least;
}
export function checkResponses(input,p,rows,exact=false) {
  const {ready,games,status}=input;
  if(!p.complete){assert.deepEqual(rows,[]);return;}
  assert.deepEqual(rows.map(r=>r.absent),p.slots.filter(k=>status[k]!==1));
  for(const {route,absent,start} of rows){
    assert.equal(p.slots[start],absent);
    const ref=oracle(games,ready,status,absent);
    assert.equal(Boolean(route),ref.complete);
    if(exact)assert.equal(route?.length??Infinity,bestKept(input,p.slots,absent));
    if(!route)continue;
    assert.equal(route[0].slot,start);
    const repaired=p.slots.slice();
    let vacancy=absent;
    for(const r of route){
      assert.equal(r.from,vacancy);
      assert.equal(repaired[r.slot],vacancy);
      repaired[r.slot]=r.to;
      vacancy=r.to;
    }
    assert.equal(repaired.filter((n,i)=>n!==p.slots[i]).length,route.length);
    assert.equal(new Set(repaired).size,5*games);
    assert(!repaired.includes(absent));
    for(const [s,i] of repaired.entries()){
      assert(ready[i] & (1<<(s%5)));
      assert(status[i]!==3);
      if(status[i]===2)assert(s>=5);
    }
    for(const i of status.keys())if(status[i]===1)assert(repaired.slice(0,5).includes(i));
  }
}
