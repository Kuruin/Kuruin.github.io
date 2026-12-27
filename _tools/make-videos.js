// Builds today/videos.js: every course video, under the plan topic it belongs to. Run: node _tools/make-videos.js
// With "sankalp" it builds today-test/videos.js instead, with Aptitude from New Sankalp 10.0: node _tools/make-videos.js sankalp
// Reads data/cm-videos.txt (from cm-walk.js) and data/dsa-*.{json,txt} (from fetch-dsa.js). RULES maps course folders to topic ids.
const fs=require("fs"), path=require("path"), S=path.join(__dirname,"data");
const sec=t=>t.split(":").reduce((a,b)=>a*60+ +b,0);
const NEW=process.argv[2]==="sankalp";
const cm=fs.readFileSync(S+(NEW?"/cm-sankalp-videos.txt":"/cm-videos.txt"),"utf8").trim().split("\n").map(l=>{const p=l.split(" > ");return {path:p.slice(0,-2).join(" > "),title:p.at(-2).trim().replace(/\s+/g," "),s:sec(p.at(-1))};});
// [topic, folder match, title match (optional)]
const RULES=[
 ["n1",/#Day 0 - Simplification/],["n1",/13: LCM/],["n1",/12: Number System/],
 ["n2",/1\. Percentage/],["n3",/5: Simple & Compound/],["n4",/4: Profit Loss/],["n5",/6: Time & Work/],["n6",/2\. Ratio/],
 ["n7",/7 Ages/],["n7",/8 Partnership/,/Partnership/],["n9",/8 Partnership/,/Average/],["n8",/3: Mixture/],["n10",/9 :  Data Interpretation/],
 ["n12",/10: TSD/],["n12",/11: Boat/],["n11",/14: Permutation/],["n11",/15: Probability/],["n13",/16 : Mensuration/],["n14",/19: Statistics/],["n15",/18: Quadratic/],
 ["r1",/1 : Alphabet/],["r2",/2 : Distance/],["r3",/4 :  Blood/],["r4",/3: Linear/],["r5",/5 Circular/],["r6",/6 Square/],["r6",/7 Floor/],
 ["r7",/9 : Critical Reasoning & Syllogism/,/Critical/],["r8",/9 : Critical Reasoning & Syllogism/,/Syllogism/],["r9",/10 : Number Series/],["r10",/8 : Puzzle/],
 ["r11",/11: LR/],["r12",/12 :  Dice/],["r13",/13 : Inequalities/],["r13",/Module 14: Clocks/],
 ["a7",/#Day 26 Challenge/],["a10",/#Day 17 Challenge/],["a11",/#Day 22 Challenge/],
 ["v1",/1\.1 Verbal Ability > TCS NQT: NEW VERBAL PATTERN/,/Sentence Completion/],["v2",/NEW VERBAL PATTERN/,/Passage Recall/],["v3",/NEW VERBAL PATTERN/,/Email/],
 ["o1",/Module 3: Reading/],["o2",/^3\. Verbal Ability$/,/^Day 1[2-5] /],["o3",/One Shot: Verbal/,/ParaJumbles/],
 ["o5",/One Shot: Verbal/,/ErrorHandling|Article|Preposition|Active Passive|Conjuction/],
 ["o6",/Module 1: Vocab/],["o6",/Module 2: One word/],["o6",/Verbal Ability > Day 01$/],
];
// New Sankalp 10.0 (course 904947): the same lessons in renamed folders. Its recorded content has no PYQ challenge days, so a7, a10, a11 and o2 keep their fixed times.
const SANKALP=[
 ["n1",/12: Number System/],["n1",/13: LCM/],
 ["n2",/1\. Percentage/],["n3",/5: Simple & Compound/],["n4",/4: Profit Loss/],["n5",/6: Time & Work/],["n6",/2\. Ratio/],
 ["n7",/7 Ages/],["n7",/8 Partnership/,/Partnership/],["n9",/8 Partnership/,/Average/],["n8",/3: Mixture/],["n10",/9 :  Data Interpretation/],
 ["n12",/10: TSD/],["n12",/11: Boat/],["n11",/14: Permutation/],["n11",/15: Probability/],["n13",/16 : Mensuration/],["n14",/19: Statistics/],["n15",/18: Quadratic/],
 ["r1",/Module 01 : Alphabet/],["r2",/Module 02 : Distance/],["r3",/Module 04 :  Blood/],["r4",/Module 3: Linear/],["r5",/Module 5: Circular/],["r6",/Module 6 :Square/],["r6",/Module 7 : Floor/],
 ["r7",/Module 09 : Critical/,/Critical/],["r8",/Module 09 : Critical/,/Syllogism/],["r9",/Module 10 : Number Series/],["r10",/Module 8 : Puzzle/],
 ["r11",/Module 11 : Data Sufficiency/],["r12",/Module 12 :  Mock Test : Mirror/],["r13",/Module 13 : Inequalities/],["r13",/Module 14: Clocks/],
 ["v1",/NEW VERBAL PATTERN/,/Sentence Completion/],["v2",/NEW VERBAL PATTERN/,/Passage Recall/],["v3",/NEW VERBAL PATTERN/,/Email/],
 ["o1",/Module 3: Reading/],["o3",/One Shot: Verbal/,/ParaJumbles/],
 ["o5",/One Shot: Verbal/,/ErrorHandling|Article|Preposition|Active Passive|Conjuction/],
 ["o6",/Module 1: Vocab/],["o6",/Module 2: One word/],
];
const V={};
for(const [id,f,t] of NEW?SANKALP:RULES){const hit=cm.filter(v=>f.test(v.path)&&(!t||t.test(v.title))); if(!hit.length) throw Error("no videos for "+id+" "+f); (V[id]=V[id]||[]).push(...hit.map(v=>[(/Challenge/.test(v.path)?v.path.split(" > ").at(-1):v.title).replace(/^#/,"").replace(/\s+/g," ").trim(),v.s]));}
// DSA: the 60-Day Placement Sprint, day by day. d1 is days 1-3; d4..d60 are days 4..60.
const D=JSON.parse(fs.readFileSync(S+"/dsa-data.json","utf8")), L=Object.fromEntries(fs.readFileSync(S+"/dsa-len.txt","utf8").trim().split("\n").map(l=>l.split(" ")).map(([a,b])=>[a,+b]));
const yt=x=>x.v.map(v=>[v.t,L[v.id],v.id]);
V.d1=D.slice(0,3).flatMap(yt); for(const x of D.slice(3)) V["d"+x.n]=yt(x);
const P={d1:D.slice(0,3).reduce((a,x)=>a+x.p.length,0)}; for(const x of D.slice(3)) P["d"+x.n]=x.p.length;
const out=`// Every video in the plan, under its topic: [title, seconds, YouTube id if it has a public link].
// Campus Monk videos (TCS topics) need the course login, so they have no link. ${NEW?"TCS topics from New Sankalp 10.0 (course 904947), read 27 Dec 2026; DSA as in today/videos.js.":"Read from the courses on 19 Dec 2026."}
// PROBLEMS: LeetCode problems the DSA sprint sets for each lesson.
const VIDEOS=${JSON.stringify(V).replace(/\],"/g,'],\n"')};
const PROBLEMS=${JSON.stringify(P)};
if(typeof module!=="undefined") module.exports={VIDEOS,PROBLEMS};
`;
fs.writeFileSync(path.join(__dirname,"..",NEW?"today-test":"today","videos.js"),out);
const m=id=>Math.round(V[id].reduce((a,v)=>a+v[1],0)/60);
console.log(Object.keys(V).filter(k=>!k.startsWith("d")).map(k=>`${k}:${V[k].length}v/${m(k)}m`).join(" "));
console.log("dsa videos",Object.keys(V).filter(k=>k.startsWith("d")).reduce((a,k)=>a+V[k].length,0));
