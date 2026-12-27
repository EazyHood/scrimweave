import {mockScrim,testBoth} from "../test/two-sided.mjs";
import {rng} from "../test/oracle.mjs";
const seed=90210,random=rng(seed);
const stats={seed,sheets:0,checked:0,locked:0,lockedRepair:0,collision:0,repair:0,full:0,subsets:0};
for(let i=0;i<2600;i++){
  const large=i>=2300;
  const s=mockScrim(random,large);
  stats.sheets++;
  for(const t of [0,1]){
    const x=testBoth(s,t,!large&&t===0);
    stats.checked++;
    for(const key of ["locked","lockedRepair","collision","repair","full"])if(x[key])stats[key]++;
    stats.subsets+=x.count;
  }
}
console.log(JSON.stringify(stats,null,2));
