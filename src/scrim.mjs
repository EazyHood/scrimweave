import {frame, run, LOCK, topology} from "./analysis.mjs";
import {solveJoint} from "./core/reserve.mjs";

// Both sides in a practice room draw from the same supply of names. Solve the
// existing two individual ledgers first. A lock can only belong to one side,
// so placing all locks starts a legal partial matching. Extend it by augmenting
// from vacant positions, first on the selected side, then on its counterpart.
// An augmentation can move an incumbent but never leaves it unassigned.
export function scrim(s,t) {
  const sides=[frame(s,t),frame(s,1-t)];
  if(!sides[0])return null;
  const plans=sides.map(f=>run(f)),n=plans[0].slots.length;
  const independent=plans[0].filled+plans[1].filled;
  if(plans.some(p=>p.missing))return {sides,plans,issue:"locked",fix:jointDrills(sides)};
  const names=new Map(),used=new Map();
  const seats=Array.from({length:n*2},(_,j)=>{
    const team=Number(j>=n),slot=j%n,f=sides[team],p=plans[team];
    const id=p.slots[slot];
    const bit=1<<(slot<5?slot:5+slot%5);
    const entries=f.names.filter(o=>bit&topology(f.ready[o.i],o.status,f.games));
    for(const o of entries){
      if(!names.has(o.id))names.set(o.id,{id:o.id,name:o.name,for:new Set()});
      names.get(o.id).for.add(team);
    }
    const lock=id!==-1&&f.status[id]===LOCK?f.names[id]:null;
    if(lock)used.set(lock.id,j);
    // Prefer the independently displayed name when it is still available.
    const list=id===-1?entries:[f.names[id],...entries.filter(o=>o.i!==id)];
    return {j,team,slot,pick:lock,list};
  });
  function extend(j,seen){
    const seat=seats[j];
    for(const o of seat.list){
      if(seen.has(o.id))continue;
      seen.add(o.id);
      if(!used.has(o.id)||extend(used.get(o.id),seen)){
        seat.pick=o;used.set(o.id,j);return true;
      }
    }
    return false;
  }
  for(const place of seats)if(!place.pick)extend(place.j,new Set());
  const count=k=>seats.filter(x=>x.team===k&&x.pick).length;
  const placed=[count(0),count(1)];
  if(placed[0]!==plans[0].filled)throw new Error("Focus allocation regressed");
  // Alternating reachability gives an exact shortage witness: every reachable
  // name has a matched owner in the set. Include all empty seats as roots.
  const cut=new Set(seats.filter(x=>!x.pick));
  const supply=new Set();
  for(const seat of cut)for(const card of seat.list){
    supply.add(names.get(card.id));
    const owner=used.get(card.id);
    if(owner===undefined)throw new Error("A spare is still reachable");
    cut.add(seats[owner]);
  }
  if(cut.size-supply.size!==seats.length-used.size)throw new Error("Inconsistent joint witness");
  const shared=[...names.values()].filter(x=>x.for.size===2);
  const extra=independent-used.size;
  const gap=seats.length-used.size;
  const fix=gap?jointDrills(sides):[];
  return {sides,plans,placed,seats,shared,gap,extra,fix,
    independent,filled:used.size,cut:[...cut],supply:[...supply]};
}

// The shared cost solver minimizes extra practice across the two staffs.
// A name is used only once, so a drill edge can be bought at most once.
export function jointDrills(sides) {
  const n=sides[0].games*5;
  const cols=new Map();
  for(const f of sides)for(const o of f.names)if(!cols.has(o.id))cols.set(o.id,cols.size);
  const stamps=new Int32Array(cols.size),choices=new Int32Array(n*2*cols.size);
  const local=sides.map(f=>{
    const indices=new Map();
    for(const o of f.names){
      const c=cols.get(o.id);
      if(o.status===LOCK)stamps[c]=1;
      indices.set(c,o);
    }
    return indices;
  });
  for(const [k,f] of sides.entries()){
    for(const [c,o] of local[k]){
      const ready=topology(f.ready[o.i],o.status,f.games);
      const allowed=topology(f.practice[o.i],o.status,f.games);
      for(let s=0;s<n;s++){
        const bit=1<<(s<5?s:5+s%5);
        choices[(k*n+s)*cols.size+c]=bit&ready?1:bit&allowed?2:0;
      }
    }
  }
  const result=solveJoint(2*n,choices,stamps);
  const assigned=new Set(result);
  if(assigned.has(-1)||stamps.some((v,i)=>v===1&&!assigned.has(i)))return null;
  const lessons=[];
  for(const [seat,c] of result.entries()){
    if(choices[seat*cols.size+c]!==2)continue;
    const k=Number(seat>=n),f=sides[k],o=local[k].get(c);
    lessons.push({team:f.team,r:seat%5,name:o.name});
  }
  return lessons;
}
