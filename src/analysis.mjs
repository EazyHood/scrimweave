import { solveSeries } from "./core/reserve.mjs";
import { key, current, over, used, flipTrial, flipLost } from "./series.mjs";

export const FIXED = 0, GAP = 1, THIN = 2, CONFLICT = 3;
export const FREE = 0, LOCK = 1, BAN = 2, OUT = 3;
const mask = r => 1 << r;
const typed = a => Int32Array.from(a);

export function frame(s,t) {
  if(over(s)) return null;
  const club=s.teams[t], previous=used(s), pressure=new Set(s.lost.map(key));
  const byKey=new Map();
  const row = name => {
    const id=key(name);
    if(!byKey.has(id))byKey.set(id,{id,name,ready:0,learn:0,trial:0});
    return byKey.get(id);
  };
  for (const group of ["ready","learn","trial"]) {
    club[group].forEach((pool,r)=>pool.forEach(name=>{row(name)[group]|=mask(r);}));
  }
  for (const {item,j,ban,team} of previous.values()) {
    if (!ban && j===s.log.length-1 && team===t) row(item);
  }
  const names=[...byKey.values()];
  const drafts=s.best-s.log.length+1;
  for (const [i,o] of names.entries()) {
    const a=previous.get(o.id);
    o.i=i;
    o.record=a;
    o.lost=pressure.has(o.id);
    o.status=o.lost?OUT:!a?FREE:a.ban?BAN:a.j===s.log.length-1&&a.team===t?LOCK:OUT;
  }
  const edges=[];
  for(let r=0;r<5;r++) for(const v of club.learn[r]) {
    const o=row(v);
    if(!(o.trial&mask(r))) edges.push({i:o.i,r,name:o.name});
  }
  return {games:drafts, start:s.log.length, total:s.best,team:t,names,edges,
    status:typed(names.map(x=>x.status)),ready:typed(names.map(x=>x.ready|x.trial)),
    practice:typed(names.map(x=>x.learn&~x.trial)),today:current(s)};
}

// Binary wire format is purposely small and deterministic across JVM/JS.
export function decode(games,a){
  const [filled,count,missing,kind,groups,need,have,loss,nNames]=a;
  const end=9+5*games;
  return {filled,count,missing,kind,groups,need,have,loss,complete:!missing&&filled===games*5,
    slots:Array.from(a.subarray(9,end)),members:Array.from(a.subarray(end,end+nNames)),
    exposure:Array.from(a.subarray(end+nNames))};
}
export function run(input,allow=false) {
  return decode(input.games,solveSeries(input.games,input.ready,input.practice,input.status,allow));
}
export function slotRole(i){return i%5;}
export function topology(v,status,games){
  const next=games===1?0:v<<5;
  return status===OUT?0:status===LOCK?v:status===BAN?next:v|next;
}
export function assigned(plan,i,r){
  return plan.slots.some((v,s)=>v===i&&slotRole(s)===r);
}
export function required(input,plan){
  return input.edges.filter(e=>assigned(plan,e.i,e.r));
}
export function withTraining(input,edges){
  const ready=input.ready.slice();
  for(const e of edges)ready[e.i]|=mask(e.r);
  return {...input,ready};
}
export function without(input,i){
  if(input.status[i]===LOCK)throw new Error("An existing pick cannot be lost.");
  const status=input.status.slice(); status[i]=OUT;
  return {...input,status};
}
export const protectedPlan=p=>p.complete && (p.kind===FIXED||p.loss>=2);

function canMend(input,p,e){
  if(p.kind===CONFLICT)return p.members.includes(e.i)&&!(p.groups&mask(e.r));
  const type=input.status[e.i];
  return !(p.groups&topology(input.ready[e.i],type,input.games))
    && Boolean(p.groups&topology(mask(e.r),type,input.games));
}

// A complete starting assignment survives the removal of any unused name.
// Only the at most 25 unsecured names it actually uses need their own backup.
// Take the union of those contingency plans, then prune redundant lessons.
function fallback(input,starter,chosen){
  const bag=new Set(chosen);
  for(const i of starter.slots){
    if(input.status[i]===LOCK)continue;
    const loss=without(input,i);
    if(run(withTraining(loss,bag)).complete)continue;
    const rescue=run(loss,true);
    if(!rescue.complete)throw new Error("Missing recourse in practice catalogue");
    for(const e of required(loss,rescue))bag.add(e);
  }
  let checked=0;
  for(const e of [...bag].reverse()){
    if(checked++>=64)break;
    bag.delete(e);
    if(!protectedPlan(run(withTraining(input,bag))))bag.add(e);
  }
  return [...bag];
}

/*
 * Minimum training for one arbitrary additional loss, with re-assignment after
 * the loss. Each failed Hall set must gain a new neighbour in *any* repair.
 * Branch only on those edges. When the node budget runs out, the returned
 * schedule is still verified, and the UI must say optimality is unproven.
 */
export function insurance(input,base,full,one,{budget=640}={}){
  if(!protectedPlan(full))return null;
  if(protectedPlan(base))return {edges:[],verified:base,exact:true,nodes:0,lower:0};
  const starter=run(withTraining(input,one));
  if(protectedPlan(starter))return {edges:one,verified:starter,exact:true,nodes:0,lower:one.length};
  const upper=fallback(input,starter,one);
  const verified=run(withTraining(input,upper));
  if(!protectedPlan(verified))throw new Error("Invalid fallback");
  let nodes=0,lower=Math.max(one.length,1),answer;
  const bank=input.edges.filter(e=>topology(mask(e.r),input.status[e.i],input.games));
  const priority=new Set(upper);
  bank.sort((a,b)=>Number(priority.has(b))-Number(priority.has(a)));
  const search=(frame,plan,path,cap,seen)=>{
    if(protectedPlan(plan)){
      answer={edges:path,verified:plan,exact:true,nodes,lower:path.length};
      return true;
    }
    if(path.length+Math.max(1,plan.missing,plan.slots.length-plan.filled)>cap)return false;
    const id=path.map(e=>e.i*5+e.r).sort((a,b)=>a-b).join(",");
    if(seen.has(id))return false;
    seen.add(id);
    for (const edge of bank){
      if(!canMend(frame,plan,edge))continue;
      if(nodes>=budget)return true;
      const next=withTraining(frame,[edge]);nodes++;
      if(search(next,run(next),[...path,edge],cap,seen))return true;
    }
    return false;
  };
  // Bound recursion even if a large, adversarial sheet was imported.
  for(;lower<upper.length&&lower<=28;lower++){
    if(search(input,base,[],lower,new Set()))break;
  }
  return answer??{edges:upper,verified,exact:lower===upper.length,nodes,lower};
}
export function examine(input,options) {
  if(!input)return null;
  const base=run(input),full=run(input,true);
  const one=full.complete?required(input,full):null;
  const fixed=one&&run(withTraining(input,one));
  const shield=one&&insurance(input,base,full,one,options);
  return {input,base,full,one,fixed,shield};
}
export function simulate(sheet,t,kind){
  const {one,shield,base}=examine(frame(sheet,t));
  if(kind==="loss"){
    const f=frame(sheet,t);
    for(const i of base.exposure)flipLost(sheet,f.names[i].name);
    return;
  }
  const bundle=kind==="shield"?shield.edges:one;
  for(const e of bundle)flipTrial(sheet,t,e.r,e.name);
}
export const countTrial=team=>team.trial.flat().length;
export function cellsForMask(groups,games){
  const out=[];
  for(let i=0;i<games*5;i++)if(groups & mask(i<5?i:5+i%5))out.push(i);
  return out;
}
