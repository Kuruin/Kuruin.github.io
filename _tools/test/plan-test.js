// Plan logic tests. Run: node _tools/test/plan-test.js  (prints lines ending in OK; throws on the first failure)
const path=require("path"), root=path.join(__dirname,"..","..");
const P=require(path.join(root,"today","plan.js")), A=require("assert");
const fs=require("fs"), tcs=fs.readFileSync(path.join(root,"tcs","index.html"),"utf8");
console.log("planned",P.planned);
const eta=(s,d)=>P.schedule(s,d).goals.map(g=>g.id+" "+g.eta).join(" | ");
// ids exist on /tcs
const ids=new Set([...tcs.matchAll(/\["([nravco]\d+)"/g)].map(m=>m[1])), mine=Object.values(P.T).filter(x=>x.tcs).map(x=>x.id);
A(mine.every(i=>ids.has(i))); console.log("on /tcs, not scheduled:",[...ids].filter(i=>!mine.includes(i)).join());
A.equal(Object.keys(P.T).length,Object.values(P.LANES).reduce((a,L)=>a+L.topics.length,0));
// first day + a Saturday, a Sunday, after TCS
const s0=P.schedule(P.blank(),P.START);
for(const d of ["2026-12-17","2026-12-19","2026-12-20","2027-01-07","2027-01-15","2027-01-16","2027-01-17","2027-01-28"]){const x=s0.days.find(y=>y.day===d); console.log(d); x?.blocks.forEach(b=>console.log("   ",P.time(b),P.label(b),"|",P.title(b),"|",P.part(b)));}
console.log("last day",s0.days.at(-1).day);
for(const l of ["num","rea"]) console.log(l,P.LANES[l].topics.map(x=>x.id+" "+s0.when[x.id].from.slice(5)+">"+s0.when[x.id].to.slice(5)).join(", "));
// do everything every day -> dates never move
let s=P.blank(),d=P.START,n=0; while(true){const r=P.schedule(s,d); if(r.goals.every(g=>g.blocksDone>=g.blocks-1e-9))break; for(const g of r.goals) A.equal(g.eta,P.planned[g.id],d+g.id); const before=JSON.stringify(s);
  for(const i of r.days[0].blocks.keys()){const b=P.schedule(s,d).days[0].blocks[i]; A(!b.done); P.toggle(s,b,d); const b2=P.schedule(s,d).days[0].blocks[i]; A(b2.done); A.equal(P.title(b2),P.title(b));}
  if(n===3){const keep=JSON.stringify(s); for(const b of P.schedule(s,d).days[0].blocks) P.toggle(s,b,d); A.deepEqual(P.schedule(s,d).days[0].blocks.map(b=>b.done),P.schedule(s,d).days[0].blocks.map(()=>false)); A.equal(JSON.stringify(P.schedule(s,d).goals),JSON.stringify(P.schedule(JSON.parse(before),d).goals)); s=JSON.parse(keep);}
  d=P.add(d,1); if(++n>200) throw "loop";}
console.log("perfect run ends",P.add(d,-1),"tcs ticks",Object.keys(s.tcs).length);
// miss whole days
console.log("missed 3 days:",eta(P.blank(),P.add(P.START,3)));
// miss only numerical on day 1
s=P.blank(); for(const b of P.schedule(s,P.START).days[0].blocks) if(b.lane!=="num") P.toggle(s,P.schedule(s,P.START).days[0].blocks.find(x=>x.key===b.key),P.START); console.log("missed num on day 1:",eta(s,P.add(P.START,1)));
// ticked on /tcs
s=P.blank(); s.tcs.n1="2026-12-16"; let r=P.schedule(s,P.START); A(r.when.n1.all); A.equal(P.title(r.days[0].blocks[0]),"Percentage"); P.setDone(s,"n1",1,P.START); A(!s.tcs.n1); A.equal(P.dates(s,"n1").length,1);
// finish two-part topic today: both in today's block
s=P.blank(); P.setDone(s,"n1",6,P.START); r=P.schedule(s,P.START); A.equal(r.days[0].blocks[0].parts.length,6); A(r.days[0].blocks[0].done); console.log("ahead:",eta(s,P.START));
// junk saved data
for(const j of [{p:{n1:"x",zz:[1]},x:{},tcs:{n2:5}},{p:{n1:[null,"2026-12-17","a"]},x:{},tcs:{}}]) P.schedule(j,P.START);
console.log("2 Jan start of nothing:",eta(P.blank(),"2027-03-01"));  console.log("sb blocks",P.LANES.sb.topics.reduce((a,x)=>a+x.n,0));
let t0=Date.now(); for(let i=0;i<50;i++)P.schedule(P.blank(),P.START); console.log("ms per run",(Date.now()-t0)/50);
console.log("OK");
const at=(s)=>new Date(s); A.equal(P.dayOf(at("2026-12-18T01:20")),"2026-12-17"); A.equal(P.dayOf(at("2026-12-18T04:00")),"2026-12-18"); A.equal(P.dayOf(at("2027-01-01T00:30")),"2026-12-31");
for(const [w,k] of [["2026-12-17T10:30","num"],["2026-12-17T13:30",""],["2026-12-17T19:30","sb"],["2026-12-17T23:59","rea"],["2026-12-18T00:29","rea"],["2026-12-18T00:30","ver"],["2026-12-18T01:30",""],["2026-12-19T22:40","stock"],["2026-12-20T17:30","dsa"],["2026-12-20T18:30",""],["2026-12-20T20:00","dsa"]]){const n=at(w),b=P.schedule(P.blank(),P.dayOf(n)).days[0].blocks.filter(b=>P.isNow(b,n)).map(b=>b.lane).join(); A.equal(b,k,w+" "+b);}
// no two blocks overlap on any day
for(const d of P.schedule(P.blank(),P.START).days){const s=d.blocks.flatMap(b=>[[b.at,b.to],...(b.also?[b.also]:[])]).sort((a,b)=>a[0]-b[0]); s.forEach((x,i)=>i&&A(x[0]>=s[i-1][1],d.day));}
console.log("TIMES OK");
for(const d of ["2026-12-19","2026-12-20","2027-02-06","2027-02-07","2027-12-25","2028-07-02"]) A.equal(P.schedule(P.blank(),d).days[0].blocks.filter(b=>b.lane==="stock").length,1,d);
A.equal(P.schedule(P.blank(),"2027-02-05").days[0].blocks.filter(b=>b.lane==="stock").length,0); console.log("STOCK OK");

const sb=P.LANES.sb.topics; for(const x of sb) console.log(x.id,x.n,P.video(x).range,Math.round((x.to-x.from)/60)+"m",x.name);
sb.forEach((x,i)=>{A(x.to>x.from); if(i) A(x.from>=sb[i-1].to);}); A.equal(P.video(P.T.j3,0,0).range.split("–")[1],P.video(P.T.j3,1,1).range.split("–")[0]);
const ms=[...P.LANES.sb.topics,...P.LANES.more.topics].sort((a,b)=>a.from-b.from); let e=0; for(const x of ms){if(x.from!==e) console.log("GAP",e,x.from,x.name); e=x.to;} console.log("video covered to",e/3600);
const w=P.schedule(P.blank(),P.START).when; for(const x of P.LANES.more.topics) console.log(x.id,x.n,w[x.id].from,w[x.id].to,P.video(x).range,x.name); console.log("ALL OK");

// old ticks keep their share; a finished topic stays finished; upgrading twice changes nothing
{const u=P.upgrade({n2:["2026-12-18"],r2:["2026-12-18"],d1:["2026-12-18"]}); A.equal(u.n2.length,Math.floor(P.T.n2.n/2)); A.equal(u.r2.length,P.T.r2.n); A.equal(u.d1.length,Math.floor(P.T.d1.n/2)); A.deepEqual(P.upgrade(u),u);}
// every TCS piece is 30 minutes: pieces x size x block hours = half an hour
for(const [k,h] of [["num",3],["rea",2],["ver",1]]) for(const x of P.LANES[k].topics) A(Math.abs(x.size*h-.5)<1e-9,x.id);
// no block holds more than it has room for
for(const d of P.schedule(P.blank(),P.START).days) for(const b of d.blocks) A(b.parts.reduce((a,p)=>a+p.x.size,0)<=({num:1,rea:1,ver:1,dsa:1,sb:2,more:2}[b.lane]??0)+1e-9,d.day+b.key);
console.log("SPLIT OK");
// video ticks: count as done time, never finish a topic, untick puts it back, a block ticked on top keeps its pieces
{const s=P.blank(); for(const i of P.VIDS.n1.keys()) P.tickVideo(s,"n1",i,true,P.START); A.equal(P.dates(s,"n1").length,P.T.n1.n-1); A(!P.schedule(s,P.START).when.n1.all);
 for(const i of P.VIDS.n1.keys()) P.tickVideo(s,"n1",i,false,P.START); A.equal(P.dates(s,"n1").length,0); A.deepEqual(s.w,{});
 P.tickVideo(s,"d4",0,true,P.START); A(P.dates(s,"d4").length<=P.T.d4.n-1);
 P.tickVideo(s,"n1",0,true,P.START); const k=P.dates(s,"n1").length; A(k>0); const b=P.schedule(s,P.START).days[0].blocks.find(b=>b.lane==="num"); A(!b.done); P.toggle(s,b,P.START); A(P.schedule(s,P.START).days[0].blocks.find(b=>b.lane==="num").done);
 P.toggle(s,P.schedule(s,P.START).days[0].blocks.find(b=>b.lane==="num"),P.START); A.equal(P.dates(s,"n1").length,k,"untick block falls back to video credit");
 s.w={n1:{99:"2026-12-18",x:"junk",0:"bad"},zz:{0:"2026-12-18"}}; A.equal(P.dates(s,"n1").length,0); P.schedule(s,P.START);
 for(const id in P.VIDS) A(P.T[id],"videos for unknown topic "+id);
 console.log("VIDEOS OK");}
// a topic with videos is finished only when every video is ticked; a /tcs tick counts them all
{const s=P.blank(); P.setDone(s,"d1",P.T.d1.n,P.START); A(!P.schedule(s,P.START).when.d1.all,"blocks alone don't finish a topic with videos");
 A.equal(P.dates(s,"d1").length,P.T.d1.n,"the time still counts as done");
 for(const i of P.VIDS.d1.keys()) P.tickVideo(s,"d1",i,true,P.START); A(P.schedule(s,P.START).when.d1.all,"all videos ticked finishes it");
 const t=P.blank(); t.tcs.n2="2026-12-19"; A(P.schedule(t,P.START).when.n2.all); A(P.videoOn(t,"n2",0)); A.equal(P.videosDone(t,"n2"),P.VIDS.n2.length);
 const c=P.blank(); P.setDone(c,"c5",P.T.c5.n,P.START); A(P.schedule(c,P.START).when.c5.all,"topics without videos finish on their blocks");
 console.log("WAIT OK");}
// a TCS topic's last block doesn't tick it on /tcs while videos are left
{const s=P.blank(); P.setDone(s,"v1",P.T.v1.n,P.START); A(!s.tcs.v1); A.equal(P.dates(s,"v1").length,P.T.v1.n); A(!P.schedule(s,P.START).when.v1.all);
 P.tickVideo(s,"v1",0,true,P.START); P.setDone(s,"v1",P.T.v1.n,P.START); A(s.tcs.v1); A(P.schedule(s,P.START).when.v1.all);
 delete s.tcs.v1; A.equal(P.dates(s,"v1").length,P.T.v1.n-1,"unticked on /tcs reopens it"); console.log("TCS WAIT OK");}
// each subject's label counts only its own ticks against the day-1 plan
{const day=P.add(P.START,1), ah=s=>Object.fromEntries(P.schedule(s,day).goals.map(g=>[g.id,g.ahead]));
 const s=P.blank(), a0=ah(s); A(a0.dsa<0&&a0.sb<0,"nothing done on day 1: behind");
 const sb=Object.values(P.T).filter(x=>x.lane==="sb"); for(let i=0;i<3;i++) P.setDone(s,sb[i].id,sb[i].n,day);
 const a1=ah(s); A(a1.sb>0,"extra Spring Boot: ahead"); A.equal(a1.dsa,a0.dsa,"Spring Boot doesn't move DSA"); A.equal(a1.tcs,a0.tcs);
 const t=P.blank(); for(const b of P.schedule(t,P.START).days[0].blocks) P.toggle(t,b,P.START);
 for(const b of P.schedule(t,day).days[0].blocks) P.toggle(t,P.schedule(t,day).days[0].blocks.find(x=>x.key===b.key),day);
 A(Object.values(ah(t)).every(v=>Math.abs(v)<1e-9),"doing exactly the plan: on time");
 console.log("AHEAD OK");}
// regressions from the fuzz loop (_tools/test/fuzz.js)
{const day="2026-12-20", blk=s=>P.schedule(s,day).days[0].blocks.find(b=>b.at===17);
 // 1. ticking then unticking a block, with a video of it ticked in between, goes back to where it was
 const s=P.blank(); P.toggle(s,blk(s),day); P.tickVideo(s,"d13",2,true,day); const before=JSON.stringify(Object.keys(P.T).map(i=>P.dates(s,i)));
 P.toggle(s,blk(s),day); P.toggle(s,blk(s),day); A.equal(JSON.stringify(Object.keys(P.T).map(i=>P.dates(s,i))),before,"block tick and untick is a round trip");
 // 2. a topic finished early today (videos and all) doesn't take over today's block: the block keeps its planned topic, and one tap flips it
 const t=P.blank(), d2="2026-12-30", rb=()=>P.schedule(t,d2).days[0].blocks.find(b=>b.lane==="rea");
 const planned=rb().parts.map(p=>p.x.id+p.i).join(); (P.VIDS.r8||[]).forEach((_,j)=>P.tickVideo(t,"r8",j,true,d2)); P.setDone(t,"r8",P.T.r8.n,d2);
 A(rb().parts.filter(p=>!p.done).map(p=>p.x.id+p.i).join()===planned&&!rb().done,"planned pieces stay in the block");
 for(const want of [true,false,true]){P.toggle(t,rb(),d2); A.equal(rb().done,want,"one tap flips the block");}
 // 3. a topic ticked in "Everything to cover" shows with today's block, and ticking and unticking the block leaves it ticked
 const v=P.blank(), d0=P.START, sbb=()=>P.schedule(v,d0).days[0].blocks.find(b=>b.at===19.5); P.setDone(v,"j8",P.T.j8.n,d0);
 P.toggle(v,sbb(),d0); P.toggle(v,sbb(),d0); A.equal(P.dates(v,"j8").length,P.T.j8.n,"block untick keeps a topic ticked elsewhere"); A(!sbb().done);
 // 4. a block whose topic has every video ticked unticks in one tap, and its videos go with it
 const z=P.blank(), rz=()=>P.schedule(z,d0).days[0].blocks.find(b=>b.lane==="rea"); P.VIDS.r1.forEach((_,j)=>P.tickVideo(z,"r1",j,true,d0)); P.setDone(z,"r1",P.T.r1.n,d0);
 A(rz().done); P.toggle(z,rz(),d0); A(!rz().done,"one tap unticks a block covered by videos"); P.toggle(z,rz(),d0); A(rz().done,"and ticks it again");
 // 5. a block ticked by mistake and unticked straight after leaves a topic finished by its video as it was
 const m=P.blank(), mem={}, d5="2026-12-29", rb5=()=>P.schedule(m,d5).days[0].blocks.find(b=>b.lane==="rea"), ids5=()=>JSON.stringify(Object.keys(P.T).map(i=>P.dates(m,i)));
 const first=rb5().parts[0].x.id; const other=rb5().parts.map(p=>p.x.id).find(i=>i!==first&&P.VIDS[i]); if(other){P.VIDS[other].forEach((_,j)=>P.tapVideo(m,other,j,true,d5,mem));
 const b5=ids5(); P.toggle(m,rb5(),d5,mem); P.toggle(m,rb5(),d5,mem); A.equal(ids5(),b5,"untick straight after a tick puts it back"); A(m.tcs[other]);}
 // 6. ticking a topic's last video when every part was already ticked keeps the parts' dates
 const q6=P.blank(), m6={}; P.setDone(q6,"v1",P.T.v1.n,P.START); const d6=JSON.stringify(P.dates(q6,"v1")); P.tapVideo(q6,"v1",0,true,"2027-01-17",m6);
 A.equal(JSON.stringify(P.dates(q6,"v1")),d6,"dates kept"); A.equal(q6.tcs.v1,P.START);
 console.log("FUZZ REGRESSIONS OK");}

// Restart: clears every Aptitude tick (Numerical, Reasoning, Verbal) and makes the restart day Aptitude's Day 1.
// Other goals keep their ticks and their Day 1; TCS coding (c topics, under DSA) and one-off blocks are left alone.
{const s=P.blank(), d="2027-01-05";
 P.setDone(s,"n2",P.T.n2.n,P.START); P.tickVideo(s,"n3",0,true,P.START); s.tcs.r3=P.START; P.setDone(s,"d4",1,P.START); P.setDone(s,"k1",1,P.START); s.tcs.c5=P.START; s.x["2026-12-18@22.5"]=1;
 const dsaBefore=P.schedule(s,d).goals.find(g=>g.id==="dsa").ahead;
 P.restart(s,"tcs",d);
 for(const k of ["num","rea","ver"]) for(const x of P.LANES[k].topics){A.equal(P.dates(s,x.id).length,0,x.id); A(!s.w[x.id],x.id); A(!s.tcs[x.id],x.id);}
 A.equal(P.dates(s,"d4").length,1); A.equal(P.dates(s,"k1").length,1); A.equal(s.tcs.c5,P.START); A.equal(s.x["2026-12-18@22.5"],1);
 A.equal(P.day1(s,"tcs"),d); A.equal(P.day1(s,"dsa"),P.START);
 const g=P.schedule(s,d).goals; A.equal(g.find(g=>g.id==="tcs").ahead,0,"on time on the restart day"); A.equal(g.find(g=>g.id==="dsa").ahead,dsaBefore,"DSA's label doesn't move");
 // the next day, nothing done: behind by exactly what the restart-day plan had for that day
 const plan=P.schedule(P.blank(),d,"base").days[0].blocks.filter(b=>["num","rea","ver"].includes(b.lane)).reduce((a,b)=>a+b.parts.reduce((a,p)=>a+p.x.h,0),0);
 A.equal(P.schedule(s,P.add(d,1)).goals.find(g=>g.id==="tcs").ahead,-plan);
 // doing the restart day's Aptitude blocks keeps it on time
 const s2=JSON.parse(JSON.stringify(s)); for(const b of P.schedule(s2,d).days[0].blocks.filter(b=>["num","rea","ver"].includes(b.lane))) P.toggle(s2,P.schedule(s2,d).days[0].blocks.find(x=>x.key===b.key),d);
 A.equal(P.schedule(s2,P.add(d,1)).goals.find(g=>g.id==="tcs").ahead,0);
 // a Day 1 that isn't a date, or is before the plan's start, counts as the start
 A.equal(P.day1({...P.blank(),d:{tcs:"junk"}},"tcs"),P.START); A.equal(P.day1({...P.blank(),d:{tcs:"2026-01-01"}},"tcs"),P.START);
 // restarting twice moves Day 1 again
 P.restart(s,"tcs",P.add(d,3)); A.equal(P.day1(s,"tcs"),P.add(d,3));
 console.log("RESTART OK");}

// Missed parts: an Aptitude part whose day in the Day 1 plan has passed undone drops out of the plan.
// The next topic starts on its own day, so Aptitude's dates only ever move earlier. DSA, Spring Boot and Java extras still wait.
{const APT=["num","rea","ver"], base=P.schedule(P.blank(),P.START,true), at=day=>base.days.find(x=>x.day===day);
 const key=b=>b.parts.map(p=>p.x.id).join(); // which topics, and how many parts of each
 for(const d of [P.add(P.START,1),P.add(P.START,5),P.add(P.START,13)]){
   const r=P.schedule(P.blank(),d);
   // nothing done: today's Aptitude blocks are exactly what the Day 1 plan had for today
   for(const l of APT){const now=r.days[0].blocks.find(b=>b.lane===l), then=at(d).blocks.find(b=>b.lane===l); A.equal(now&&key(now),then&&key(then),d+" "+l);}
   // and the dates never move later
   A.equal(r.goals.find(g=>g.id==="tcs").eta,P.planned.tcs,d);
   for(const l of APT) for(const x of P.LANES[l].topics){const w=r.when[x.id], late=base.days.filter(y=>y.day<d).flatMap(y=>y.blocks.flatMap(b=>b.parts)).filter(p=>p.x.id===x.id).length;
     A.equal(w.missed,late,d+" "+x.id+" missed"); if(w.missed) A(w.to,x.id+" has a date");}
   // DSA waits: its first lesson is still first
   A.equal(r.days[0].blocks.find(b=>b.lane==="dsa").parts[0].x.id,"d1",d);
 }
 // done parts are never missed; ticking a missed topic finishes it
 {const s=P.blank(), d=P.add(P.START,5); P.setDone(s,"n1",2,P.START);
  const r=P.schedule(s,d); A.equal(r.when.n1.missed,P.T.n1.n-2-r.days.flatMap(x=>x.blocks.flatMap(b=>b.parts)).filter(p=>p.x.id==="n1"&&!p.done).length);
  P.setDone(s,"n1",P.T.n1.n,d); const r2=P.schedule(s,d); A.equal(r2.when.n1.missed,0); A(r2.when.n1.done===P.T.n1.n);}
 // finishing early still pulls the next topic forward
 {const s=P.blank(); P.setDone(s,"n1",P.T.n1.n,P.START); const b=P.schedule(s,P.add(P.START,1)).days[0].blocks.find(b=>b.lane==="num"); A.equal(b.parts[0].x.id,"n2");}
 // after a restart, missed parts count from the new Day 1
 {const s=P.blank(), d=P.add(P.START,10); P.restart(s,"tcs",d); const r=P.schedule(s,d); for(const l of APT) for(const x of P.LANES[l].topics) A.equal(r.when[x.id].missed,0,x.id);
  A.equal(P.schedule(s,P.add(d,2)).goals.find(g=>g.id==="tcs").eta,P.schedule(P.blank(),d,"base").goals.find(g=>g.id==="tcs").eta);}
 // fuzz finds: ticking a block on a day with missed parts before it, and catching up a missed topic, both keep one tap flipping the block
 for(const [d,steps] of [["2027-01-02",[]],["2026-12-29",[["toggle",4],["video","o3",0]]],["2026-12-31",[["topic","o6"],["video","o3",0]]]]){const s=P.blank(),mem={}, bs=()=>P.schedule(s,d).days[0].blocks.filter(b=>b.parts.length);
   for(const st of steps) st[0]==="toggle"?P.toggle(s,bs()[st[1]],d,mem):st[0]==="topic"?(P.VIDS[st[1]].forEach((_,j)=>P.tickVideo(s,st[1],j,true,d)),P.setDone(s,st[1],P.T[st[1]].n,d)):P.tapVideo(s,st[1],st[2],true,d,mem);
   for(const i of bs().keys()){const b=bs()[i], was=b.done; P.toggle(s,b,d,mem); A.notEqual(bs()[i].done,was,d+" "+b.key); P.toggle(s,bs()[i],d,mem); A.equal(bs()[i].done,was,d+" "+b.key+" back");}}
 // catching up a missed topic shows as extra work, so today's planned topic keeps its block
 {const s=P.blank(), d="2026-12-29"; const own=P.schedule(s,d).days[0].blocks.find(b=>b.lane==="ver"); P.setDone(s,"o3",P.T.o3.n,d);
  const b=P.schedule(s,d).days[0].blocks.find(b=>b.lane==="ver"); A.deepEqual(b.parts.filter(p=>!p.extra).map(p=>p.x.id),own.parts.map(p=>p.x.id)); A(b.parts.some(p=>p.extra&&p.x.id==="o3"));}
 console.log("MISSED OK");}

// Start again: every tick goes, here and on /tcs (TCS coding included), and every goal counts from today, so each starts On time.
{const s=P.blank(), d="2027-01-05"; P.setDone(s,"n2",P.T.n2.n,P.START); P.tickVideo(s,"n3",0,true,P.START); P.setDone(s,"d4",1,P.START); P.setDone(s,"k1",1,P.START); s.tcs.c5=P.START; s.tcs.c3=P.START; s.x["2026-12-18@22.5"]=1;
 P.restartAll(s,d);
 for(const id in P.T) A.equal(P.dates(s,id).length,0,id); A.deepEqual(s.tcs,{}); A.deepEqual(s.x,{}); A.deepEqual(s.w,{});
 for(const [g] of P.GOALS) A.equal(P.day1(s,g),d,g);
 for(const g of P.schedule(s,d).goals) A.equal(g.ahead,0,g.id+" on time");
 console.log("START AGAIN OK");}
// Start again with nothing ticked still moves every goal's Day 1 to today, so nothing counts as missed
{const s=P.blank(), d="2027-01-05"; A(Object.values(P.schedule(s,d).when).some(w=>w.missed)); P.restartAll(s,d);
 A(Object.values(P.schedule(s,d).when).every(w=>!w.missed)); for(const [g] of P.GOALS) A.equal(P.day1(s,g),d); console.log("FRESH START OK");}
