import {action, current, over, key, used, play, sheetOf, fork, issue} from "./series.mjs";
import {frame, run, required} from "./analysis.mjs";

// A logged ban belongs to the team that made it, even when blue side and
// first selection diverge. Empty turns are unknown. Keep both ban phases so
// a coach can distinguish repetition from a shift toward an earlier ban.
export function banLog(s,focus){
  if(focus!==0 && focus!==1) throw issue("format");
  const sightings=new Map(),rows=[];
  let skipped=0;
  for(const [j,g] of s.log.entries()){
    if(g.winner===null)continue;
    const row={j,early:[],late:[]};
    for(const [i,name] of g.moves.entries()){
      const move=action(g,i);
      if(!move.ban || move.team===focus)continue;
      const opening=move.phase===0;
      (opening?row.early:row.late).push(name);
      if(name===null){skipped++;continue;}
      const id=key(name);
      if(!sightings.has(id))sightings.set(id,{name,seen:[]});
      sightings.get(id).seen.push({j,opening,turn:i+1});
    }
    rows.push(row);
  }
  const repeated=Array.from(sightings.values()).filter(x=>x.seen.length>1)
    .sort((a,b)=>b.seen.length-a.seen.length);
  return {rows,repeated,skipped};
}

// Apply the opponent's first three bans in their original order. The other
// team's turns stay blank. No extra bans are invented to complete a row.
function replay(s,focus,row){
  const draft=structuredClone(s);
  let k=0;
  while(action(current(draft))?.phase===0){
    const move=action(current(draft));
    play(draft,move.team===focus?null:row.early[k++]);
  }
  return draft;
}
export function previewOpening(s,focus,row){
  if(over(s))return {reason:"done"};
  if(current(s).moves.length)return {reason:"started"};
  if(row.early.length!==3||row.early.some(n=>!n))return {reason:"unknown"};
  const unavailable=new Set([...used(s).keys(),...s.lost.map(key)]);
  const missing=row.early.filter(n=>unavailable.has(key(n)));
  if(missing.length)return {reason:"spent",missing};
  const draft=replay(s,focus,row),input=frame(draft,focus),plan=run(input);
  const full=plan.complete?plan:run(input,true);
  return {draft,plan,drills:full.complete?required(input,full):null};
}
export function copyOpening(book,focus,index,title){
  const s=sheetOf(book);
  const row=banLog(s,focus).rows.find(x=>x.j===index);
  if(!row)throw issue("noAction");
  const preview=previewOpening(s,focus,row);
  if(preview.reason)throw issue("noAction");
  fork(book,title);
  current(sheetOf(book)).moves=current(preview.draft).moves;
}
