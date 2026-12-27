// Fuzz loop for the plan logic: random ticks, unticks, video ticks and day changes, checking rules after every step.
// Run: node _tools/test/fuzz.js [runs=300] [seed=1]
// On a failure it prints the rule, then the shortest step list that still breaks it (each step is needed).
const path=require("path"), P=require(path.join(__dirname,"..","..","today","plan.js"));
const RUNS=+process.argv[2]||300, SEED=+process.argv[3]||1, STEPS=60;
const rng=seed=>()=>((seed=Math.imul(seed^seed>>>15,seed|1)+0x6d2b79f5|0)>>>0)/2**32;
const ids=Object.keys(P.T), vidIds=Object.keys(P.VIDS);
const snap=s=>JSON.stringify(ids.map(i=>P.dates(s,i)));

// A step list is data, so a failure can be replayed and shrunk.
function makeSteps(r){
  const out=[]; let day=P.START;
  for(let i=0;i<STEPS;i++){const k=r();
    if(k<.15){day=P.add(day,1+Math.floor(r()*3)); out.push(["day",day]);}
    else if(k<.55) out.push(["block",Math.floor(r()*6)]);
    else if(k<.85){const id=vidIds[Math.floor(r()*vidIds.length)]; out.push(["video",id,Math.floor(r()*P.VIDS[id].length),r()<.7]);}
    else out.push(["topic",ids[Math.floor(r()*ids.length)],r()<.6]);}
  return out;
}
// Runs steps, checking rules after each. Returns null, or the broken rule.
function run(steps){
  const s=P.blank(), mem={}; let today=P.START;
  const fail=m=>m;
  for(const st of steps){
    const ahead0=Object.fromEntries(P.schedule(s,today).goals.map(g=>[g.id,g.ahead]));
    let touched=null;
    if(st[0]==="day") today=st[1];
    else if(st[0]==="block"){
      const bs=P.schedule(s,today).days[0].blocks.filter(b=>b.parts.length), b=bs[st[1]%Math.max(1,bs.length)]; if(!b) continue;
      const before=snap(s), was=b.done; touched=new Set(b.parts.map(p=>P.T[p.x.id].lane));
      P.toggle(s,b,today,mem);
      const now=P.schedule(s,today).days[0].blocks.find(x=>x.key===b.key);
      if(!now) return fail(`block ${b.key} vanished after ticking it`);
      if(now.done===was) return fail(`block ${b.key} (${P.title(b)}) still ${was?"ticked":"unticked"} after a tap`);
      P.toggle(s,now,today,mem);
      // Tick then untick is a round trip. Untick then tick re-ticks the block, but later parts of its topics stay off (progress is a count per topic).
      if(!was&&snap(s)!==before) return fail(`ticking and unticking block ${b.key} (${P.title(b)}) changed progress`);
      if(was&&!P.schedule(s,today).days[0].blocks.find(x=>x.key===b.key)?.done) return fail(`block ${b.key} (${P.title(b)}) didn't tick again`);
      P.toggle(s,P.schedule(s,today).days[0].blocks.find(x=>x.key===b.key),today,mem);
    }
    else if(st[0]==="video"){const [,id,i,on]=st, before=snap(s), was=P.videoOn(s,id,i); touched=new Set([P.T[id].lane]);
      if(on===was) continue; P.tapVideo(s,id,i,on,today,mem); // as the page does, with its memory of what to put back
      if(!on){P.tapVideo(s,id,i,true,today,mem); P.tapVideo(s,id,i,false,today,mem);} // off, on, off: settles the same
      else {const after=snap(s); P.tapVideo(s,id,i,false,today,mem); if(snap(s)!==before) return fail(`video ${id}:${i} on and off again changed progress`); P.tapVideo(s,id,i,true,today,mem); if(snap(s)!==after) return fail(`video ${id}:${i} on, off, on settled differently`);}}
    else if(st[0]==="topic"){const [,id,on]=st; touched=new Set([P.T[id].lane]);
      if(on) (P.VIDS[id]||[]).forEach((_,j)=>P.tickVideo(s,id,j,true,today)); // as the page's topic box does
      P.setDone(s,id,on?P.T[id].n:0,today); delete mem[id]; delete mem.block;}
    // rules
    let r; try{r=P.schedule(s,today);}catch(e){return fail("schedule threw: "+e.message);}
    for(const id of ids){const x=P.T[id], w=r.when[id], a=P.dates(s,id);
      if(a.length>x.n) return fail(`${id} has ${a.length} of ${x.n} pieces`);
      if(w.all&&P.VIDS[id]&&P.videosDone(s,id)<P.VIDS[id].length) return fail(`${id} finished with videos left`);
      if(x.tcs&&!!s.tcs[id]!==w.all) return fail(`${id}: /tcs says ${s.tcs[id]?"done":"not done"}, /today says ${w.all?"done":"not done"}`);
      const left=x.n-a.length, planned=r.days.flatMap(d=>d.blocks.flatMap(b=>b.parts)).filter(p=>p.x.id===id&&!p.done).length; // every piece not done is planned once, or missed (Aptitude only)
      if(w.missed&&P.LANES[x.lane].goal!=="tcs") return fail(`${id}: ${w.missed} pieces missed outside Aptitude`);
      if(left!==planned+w.missed) return fail(`${id}: ${left} pieces left but ${planned} planned and ${w.missed} missed`);}
    if(touched) for(const g of r.goals){const lanes=Object.entries(P.LANES).filter(([,L])=>L.goal===g.id).map(([k])=>k);
      if(!lanes.some(l=>touched.has(l))&&Math.abs(g.ahead-ahead0[g.id])>1e-9) return fail(`${st.join(" ")} moved ${g.id}'s label`);}
  }
  return null;
}
// Shortest failing list: drop steps one at a time while the same rule still breaks.
function shrink(steps,why){
  const key=m=>m.replace(/\d{4}-\d\d-\d\d@[\d.]+|[a-z]\d+(:\d+)?/g,"#");
  let cur=steps;
  for(let changed=true;changed;){changed=false;
    for(let i=0;i<cur.length;i++){const t=[...cur.slice(0,i),...cur.slice(i+1)], m=run(t); if(m&&key(m)===key(why)){cur=t; changed=true; break;}}}
  return cur;
}
const seen=new Map();
for(let n=0;n<RUNS;n++){const steps=makeSteps(rng(SEED*100003+n)), why=run(steps); if(!why) continue;
  const k=why.replace(/\d{4}-\d\d-\d\d@[\d.]+|[a-z]+\d+(:\d+)?|\([^)]*\)/g,"#"); if(seen.has(k)) {seen.get(k).n++; continue;}
  seen.set(k,{why,steps:shrink(steps,why),n:1});}
if(!seen.size){console.log(`FUZZ OK (${RUNS} runs)`); process.exit(0);}
for(const {why,steps,n} of seen.values()) console.log(`✗ ${why}   [${n} runs]\n   steps: ${JSON.stringify(steps)}`);
process.exit(1);
