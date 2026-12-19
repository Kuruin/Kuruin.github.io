// Reads the 60-Day Placement Sprint (the DSA course) and each video's length from YouTube.
// Writes data/dsa-data.json (the course page's DATA: days, videos, problems) and data/dsa-len.txt ("youtubeId seconds" per line).
// Run: node _tools/fetch-dsa.js        Only videos missing from dsa-len.txt are fetched, so a re-run after a failure picks up where it stopped.
const fs=require("fs"), path=require("path"), D=path.join(__dirname,"data"), COURSE="https://perryvegehan.github.io/PWP_2_Months/";
(async()=>{
  const page=await (await fetch(COURSE)).text(), line=page.split("\n").find(l=>/^const DATA\s*=/.test(l));
  if(!line) throw Error("No `const DATA =` line on "+COURSE+": the page changed; look for the course data in its source.");
  const data=JSON.parse(line.replace(/^const DATA\s*=\s*/,"").replace(/;\s*$/,""));
  fs.writeFileSync(path.join(D,"dsa-data.json"),JSON.stringify(data));
  const lenFile=path.join(D,"dsa-len.txt"), have=new Map(fs.existsSync(lenFile)?fs.readFileSync(lenFile,"utf8").trim().split("\n").filter(Boolean).map(l=>l.split(" ")):[]);
  const ids=[...new Set(data.flatMap(d=>d.v.map(v=>v.id)))].filter(id=>!have.has(id));
  console.log(`${data.length} days, ${ids.length} video lengths to fetch`);
  const one=async id=>{for(let i=0;i<3;i++){try{const h=await (await fetch("https://www.youtube.com/watch?v="+id,{headers:{"Accept-Language":"en"}})).text(), m=/"lengthSeconds":"(\d+)"/.exec(h); if(m) return m[1];}catch{} await new Promise(r=>setTimeout(r,1500));} return null;};
  const failed=[]; for(let i=0;i<ids.length;i+=4) await Promise.all(ids.slice(i,i+4).map(async id=>{const s=await one(id); s?have.set(id,s):failed.push(id);}));
  fs.writeFileSync(lenFile,[...have].map(([a,b])=>a+" "+b).join("\n")+"\n");
  console.log(failed.length?`Failed: ${failed.join(" ")}. Run again to retry them.`:"All lengths saved. Now run: node _tools/make-videos.js");
})();
