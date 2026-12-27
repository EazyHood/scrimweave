// This oracle works on individual open seats. It neither uses costs nor groups
// future roles together. Empty seats and missing locks are scored separately.
export function oracle(games,ready,status,away=-1) {
  const slots=Array(5*games).fill(-1);
  const ids=Array.from(ready.keys()).filter(i=>status[i]!==3&&i!==away);
  const locks=ids.filter(i=>status[i]===1);
  const open=ids.filter(i=>status[i]!==1);
  const used=new Int32Array(slots.length);
  let epoch=0;
  function place(i) {
    let start=status[i]===2?5:0;
    const end=status[i]===1?5:slots.length;
    for(let s=start;s<end;s++){
      if(used[s]===epoch||!(ready[i] & (1<<(s%5))))continue;
      used[s]=epoch;
      if(slots[s]===-1||place(slots[s])){
        slots[s]=i;
        return true;
      }
    }
    return false;
  }
  let missing=0,filled=0;
  for(const i of locks){
    epoch++;
    if(place(i))filled++;else missing++;
  }
  for(const i of open) {
    if(filled===slots.length)break;
    epoch++;if(place(i))filled++;
  }
  return {slots,filled,missing,complete:filled===slots.length&&missing===0};
}

export function credentials(input) {
  const {games,ready,status,edges}=input;
  if(edges.length>10)throw new Error("Exhaustive oracle only accepts small practice catalogues");
  let best=Infinity,hardened=Infinity,branches=0,attacks=0;
  for(let set=0;set<2**edges.length;set++) {
    const options=ready.slice();let cost=0;branches++;
    for(const [idx,e] of edges.entries())if(set & 1<<idx){cost++;options[e.i]|=1<<e.r;}
    const result=oracle(games,options,status);
    if(!result.complete)continue;
    best=Math.min(best,cost);
    let ok=true;
    for(const i of options.keys()) {
      if(status[i]===1||status[i]===3)continue;
      attacks++;
      if(!oracle(games,options,status,i).complete){ok=false;break;}
    }
    if(ok)hardened=Math.min(hardened,cost);
  }
  return {best,hardened,branches,attacks};
}

export function bruteLoss(input){
  const {games,ready,status}=input;
  const available=Array.from(ready.keys()).filter(i=>status[i]!==3&&status[i]!==1&&ready[i]);
  const removed=status.slice();
  let count=0,least=Infinity;
  for(let subset=0;subset<2**available.length;subset++){
    let k=0;
    for(const [n,v] of available.entries()){
      const takes=subset&1<<n;
      removed[v]=takes?3:status[v];
      if(takes)k++;
    }
    count++;
    if(!oracle(games,ready,removed).complete)least=Math.min(least,k);
  }
  return {least,count};
}

export function rng(seed=7311){
  let a=seed;
  return n=>{a=(Math.imul(1664525,a)+1013904223)>>>0;return Math.floor((a/4294967296)*n);};
}
export function trial(rand,games,n=games*5+rand(7),difficulty=7) {
  const ready=Int32Array.from({length:n},()=>{
    const x=rand(8);
    return x<3?1<<rand(5):x<7?rand(32):31;
  });
  const practice=new Int32Array(n);
  const status=Int32Array.from({length:n},()=>[0,0,0,0,0,0,2,3][rand(8)]);
  const pins=rand(6);
  for(let i=0;i<Math.min(n,pins);i++)status[i]=1;
  const edges=[];
  for(let j=0;j<100&&edges.length<difficulty&&n;j++){
    const i=rand(n),r=rand(5),b=1<<r;
    if(!((ready[i]|practice[i])&b)){
      practice[i]|=b;
      edges.push({i,r,name:String(i)});
    }
  }
  return {games,ready,practice,status,edges};
}
