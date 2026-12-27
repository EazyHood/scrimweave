import {run} from "../src/analysis.mjs";
import {pivots} from "../src/pivots.mjs";
import {rng,trial} from "../test/oracle.mjs";
import {checkResponses} from "../test/path-oracle.mjs";
const rand=rng(91524);
const summary=[];
for(let games=1;games<=5;games++){
  const stats={games,generated:0,full:0,losses:0,filled:0,uncovered:0,maxChain:0,checkedMinimum:0};
  for(let i=0;i<2000;i++){
    const f=trial(rand,games,5*games+rand(games<3?4:11),0);
    const p=run(f),rows=pivots(f,p);
    const exact=games<=2;
    checkResponses(f,p,rows,exact);
    stats.generated++;
    stats.full+=Number(p.complete);
    stats.losses+=rows.length;
    if(exact)stats.checkedMinimum+=rows.length;
    for(const r of rows){
      if(r.route){
        stats.filled++;
        stats.maxChain=Math.max(stats.maxChain,r.route.length);
      }else stats.uncovered++;
    }
  }
  summary.push(stats);
}
console.log(JSON.stringify({seed:91524,summary},null,2));
