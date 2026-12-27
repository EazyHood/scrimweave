import { LOCK, topology, FIXED } from "./analysis.mjs";

// A response is an alternating path from the vacancy to an unused pick.
// Each step changes exactly one slot. A feasible reassignment differs from the
// old matching by disjoint paths and cycles. Only the path containing the
// removed name is needed. Breadth-first search finds a path with as few
// changes as possible and preserves every other slot (including locked picks
// outside the path). Locks inside the path still play in the current game.
export function pivots(input, plan) {
  if(!plan.complete || plan.kind===FIXED)return [];
  const {slots}=plan;
  const seat = new Int32Array(input.ready.length).fill(-1);
  slots.forEach((i,s)=>{seat[i]=s;});
  const can=slots.map((_,s)=>{
    const bit=1<<(s<5?s:s%5+5);
    const choices=[];
    input.ready.forEach((mask,i)=>{
      if(bit & topology(mask,input.status[i],input.games))choices.push(i);
    });
    return choices;
  });
  const playbook=[];
  for(const [start,absent] of slots.entries()){
    if(input.status[absent]===LOCK)continue;
    const previous=new Int32Array(slots.length).fill(-1);
    previous[start]=start;
    const queue=[start];
    let route=null;
    for(let k=0;k<queue.length && !route;k++){
      const s=queue[k];
      for(const i of can[s]){
        if(i===absent)continue;
        const donor=seat[i];
        if(donor<0){
          route=[];
          let at=s, next=i;
          for(;;){
            route.push({slot:at,from:slots[at],to:next});
            if(at===start)break;
            next=slots[at];
            at=previous[at];
          }
          route.reverse();
          break;
        }
        if(previous[donor]===-1){
          previous[donor]=s;
          queue.push(donor);
        }
      }
    }
    playbook.push({absent,start,route});
  }
  return playbook;
}
