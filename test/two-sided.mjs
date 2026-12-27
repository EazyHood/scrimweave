import assert from "node:assert/strict";
import {ROLES,blank,key,play,current,action,used,flipTrial,flipLost} from "../src/series.mjs";
import {scrim} from "../src/scrim.mjs";

// Slower oracle: start at names, traverse individual cells, never look at
// the grouped time masks or call either of the product's assignment solvers.
export function bilateral(s,extra=[]){
  const ledger=used(s),today=s.log.length-1,n=(s.best-today)*5;
  const banned=new Set(s.lost.map(key)),byName=new Map(),pins=new Set();
  for(const item of ledger.values()){
    if(!item.ban&&item.j===today)pins.add(key(item.item));
  }
  for(const [t,team] of s.teams.entries()){
    for(const r of ROLES.keys()){
      const choices=[...team.ready[r],...team.trial[r],...extra.filter(e=>e.team===t&&e.r===r).map(e=>e.name)];
      for(const name of choices){
        const id=key(name),a=ledger.get(id);
        if(banned.has(id))continue;
        if(!byName.has(id))byName.set(id,[]);
        for(let slot=r;slot<n;slot+=5){
          if(a && (a.ban ? slot<5 : (a.j!==today||slot>=5||t!==a.team)))continue;
          byName.get(id).push(t*n+slot);
        }
      }
    }
  }
  const cells=new Array(2*n).fill(null);
  const allocate=(id,seen)=>{
    for(const spot of byName.get(id)||[]){
      if(seen.has(spot))continue;
      seen.add(spot);
      if(cells[spot]===null||allocate(cells[spot],seen)){cells[spot]=id;return true;}
    }
    return false;
  };
  for(const id of pins)if(!allocate(id,new Set()))return null;
  for(const id of byName.keys())if(!pins.has(id))allocate(id,new Set());
  return {count:cells.filter(Boolean).length,cells,byName,pins};
}
export function testBoth(s,t,exhaust=false){
  const q=scrim(s,t),check=bilateral(s);
  const n=(s.best-s.log.length+1)*5;
  if(q.fix){
    const repaired=structuredClone(s);
    for(const e of q.fix)flipTrial(repaired,e.team,e.r,e.name);
    assert.equal(bilateral(repaired)?.count,n*2);
  }
  let count=0;
  if(exhaust){
    const edges=s.teams.flatMap((team,i)=>team.learn.flatMap((row,r)=>row.filter(name=>!team.trial[r].includes(name)).map(name=>({team:i,r,name}))));
    assert(edges.length<=8);
    let best=Infinity;
    for(let mask=0;mask<(1<<edges.length);mask++){
      const active=edges.filter((_,i)=>mask & (1<<i));
      if(bilateral(s,active)?.count===2*n)best=Math.min(best,active.length);
      count++;
    }
    assert.equal(q.fix?.length??Infinity,best);
  }
  if(!check){
    assert.equal(q.issue,"locked");
    const repair=q.fix?.length>0;
    return {locked:true,lockedRepair:repair,repair,count};
  }
  assert.equal(q.filled,check.count);
  assert.equal(q.gap,2*n-q.filled);
  assert.equal(q.cut.length-q.supply.length,q.gap);
  assert.equal(q.extra,q.independent-q.filled);
  assert.equal(q.placed[0],q.plans[0].filled);
  assert(q.extra>=0);
  const seen=new Set(),occupied=new Set(q.cut.map(x=>x.j)),supply=new Set(q.supply.map(x=>x.id));
  for(const {team,slot,j,pick} of q.seats){
    const pos=(team^t)*n+slot;
    if(occupied.has(j)){
      for(const [id,seats] of check.byName.entries())if(seats.includes(pos))assert(supply.has(id));
    }
    if(!pick)continue;
    assert(!seen.has(pick.id));seen.add(pick.id);
    assert(check.byName.get(pick.id).includes(pos));
  }
  for(const pin of check.pins)assert(seen.has(pin));
  return {count,collision:q.extra>0,repair:q.fix?.length>0,full:!q.gap};
}
export function mockScrim(rand,large=false){
  const games=large?5:rand(2)?3:1;
  const s=blank("Fixture","West","East",games),g=current(s);
  g.first=rand(2);g.blue=rand(2);
  const total=10*games+rand(large?90:9)-2;
  const names=Array.from({length:total},(_,i)=>"P"+i);
  for(const team of s.teams){
    for(let r=0;r<5;r++){
      team.ready[r]=names.filter(()=>rand(11)<(large?2:3));
    }
  }
  const lessons=large?35:rand(7);
  for(let k=0;k<lessons;k++){
    const team=s.teams[rand(2)],r=rand(5),name=names[rand(total)];
    if(!team.ready[r].includes(name)&&!team.learn[r].includes(name))team.learn[r].push(name);
  }
  const n=rand(21);
  for(let i=0;i<n;i++){
    const step=action(g);
    if(step.ban){play(s,rand(6)?null:"Ban"+i);continue;}
    const remaining=names.filter(name=>!used(s).has(key(name)));
    if(!remaining.length)break;
    const playable=remaining.filter(name=>s.teams[step.team].ready.flat().includes(name));
    const candidates=playable.length&&rand(10)>0?playable:remaining;
    play(s,candidates[rand(candidates.length)]);
  }
  if(rand(3)===0){
    const loss=s.teams[0].ready.flat().find(x=>!used(s).has(key(x)));
    if(loss)flipLost(s,loss);
  }
  return s;
}
