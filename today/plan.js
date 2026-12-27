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

  // TCS topics: [id, name, minutes of Campus Monk video, minutes of other work]. Video lengths are the course's own (read 19 Dec 2026).
  // Time needed = the video plus half as long again for practice, cut into 30-minute pieces, so short topics share a block.
  // Topics with no video (e-books, mock tests, advanced practice) get a fixed time instead.
  const NUM=[["n1","Simplification, BODMAS and number system foundation",482],["n2","Percentage",231],["n3","Simple and compound interest, instalments",329],["n4","Profit, loss and discount",297],
    ["n5","Time and work, pipes and cisterns",267],["n6","Ratio and proportion",185],["n7","Ages and partnership",140],["n8","Alligation and mixtures",230],
    ["n9","Average",139],["n10","Data interpretation and set theory",180],["n12","Time, speed and distance, boats and streams",357],["n11","Permutation, combination and probability",250],
    ["n13","Mensuration",101],["n14","Statistics",104],["n15","Quadratic equations",153],["n16","Number system, advanced",0,180],["n17","E-books: 500+ assorted questions",0,180],["n18","Mock test",0,180]];
  const REA=[["r1","Coding-decoding, alphabet coding and Chinese coding",163],["r2","Distance and direction",94],["r3","Blood relation",54],["r4","Linear and parallel arrangements",163],
    ["r5","Circular arrangements",90],["r6","Miscellaneous arrangements",170],["r7","Critical reasoning",230],["r8","Critical reasoning: syllogism",115],
    ["r9","Number series",43],["r10","Puzzles",45],["r11","Data sufficiency",119],["r12","Non-verbal reasoning",67],["r13","Miscellaneous reasoning",251],
    ["a1","Advanced: floor based",0,60],["a2","Advanced: square and rectangle based",0,60],["a3","Advanced: linear and parallel arrangement",0,60],["a4","Advanced: circular arrangement",0,60],["a5","Advanced: coding-decoding",0,60],["a6","Advanced: data sufficiency",0,60],["a7","Advanced: quadratic equations",80],["a8","Advanced: pie chart, bar graph, tabular",0,60],["a9","Advanced: radar, chapter based",0,60],["a10","Advanced: time, speed and distance",109],["a11","Advanced: permutation and combination",118],["a12","Advanced: statistics",0,60],["a13","Advanced: mensuration",0,60],
    ["r14","E-books: 500+ assorted questions",0,60],["a14","Advanced: e-books",0,60],["r15","Mock test",0,60],["a15","Advanced: mock test",0,60]];
  const VER=[["v1","Sentence completion",29],["v2","Passage recall",19],["v3","Email writing",5],["o1","Reading comprehension",99],["o2","Fill in the blanks, cloze test",72],["o3","Para jumbles",37],["o4","Informal to formal",0,30],["o5","Spot the error",107],["o6","Synonyms and antonyms",177],["o7","E-books: assorted questions",0,60],["o8","Mock test",0,60]];
  // Hours in each subject's block: a piece is that share of it.
  // Every video of a topic is listed in videos.js; a topic's video minutes are the sum of its list.
  const VD=typeof VIDEOS!=="undefined"?{VIDEOS,PROBLEMS}:require("./videos.js"), VIDS=VD.VIDEOS;
  const vmin=(id,fallback)=>VIDS[id]?VIDS[id].reduce((a,v)=>a+v[1],0)/60:fallback;
  const pieces=(L,hours)=>L.map(([id,name,video,other=0])=>[id,name,Math.max(1,Math.ceil((vmin(id,video)*1.5+other)/30)),.5/hours]);
  const LESSONS=["Time and space complexity","Hashmaps and sets","Two pointers: introduction","Two pointers: interview questions","Two pointers: hard and revision","Sliding window: fixed size","Sliding window: variable size","Sliding window: revision","Sliding window: FAANG level","Prefix sum: introduction","Prefix sum: advanced","Kadane’s algorithm","Kadane: variants","Linked list: basics, slow and fast","Linked list: important questions","Linked list: cycle detection","Linked list: reversal family","Merge intervals: introduction","Merge intervals: interview questions","Stack: fundamentals","Stack: monotonic stack","Binary search: fundamentals","Binary search: rotated arrays","Binary search on answer","Binary search: 2D and hard","Heap: introduction","Heap: top K pattern","Heap: greedy combination","Heap: hard problems","Recursion: foundations","Recursion and backtracking","Backtracking: core problems","Backtracking: hard","Trees: traversals","Trees: the universal pattern","Trees: LCA and BST intro","Trees: BST problems","Trees: validation and construction","Graphs: representation, DFS and BFS","Graphs: grid problems","Graphs: topological sort and bipartite","Graphs: shortest path basics","Graphs: Dijkstra and Bellman-Ford","Graphs: MST and word ladder","DP: introduction","DP: house robber and knapsack","DP: subset sum family","DP: LIS and LCS","DP: grid and strings","DP: hard and full revision","Bit manipulation and greedy","Mock 1: arrays, strings and hashing","Mock 2: linked list, stack and design","Mock 3: trees and graphs","Mock 4: DP, greedy and bit","Resume, projects and AI portfolio","Final mock and placement strategy"];
  // DSA: the 60-Day Placement Sprint (perryvegehan.github.io/PWP_2_Months). Minutes of its YouTube videos per lesson, and LeetCode problems it sets (read 19 Dec 2026).
  // Videos and problems are in videos.js. Time needed = the videos plus 20 minutes a problem, cut into 30-minute pieces of the 3-hour block.
  const DSA=[["d1","Setup, loops, functions and arrays",0,VD.PROBLEMS.d1],...LESSONS.map((t,i)=>["d"+(i+4),t,0,VD.PROBLEMS["d"+(i+4)]]),["c5","TCS coding and previous-year questions",0,9],["c1","TCS easy question inside 35 minutes",0,9],["c2","TCS medium question inside 55 minutes",0,9]]
    .map(([id,name,video,problems])=>[id,name,Math.max(1,Math.ceil((vmin(id,video)+problems*20)/30)),.5/3]);
  // Telusko's course, cut at its own chapters. [id, name, start, end]. j1 and j2 were Core Java and Maven before they were split: don't reuse them.
  // one block is an hour and a half: 45 minutes of video, 45 minutes of typing it out.
  const t=s=>s.split(":").reduce((a,b)=>a*60+ +b,0);
  const cut=([id,name,a,b])=>[id,name,Math.max(1,Math.round((t(b)-t(a))/2700)),1,t(a),t(b)];
  const SB=[["k1","Java: setup, first program, how Java works, variables","0:00:00","0:48:11"],["k2","Java: data types, literals, type conversion, assignment operators","0:48:11","1:27:32"],["k3","Java: relational and logical operators, if-else, switch","1:27:32","2:17:50"],["k4","Java: loops, class and object theory","2:17:50","2:57:30"],["k5","Java: classes and objects, JVM, methods, stack and heap","2:57:30","3:48:12"],["k6","Java: arrays and the enhanced for loop","3:48:12","4:35:07"],["k7","Java: strings, StringBuilder, static","4:35:07","5:13:25"],["k8","Java: encapsulation, this, constructors, super","5:13:25","6:01:42"],["k9","Java: naming, inheritance, method overriding","6:01:42","6:44:05"],["k10","Java: packages, access modifiers, polymorphism, Object class","6:44:05","7:34:41"],["k11","Java: casting, abstract, inner classes, interfaces","7:34:41","8:18:40"],["k12","Java: enums, annotations, functional interfaces, lambdas","8:18:40","9:10:41"],["k13","Java: exceptions and user input","9:10:41","10:07:17"],["k14","Java: try with resources, threads, race conditions","10:07:17","11:03:45"],["k15","Java: ArrayList, Set, Map, Comparator and Comparable","11:03:45","11:53:15"],["k16","Java: Stream API","11:53:15","12:40:32"],["k17","Java: Optional class and wrap-up","12:40:32","13:32:51"],["k18","Maven: installation and first project","13:32:51","14:12:27"],["k19","Maven: goals, web app, dependencies, repositories","14:12:27","14:58:57"],["k20","Maven: pom.xml, build lifecycle, Spring Boot project","14:58:57","15:42:13"],["j3","JDBC","26:12:28","28:39:36"],["j4","REST APIs and web services","32:08:43","34:43:17"],["j5","ORM and Hibernate","34:43:17","35:44:49"],["j6","Spring Framework","35:44:49","37:38:20"],["j7","REST API with Spring Boot","37:38:20","38:55:14"],["j8","Spring JDBC","38:55:14","39:24:38"],["j9","Spring Data JPA","39:24:38","39:55:47"],["j10","Project with Spring Boot MVC","39:55:47","41:40:32"],["j11","Spring Security","41:40:32","43:36:28"],["j12","JWT","43:36:28","44:40:32"],["j13","OAuth2","44:40:32","44:56:28"],["j14","Docker for Java developers","47:18:23","49:30:26"]]
    .map(cut);
  // The rest of the same video, after the Spring Boot lessons. Most useful for the project first; its DSA part last, since the DSA course covers it.
  const MORE=[["m1","Git","19:04:46","21:05:16"],["m2","JUnit","16:13:17","19:04:46"],["m3","Gradle","15:42:13","16:13:17"],["m4","Servlets and JSP","28:39:36","32:08:43"],["m5","Logging with Log4j","44:56:28","46:03:03"],["m6","Spring Boot MongoDB project","46:03:03","47:18:23"],["m7","Cloud deployment","49:30:26","51:00:41"],["m8","Microservices","52:08:08","54:15:20"],["m9","Spring Boot and Kafka","54:15:20","55:34:32"],["m10","Spring AI","51:00:41","51:47:59"],["m11","DeepSeek with Ollama and Spring AI","51:47:59","52:08:08"],["m12","Linux","55:34:32","57:10:25"],["m13","Jenkins","58:56:44","60:13:33"],["m14","Ansible","57:10:25","58:56:44"],["m15","Terraform","60:13:33","62:55:00"],["m16","DSA in Java: abstract data types, arrays, time complexity","21:05:16","21:48:25"],["m17","DSA in Java: searching, bubble and selection sort","21:48:25","22:37:49"],["m18","DSA in Java: insertion and quick sort","22:37:49","23:26:21"],["m19","DSA in Java: merge sort","23:26:21","23:53:55"],["m20","DSA in Java: linked list","23:53:55","24:44:37"],["m21","DSA in Java: stack","24:44:37","26:12:28"]].map(cut);
  const VIDEO="https://www.youtube.com/watch?v=q6z_UCBM5Ek";

  const LANES={rea:{name:"Reasoning",goal:"tcs",list:pieces(REA,2)},num:{name:"Numerical",goal:"tcs",list:pieces(NUM,3)},ver:{name:"Verbal",goal:"tcs",list:pieces(VER,1)},dsa:{name:"DSA",goal:"dsa",list:DSA},sb:{name:"Spring Boot",goal:"sb",list:SB},more:{name:"Java extras",goal:"more",list:MORE}};
  const GOALS=[["tcs","TCS syllabus"],["sb","Spring Boot"],["dsa","DSA"],["more","Java extras"]];
  const T={};
  for(const [lane,L] of Object.entries(LANES)) L.topics=L.list.map(([id,name,n,size=1,from,to])=>T[id]={id,name,n,size,lane,from,to,tcs:/^[nraovc]\d/.test(id),h:lane==="sb"||lane==="more"?1.5:.5});
  // h: hours in one piece of a topic. TCS and DSA pieces are half an hour; a Spring Boot piece is one hour-and-a-half block.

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
  // Ticked videos count as done time: each video's minutes (plus TCS's practice share), in whole pieces. Never the last piece:
  // a topic is finished only by ticking it or its block, which includes the practice.
  const ticks=(s,id)=>{const w=s.w&&s.w[id]; return w&&typeof w==="object"?Object.entries(w).filter(([i,d])=>VIDS[id]?.[i]&&isDate(d)).map(([i,d])=>[+i,d]):[];};
  const seenAll=(s,id)=>ticks(s,id).length===VIDS[id].length;
  function credit(s,id){
    const x=T[id], f=x.lane==="dsa"?1:1.5, out=[]; let m=0;
    for(const [i,d] of ticks(s,id).sort((a,b)=>a[1]<b[1]?-1:a[1]>b[1]?1:a[0]-b[0])){m+=VIDS[id][i][1]/60*f; while(out.length<Math.min(x.n-1,Math.floor(m/30+1e-9))) out.push(d);}
    return out;
  }
  function dates(s,id){
    const x=T[id], p=(Array.isArray(s.p[id])?s.p[id]:[]).filter(isDate).slice(0,x.n), c=credit(s,id), own=c.length>p.length?[...p,...c.slice(p.length)].sort():p;
    if(!x.tcs) return own;
    if(isDate(s.tcs[id])) return [...own,...Array(x.n).fill(s.tcs[id])].slice(0,x.n);
    return VIDS[id]&&!seenAll(s,id)?own:own.slice(0,x.n-1); // with videos left, finished time stays finished and the topic waits for them
  }
  function setDone(s,id,k,today){
    const x=T[id], a=[...dates(s,id),...Array(x.n).fill(today)].slice(0,Math.max(0,Math.min(k,x.n)));
    if(a.length) s.p[id]=a; else delete s.p[id];
    if(x.tcs){ if(a.length===x.n&&(!VIDS[id]||seenAll(s,id))) s.tcs[id]=a.at(-1); else delete s.tcs[id]; }
  }

  // Every day from today until nothing is left.
  // The plan as it stood on day 1, with nothing ticked: what each subject should have covered by a given day.
  // A goal can have its own Day 1, saved as s.d[goal] when it restarts. Its label compares with the plan as it stood that day.
  const BASE={}; const baseline=day=>BASE[day]??=schedule(blank(),day,"base");
  const day1=(s,goal)=>{const d=s.d?.[goal]; return isDate(d)&&d>START?d:START;};
  // isBase: true leaves out the Ahead / Behind labels; "base" also plans every part, as the Day 1 plan does.
  function schedule(s,today,isBase){
    const q={}, when={}, finish={};
    // Aptitude keeps to the calendar: each part has its day in the plan as it stood on Aptitude's Day 1.
    // A part whose day has passed undone is missed: it drops out, so the next topic starts on its own day.
    const due={}, last={};
    if(isBase!=="base") for(const d of baseline(day1(s,"tcs")).days) for(const b of d.blocks) if(LANES[b.lane]?.goal==="tcs") for(const p of b.parts){due[p.x.id+":"+p.i]=d.day; last[p.x.id]=d.day;}
    const lateQ={};
    for(const [k,L] of Object.entries(LANES)){ q[k]=[]; lateQ[k]=[]; finish[k]=null;
      for(const x of L.topics){ const a=dates(s,x.id);
        a.forEach(d=>{if(!finish[k]||d>finish[k]) finish[k]=d;});
        // Progress is a count, so for Aptitude the topic's days give it room, not particular parts. Parts done today fill today's room first,
        // then catch up missed parts (shown as extra, so they never take today's planned work's place), then run ahead into later days.
        // What still fits in its days is planned; the rest is missed.
        let missed=0, room=x.n, late=0;
        if(isBase!=="base"&&L.goal==="tcs"){
          let F=0, T=0; for(let i=0;i<x.n;i++){const d=due[x.id+":"+i]; if(d>=today) F++; if(d===today) T++;}
          const D=a.filter(d=>d===today).length, r0=x.n-a.length+D, M0=Math.max(0,r0-F), pt=Math.min(D,T); late=Math.min(D-pt,M0);
          room=F-D+late; missed=M0-late;
        }
        let k2=0; for(let i=0;i<x.n;i++){
          if(a[i]===today){(k2++<late?lateQ[k]:q[k]).push({x,i,done:true});}
          else if(a[i]===undefined&&i<a.length+room) q[k].push({x,i,done:false});}
        when[x.id]={from:a[0],to:a.length===x.n?a.at(-1):null,done:a.length,all:a.length===x.n&&allVideos(s,x.id),days:[...new Set(a)].sort(),missed}; }
      // Plan order, so a piece done today sits where it was planned and never pushes planned work out of a block. Done pieces that fall outside today's blocks join the subject's last block below.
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
        const extra=[...lateQ[k],...q[k].filter(p=>p.done)]; if(!extra.length) continue; q[k]=q[k].filter(p=>!p.done);
        const b=blocks.filter(b=>b.lane===k).at(-1); if(b) b.parts.push(...extra.map(p=>({...p,extra:true}))); // shown with the block, but tapping the block leaves them alone
      }
      for(const b of blocks) for(const p of b.parts) if(!p.done){const w=when[p.x.id]; w.from??=day; w.to=day; if(w.days.at(-1)!==day) w.days.push(day); if(!finish[b.lane]||day>finish[b.lane]) finish[b.lane]=day;}
      days.push({day,blocks});
    }
    for(const id in when) if(when[id].missed&&!when[id].to) when[id].to=last[id]; // a topic with missed parts ends on its last planned day
    const goals=GOALS.map(([id,name])=>{const ls=Object.entries(LANES).filter(([,L])=>L.goal===id), xs=ls.flatMap(([,L])=>L.topics);
      // ahead: hours this subject is ahead (+) or behind (-) of the day-1 plan. Only its own ticks count. Today's planned work done today is on time; more is ahead.
      let ahead=0;
      if(!isBase){const mine=new Set(ls.map(([k])=>k)); let before=0, due=0;
        for(const d of baseline(day1(s,id)).days){if(d.day>today) break; for(const b of d.blocks) if(mine.has(b.lane)) for(const p of b.parts) d.day<today?before+=p.x.h:due+=p.x.h;}
        let done=0, now=0; for(const x of xs){const a=dates(s,x.id); done+=a.length*x.h; now+=a.filter(d=>d===today).length*x.h;}
        ahead=done-before-Math.min(now,due);}
      return {id,name,eta:ls.map(([k])=>finish[k]).sort().at(-1),topics:xs.length,done:xs.filter(x=>when[x.id].all).length,ahead,
        blocks:xs.reduce((a,x)=>a+x.n*x.size,0),blocksDone:xs.reduce((a,x)=>a+when[x.id].done*x.size,0)};});
    return {days,when,goals};
  }
  // Restart a goal: clear every tick of its topics (finished blocks, videos, /tcs ticks) and make today its Day 1.
  // Topics of other goals, such as TCS coding under DSA, and one-off blocks are left alone.
  function restart(s,goal,today){
    for(const L of Object.values(LANES)) if(L.goal===goal) for(const x of L.topics){delete s.p[x.id]; if(s.w) delete s.w[x.id]; if(s.tcs) delete s.tcs[x.id];}
    (s.d??={})[goal]=today;
  }
  // Start again: clear every tick, of every goal, including /tcs and one-off blocks, and make today every goal's Day 1.
  function restartAll(s,today){
    for(const [g] of GOALS) restart(s,g,today);
    for(const k of ["p","w","tcs","x"]) if(s[k]) for(const id in s[k]) if(id!=="v") delete s[k][id];
  }
  // mem (optional, the page's memory): unticking a block straight after ticking it puts back exactly what was there.
  function toggle(s,b,today,mem){
    if(!b.parts.length){ if(b.done) delete s.x[b.key]; else s.x[b.key]=1; return; }
    const mine=b.parts.filter(p=>!p.extra), ids=[...new Set(mine.map(p=>p.x.id))], copy=o=>o===undefined?o:JSON.parse(JSON.stringify(o));
    if(b.done&&mem?.block?.key===b.key){const m=mem.block; delete mem.block;
      for(const id of m.ids) for(const k of ["p","tcs","w"]){ if(m[k][id]===undefined){ if(s[k]) delete s[k][id]; } else (s[k]??={})[id]=m[k][id]; }
      return;}
    if(mem){ if(b.done) delete mem.block; else mem.block={key:b.key,ids,...Object.fromEntries(["p","tcs","w"].map(k=>[k,Object.fromEntries(ids.map(id=>[id,copy(s[k]?.[id])]))]))}; }
    // Progress is a count per topic, so unticking takes the topic back to just before this block, along with any later parts of it done since.
    for(const id of ids){const own=mine.filter(p=>p.x.id===id), k=own.filter(p=>p.done===b.done).length, n=dates(s,id).length;
      setDone(s,id,b.done?Math.min(n-k,Math.min(...own.map(p=>p.i))):n+k,today);}
    // Ticked videos count as done time and stay ticked. Only if that time alone still fills the block do its videos come off, latest first, so one tap always unticks it.
    if(b.done) for(let guard=0;guard<99;guard++){
      const now=schedule(s,today,true).days[0].blocks.find(x=>x.key===b.key), id=ids.findLast(id=>ticks(s,id).length);
      if(!now||!now.done) break;
      if(!id){ // Aptitude: parts done today fill today's room before catching up, so take off today's parts one at a time until the block is open
        const t=ids.findLast(id=>dates(s,id).includes(today)); if(!t) break; setDone(s,t,dates(s,t).length-1,today); continue;}
      const [i]=ticks(s,id).sort((a,c)=>a[1]<c[1]?1:a[1]>c[1]?-1:c[0]-a[0])[0]; tickVideo(s,id,i,false,today);
    }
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
  const blank=()=>({p:{},x:{},tcs:{},w:{}});
  // Tick or untick one video of a topic.
  // A video's box on the page. Ticking a topic's last video finishes the whole topic; unticking one of them opens it again.
  // before: what the topic had before it was finished this way, so unticking straight after puts that back (the page keeps it in memory).
  function tapVideo(s,t,i,on,today,before={}){
    const n=T[t].n, all=()=>videosDone(s,t)===VIDS[t].length, had=dates(s,t), was=had.length, full=was===n&&all();
    if(!on&&T[t].tcs&&s.tcs[t]) VIDS[t].forEach((_,j)=>{if(j!=i&&!s.w?.[t]?.[j]) tickVideo(s,t,j,true,s.tcs[t]);}); // ticked on /tcs: the other videos stay ticked
    delete before.block; tickVideo(s,t,i,on,today);
    if(on&&all()){if(was<n){before[t]=was; setDone(s,t,n,today);} else if(T[t].tcs) s.tcs[t]=had.at(-1);} // every part already done: it finished then, so its dates stay
    else if(!on&&full){if(t in before) setDone(s,t,before[t],today); else delete s.tcs[t]; delete before[t];}
  }
  const tickVideo=(s,id,i,on,today)=>{s.w??={}; const w=s.w[id]&&typeof s.w[id]==="object"?s.w[id]:(s.w[id]={}); if(on) w[i]=today; else delete w[i]; if(!Object.keys(w).length) delete s.w[id];};
  // A topic with videos is finished only once every video is ticked. A tick on /tcs means the whole topic, so it counts every video.
  const explicit=(s,id)=>!!T[id].tcs&&isDate(s.tcs[id]);
  const videosDone=(s,id)=>explicit(s,id)&&VIDS[id]?VIDS[id].length:ticks(s,id).length;
  const videoOn=(s,id,i)=>explicit(s,id)||isDate(s.w?.[id]?.[i]);
  const allVideos=(s,id)=>!VIDS[id]||videosDone(s,id)===VIDS[id].length;
  // Ticks saved before 19 Dec counted whole blocks of the old estimates. Keep the same share done, so half of a topic stays half.
  const OLD={d1:2,d4:1,d5:1,d6:1,d7:1,d8:1,d9:1,d10:1,d11:1,d12:1,d13:1,d14:1,d15:1,d16:1,d17:1,d18:1,d19:1,d20:1,d21:1,d22:1,d23:1,d24:1,d25:1,d26:1,d27:1,d28:1,d29:1,d30:1,d31:1,d32:1,d33:1,d34:1,d35:1,d36:1,d37:1,d38:1,d39:1,d40:1,d41:1,d42:1,d43:1,d44:1,d45:1,d46:1,d47:1,d48:1,d49:1,d50:1,d51:1,d52:1,d53:1,d54:1,d55:1,d56:1,d57:1,d58:1,d59:1,d60:1,c5:1,c1:1,c2:1,n1:2,n2:2,n3:2,n4:1,n5:2,n6:2,n7:2,n8:1,n9:1,n10:2,n12:2,n11:2,n13:2,n14:1,n15:2,n16:2,n17:1,n18:1,r1:2,r2:1,r3:2,r4:2,r5:2,r6:2,r7:2,r8:1,r9:1,r10:2,r11:1,r12:2,r13:1,a1:1,a2:1,a3:1,a4:1,a5:1,a6:1,a7:1,a8:1,a9:1,a10:1,a11:1,a12:1,a13:1,r14:1,a14:1,r15:1,a15:1,v1:5,v2:3,v3:2,o1:2,o2:4,o3:3,o4:3,o5:4,o6:2,o7:1,o8:1};
  const upgrade=p=>{if(!p||typeof p!=="object"||p.v===2) return p; const q={...p,v:2};
    for(const id in OLD) if(Array.isArray(p[id])&&T[id]){const a=p[id].filter(isDate), k=a.length>=OLD[id]?T[id].n:Math.floor(a.length/OLD[id]*T[id].n); q[id]=[...a,...Array(T[id].n).fill(a.at(-1))].slice(0,k); if(!k) delete q[id];}
    return q;};
  const planned=Object.fromEntries(schedule(blank(),START).goals.map(g=>[g.id,g.eta]));
  return {restart,restartAll,day1,VIDS,tickVideo,tapVideo,videosDone,videoOn,upgrade,group,START,LANES,GOALS,T,D,ymd,add,gap,dates,setDone,schedule,toggle,title,part,time,dayOf,isNow,label,video,blank,planned};
})();
if(typeof module!=="undefined") module.exports=Plan;
