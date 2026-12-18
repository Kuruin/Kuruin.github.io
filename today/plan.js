// The study plan and its dates. No page code here, so it can be tested on its own.
// A topic takes n blocks. Progress is a list of dates, one per finished block: {n1:["2026-12-18"]}.
// Every date is worked out from what is left, starting today, so a missed block moves the rest by itself.
// Topic ids are saved with the ticks. Ids in TCS are shared with /tcs, so never rename or reuse one.
const Plan=(()=>{
  const START="2026-12-18";
  const D=s=>{const [y,m,d]=s.split("-").map(Number);return new Date(y,m-1,d);};
  const ymd=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
  const add=(s,n)=>{const d=D(s);d.setDate(d.getDate()+n);return ymd(d);};
  const gap=(a,b)=>Math.round((D(b)-D(a))/864e5);

  // [id, name, blocks, size]. Size .5 means two topics share one block.
  // Order and weeks follow the Campus Monk tracking sheet; blocks per topic are estimates.
  const NUM=[["n1","Simplification, BODMAS and number system foundation",2],["n2","Percentage",2],["n3","Simple and compound interest, instalments",2],["n4","Profit, loss and discount",1],
    ["n5","Time and work, pipes and cisterns",2],["n6","Ratio and proportion",2],["n7","Ages and partnership",2],["n8","Alligation and mixtures",1],
    ["n9","Average",1],["n10","Data interpretation and set theory",2],["n12","Time, speed and distance, boats and streams",2],["n11","Permutation, combination and probability",2],
    ["n13","Mensuration",2],["n14","Statistics",1],["n15","Quadratic equations",2],["n16","Number system, advanced",2],["n17","E-books: 500+ assorted questions",1],["n18","Mock test",1]];
  const REA=[["r1","Coding-decoding, alphabet coding and Chinese coding",2],["r2","Distance and direction",1],["r3","Blood relation",2],["r4","Linear and parallel arrangements",2],
    ["r5","Circular arrangements",2],["r6","Miscellaneous arrangements",2],["r7","Critical reasoning",2],["r8","Critical reasoning: syllogism",1],
    ["r9","Number series",1],["r10","Puzzles",2],["r11","Data sufficiency",1],["r12","Non-verbal reasoning",2],["r13","Miscellaneous reasoning",1],
    ["a1","Advanced: floor based",1,.5],["a2","Advanced: square and rectangle based",1,.5],["a3","Advanced: linear and parallel arrangement",1,.5],["a4","Advanced: circular arrangement",1,.5],["a5","Advanced: coding-decoding",1,.5],["a6","Advanced: data sufficiency",1,.5],["a7","Advanced: quadratic equations",1],["a8","Advanced: pie chart, bar graph, tabular",1,.5],["a9","Advanced: radar, chapter based",1,.5],["a10","Advanced: time, speed and distance",1,.5],["a11","Advanced: permutation and combination",1,.5],["a12","Advanced: statistics",1,.5],["a13","Advanced: mensuration",1,.5],
    ["r14","E-books: 500+ assorted questions",1,.5],["a14","Advanced: e-books",1,.5],["r15","Mock test",1,.5],["a15","Advanced: mock test",1,.5]];
  const VER=[["v1","Sentence completion",5],["v2","Passage recall",3],["v3","Email writing",2],["o1","Reading comprehension",2],["o2","Fill in the blanks, cloze test",4],["o3","Para jumbles",3],["o4","Informal to formal",3],["o5","Spot the error",4],["o6","Synonyms and antonyms",2],["o7","E-books: assorted questions",1],["o8","Mock test",1]];
  const LESSONS=["Time and space complexity","Hashmaps and sets","Two pointers: introduction","Two pointers: interview questions","Two pointers: hard and revision","Sliding window: fixed size","Sliding window: variable size","Sliding window: revision","Sliding window: FAANG level","Prefix sum: introduction","Prefix sum: advanced","Kadane’s algorithm","Kadane: variants","Linked list: basics, slow and fast","Linked list: important questions","Linked list: cycle detection","Linked list: reversal family","Merge intervals: introduction","Merge intervals: interview questions","Stack: fundamentals","Stack: monotonic stack","Binary search: fundamentals","Binary search: rotated arrays","Binary search on answer","Binary search: 2D and hard","Heap: introduction","Heap: top K pattern","Heap: greedy combination","Heap: hard problems","Recursion: foundations","Recursion and backtracking","Backtracking: core problems","Backtracking: hard","Trees: traversals","Trees: the universal pattern","Trees: LCA and BST intro","Trees: BST problems","Trees: validation and construction","Graphs: representation, DFS and BFS","Graphs: grid problems","Graphs: topological sort and bipartite","Graphs: shortest path basics","Graphs: Dijkstra and Bellman-Ford","Graphs: MST and word ladder","DP: introduction","DP: house robber and knapsack","DP: subset sum family","DP: LIS and LCS","DP: grid and strings","DP: hard and full revision","Bit manipulation and greedy","Mock 1: arrays, strings and hashing","Mock 2: linked list, stack and design","Mock 3: trees and graphs","Mock 4: DP, greedy and bit","Resume, projects and AI portfolio","Final mock and placement strategy"];
  const DSA=[["d1","Setup, loops, functions and arrays",2],...LESSONS.map((t,i)=>["d"+(i+4),t,1]),["c5","TCS coding and previous-year questions",1],["c1","TCS easy question inside 35 minutes",1],["c2","TCS medium question inside 55 minutes",1]];
  // Telusko's course, cut at its own chapters. [id, name, start, end]. j1 and j2 were Core Java and Maven before they were split: don't reuse them.
  // one block is an hour and a half: 45 minutes of video, 45 minutes of typing it out.
  const t=s=>s.split(":").reduce((a,b)=>a*60+ +b,0);
  const cut=([id,name,a,b])=>[id,name,Math.max(1,Math.round((t(b)-t(a))/2700)),1,t(a),t(b)];
  const SB=[["k1","Java: setup, first program, how Java works, variables","0:00:00","0:48:11"],["k2","Java: data types, literals, type conversion, assignment operators","0:48:11","1:27:32"],["k3","Java: relational and logical operators, if-else, switch","1:27:32","2:17:50"],["k4","Java: loops, class and object theory","2:17:50","2:57:30"],["k5","Java: classes and objects, JVM, methods, stack and heap","2:57:30","3:48:12"],["k6","Java: arrays and the enhanced for loop","3:48:12","4:35:07"],["k7","Java: strings, StringBuilder, static","4:35:07","5:13:25"],["k8","Java: encapsulation, this, constructors, super","5:13:25","6:01:42"],["k9","Java: naming, inheritance, method overriding","6:01:42","6:44:05"],["k10","Java: packages, access modifiers, polymorphism, Object class","6:44:05","7:34:41"],["k11","Java: casting, abstract, inner classes, interfaces","7:34:41","8:18:40"],["k12","Java: enums, annotations, functional interfaces, lambdas","8:18:40","9:10:41"],["k13","Java: exceptions and user input","9:10:41","10:07:17"],["k14","Java: try with resources, threads, race conditions","10:07:17","11:03:45"],["k15","Java: ArrayList, Set, Map, Comparator and Comparable","11:03:45","11:53:15"],["k16","Java: Stream API","11:53:15","12:40:32"],["k17","Java: Optional class and wrap-up","12:40:32","13:32:51"],["k18","Maven: installation and first project","13:32:51","14:12:27"],["k19","Maven: goals, web app, dependencies, repositories","14:12:27","14:58:57"],["k20","Maven: pom.xml, build lifecycle, Spring Boot project","14:58:57","15:42:13"],["j3","JDBC","26:12:28","28:39:36"],["j4","REST APIs and web services","32:08:43","34:43:17"],["j5","ORM and Hibernate","34:43:17","35:44:49"],["j6","Spring Framework","35:44:49","37:38:20"],["j7","REST API with Spring Boot","37:38:20","38:55:14"],["j8","Spring JDBC","38:55:14","39:24:38"],["j9","Spring Data JPA","39:24:38","39:55:47"],["j10","Project with Spring Boot MVC","39:55:47","41:40:32"],["j11","Spring Security","41:40:32","43:36:28"],["j12","JWT","43:36:28","44:40:32"],["j13","OAuth2","44:40:32","44:56:28"],["j14","Docker for Java developers","47:18:23","49:30:26"]]
    .map(cut);
  // The rest of the same video, after the Spring Boot lessons. Most useful for the project first; its DSA part last, since the DSA course covers it.
  const MORE=[["m1","Git","19:04:46","21:05:16"],["m2","JUnit","16:13:17","19:04:46"],["m3","Gradle","15:42:13","16:13:17"],["m4","Servlets and JSP","28:39:36","32:08:43"],["m5","Logging with Log4j","44:56:28","46:03:03"],["m6","Spring Boot MongoDB project","46:03:03","47:18:23"],["m7","Cloud deployment","49:30:26","51:00:41"],["m8","Microservices","52:08:08","54:15:20"],["m9","Spring Boot and Kafka","54:15:20","55:34:32"],["m10","Spring AI","51:00:41","51:47:59"],["m11","DeepSeek with Ollama and Spring AI","51:47:59","52:08:08"],["m12","Linux","55:34:32","57:10:25"],["m13","Jenkins","58:56:44","60:13:33"],["m14","Ansible","57:10:25","58:56:44"],["m15","Terraform","60:13:33","62:55:00"],["m16","DSA in Java: abstract data types, arrays, time complexity","21:05:16","21:48:25"],["m17","DSA in Java: searching, bubble and selection sort","21:48:25","22:37:49"],["m18","DSA in Java: insertion and quick sort","22:37:49","23:26:21"],["m19","DSA in Java: merge sort","23:26:21","23:53:55"],["m20","DSA in Java: linked list","23:53:55","24:44:37"],["m21","DSA in Java: stack","24:44:37","26:12:28"]].map(cut);
  const VIDEO="https://www.youtube.com/watch?v=q6z_UCBM5Ek";

  const LANES={rea:{name:"Reasoning",goal:"tcs",list:REA},num:{name:"Numerical",goal:"tcs",list:NUM},ver:{name:"Verbal",goal:"tcs",list:VER},dsa:{name:"DSA",goal:"dsa",list:DSA},sb:{name:"Spring Boot",goal:"sb",list:SB},more:{name:"Java extras",goal:"more",list:MORE}};
  const GOALS=[["tcs","TCS syllabus"],["sb","Spring Boot"],["dsa","DSA"],["more","Java extras"]];
  const T={};
  for(const [lane,L] of Object.entries(LANES)) L.topics=L.list.map(([id,name,n,size=1,from,to])=>T[id]={id,name,n,size,lane,from,to,tcs:/^[nraovc]\d/.test(id)});

  // Blocks of the day, in hours; past midnight counts on from 24. `lanes` is who gets the block, first one with work left; the number is how much fits in it.
  // Saturday's live session and Sunday's lecture have fixed hours and no end date, so those days bend around them.
  const A={at:10.5,to:13.5,lanes:[["num",1],["sb",2],["dsa",1],["more",2]]}, B={at:15,to:18,lanes:[["dsa",1],["sb",2],["more",2]]}, C={at:19.5,to:21,lanes:[["sb",1],["more",1]]},
    R=(at,to)=>({at,to,lanes:[["rea",1],["rev"]]}), V={at:24.5,to:25.5,lanes:[["ver",1],["rev"]]};
  const WEEK=[A,B,C,R(22.5,24.5),V];
  const SAT=[A,B,C,{at:21,to:23,fixed:"stock",name:"Stock market live session"},R(23,24.5),V];
  const SUN=[A,{at:15,to:17,fixed:"stock",name:"Stock market lecture"},{at:17,to:18,also:[19.5,21],lanes:[["dsa",1],["sb",1],["more",1]]},R(22.5,24.5),V];
  const slots=day=>{const w=D(day).getDay();return w===0?SUN:w===6?SAT:WEEK;};

  const isDate=s=>typeof s==="string"&&/^\d{4}-\d\d-\d\d$/.test(s);
  // Finished blocks of a topic. A tick on /tcs finishes the whole topic; without it the last block is still open.
  function dates(s,id){
    const x=T[id], own=(Array.isArray(s.p[id])?s.p[id]:[]).filter(isDate).slice(0,x.n);
    if(!x.tcs) return own;
    if(isDate(s.tcs[id])) return [...own,...Array(x.n).fill(s.tcs[id])].slice(0,x.n);
    return own.slice(0,x.n-1);
  }
  function setDone(s,id,k,today){
    const x=T[id], a=[...dates(s,id),...Array(x.n).fill(today)].slice(0,Math.max(0,Math.min(k,x.n)));
    if(a.length) s.p[id]=a; else delete s.p[id];
    if(x.tcs){ if(a.length===x.n) s.tcs[id]=a.at(-1); else delete s.tcs[id]; }
  }

  // Every day from today until nothing is left.
  function schedule(s,today){
    const q={}, when={}, finish={};
    for(const [k,L] of Object.entries(LANES)){ q[k]=[]; finish[k]=null;
      for(const x of L.topics){ const a=dates(s,x.id);
        a.forEach(d=>{if(!finish[k]||d>finish[k]) finish[k]=d;});
        for(let i=0;i<x.n;i++) if(a[i]===undefined||a[i]===today) q[k].push({x,i,done:a[i]===today});
        when[x.id]={from:a[0],to:a.length===x.n?a.at(-1):null,done:a.length,all:a.length===x.n,days:[...new Set(a)].sort()}; }
      q[k].sort((a,b)=>b.done-a.done); // what you finished today stays in today's blocks
    }
    const days=[]; let day=today<START?START:today;
    const left=()=>Object.values(q).some(l=>l.some(p=>!p.done));
    for(let n=0;n<500&&(n===0||left());n++,day=add(day,1)){
      const blocks=[];
      for(const b of slots(day)){
        const key=day+"@"+b.at, base={key,at:b.at,to:b.to,also:b.also};
        if(b.fixed){blocks.push({...base,lane:"stock",name:b.name,parts:[],done:!!s.x[key]});continue;}
        const pick=b.lanes.find(([l])=>l==="rev"||q[l].length); if(!pick) continue;
        const [lane,cap]=pick;
        if(lane==="rev"){blocks.push({...base,lane,name:"TCS mock test or revision",parts:[],done:!!s.x[key]});continue;}
        const parts=[]; let room=cap;
        while(q[lane].length&&q[lane][0].x.size<=room+1e-9){const p=q[lane].shift(); room-=p.x.size; parts.push(p);}
        blocks.push({...base,lane,parts,done:parts.every(p=>p.done)});
      }
      if(n===0) for(const k in q){ // anything extra finished today joins that subject's last block
        const extra=q[k].filter(p=>p.done); if(!extra.length) continue; q[k]=q[k].filter(p=>!p.done);
        const b=blocks.filter(b=>b.lane===k).at(-1); if(b) b.parts.push(...extra);
      }
      for(const b of blocks) for(const p of b.parts) if(!p.done){const w=when[p.x.id]; w.from??=day; w.to=day; if(w.days.at(-1)!==day) w.days.push(day); if(!finish[b.lane]||day>finish[b.lane]) finish[b.lane]=day;}
      days.push({day,blocks});
    }
    const goals=GOALS.map(([id,name])=>{const ls=Object.entries(LANES).filter(([,L])=>L.goal===id), xs=ls.flatMap(([,L])=>L.topics);
      return {id,name,eta:ls.map(([k])=>finish[k]).sort().at(-1),topics:xs.length,done:xs.filter(x=>when[x.id].all).length,
        blocks:xs.reduce((a,x)=>a+x.n*x.size,0),blocksDone:xs.reduce((a,x)=>a+when[x.id].done*x.size,0)};});
    return {days,when,goals};
  }
  function toggle(s,b,today){
    if(!b.parts.length){ if(b.done) delete s.x[b.key]; else s.x[b.key]=1; return; }
    const ids=[...new Set(b.parts.map(p=>p.x.id))];
    for(const id of ids){const k=b.parts.filter(p=>p.x.id===id&&p.done===b.done).length, n=dates(s,id).length; setDone(s,id,b.done?n-k:n+k,today);}
  }

  // One line for a block: its topics, and which part of them.
  const group=b=>[...new Set(b.parts.map(p=>p.x))].map(x=>({x,i:b.parts.filter(p=>p.x===x).map(p=>p.i+1).sort((a,c)=>a-c)}));
  const title=b=>b.name||group(b).map((g,i,l)=>i&&l[i-1].x.name.startsWith("Advanced: ")?g.x.name.replace("Advanced: ",""):g.x.name).join(" + ");
  const part=b=>group(b).filter(g=>g.x.n>1).map(g=>g.i.length>1?`parts ${g.i[0]}–${g.i.at(-1)} of ${g.x.n}`:`part ${g.i[0]} of ${g.x.n}`).join(", then ");
  const half=h=>h%24>=12?"pm":"am", num=h=>(Math.floor(h)%12||12)+(h%1?":30":"");
  const span=(a,b)=>`${num(a)}${half(a)===half(b)?"":" "+half(a)}–${num(b)} ${half(b)}`;
  const time=b=>span(b.at,b.to)+(b.also?", "+span(...b.also):"");
  // The study day ends at 4 am, so a block after midnight still belongs to the day it started on.
  const dayOf=now=>ymd(new Date(now.getFullYear(),now.getMonth(),now.getDate()-(now.getHours()<4?1:0)));
  const isNow=(b,now)=>{const h=now.getHours()+now.getMinutes()/60+(now.getHours()<4?24:0);return [[b.at,b.to],b.also||[0,0]].some(([a,z])=>h>=a&&h<z);};
  const label=b=>LANES[b.lane]?.name||(b.lane==="rev"?"TCS":"Stock");
  const stamp=s=>[s/3600,s/60%60,s%60].map((v,k)=>String(Math.floor(v)).padStart(k?2:1,"0")).join(":");
  // The stretch of video for blocks i to j of a topic.
  const video=(x,i=0,j=x.n-1)=>{const at=k=>Math.floor(x.from+(x.to-x.from)*k/x.n);return {url:`${VIDEO}&t=${at(i)}s`,range:`${stamp(at(i))}–${stamp(at(j+1))}`};};
  const blank=()=>({p:{},x:{},tcs:{}});
  const planned=Object.fromEntries(schedule(blank(),START).goals.map(g=>[g.id,g.eta]));
  return {group,START,LANES,GOALS,T,D,ymd,add,gap,dates,setDone,schedule,toggle,title,part,time,dayOf,isNow,label,video,blank,planned};
})();
if(typeof module!=="undefined") module.exports=Plan;
