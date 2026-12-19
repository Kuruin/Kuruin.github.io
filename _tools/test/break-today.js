// Page test for /today. Runs in a browser on the local server: load this file into the open /today page, then run `await breakToday()`.
// Loads /today in frames at many widths with a fake date and saved data. Sync is switched off while it runs, so nothing reaches Firebase; storage is restored after.
// Every line should end in ok, or report behaviour you expect.
window.breakToday=async()=>{
  const K="today-plan-v1",T="tcs-syllabus-v1",M="sync-v1",keep=[localStorage.getItem(K),localStorage.getItem(T),localStorage.getItem(M)],out=[],wait=ms=>new Promise(r=>setTimeout(r,ms));
  localStorage.removeItem(M);
  const src=await (await fetch("/today/",{cache:"no-store"})).text();
  const put=(a,b)=>{a==null?localStorage.removeItem(K):localStorage.setItem(K,typeof a==="string"?a:JSON.stringify(a));b==null?localStorage.removeItem(T):localStorage.setItem(T,typeof b==="string"?b:JSON.stringify(b));};
  async function open(W,when,{font,block}={}){
    const f=document.createElement("iframe"); f.style.cssText=`width:${W}px;height:800px;position:fixed;left:0;top:0;opacity:.01`;
    const pre=`<base href="/today/"><script>const RD=Date;window.__t=${when?`new RD("${when}").getTime()`:"RD.now()"};window.Date=class extends RD{constructor(...a){a.length?super(...a):super(window.__t)}static now(){return window.__t}};window.errs=[];onerror=m=>errs.push(m);${block?"Storage.prototype.setItem=()=>{throw new Error('blocked')};":""}<\/script>`;
    f.srcdoc=src.replace('<meta charset="utf-8">','<meta charset="utf-8">'+pre); document.body.append(f); await new Promise(r=>f.onload=r);
    const d=f.contentDocument; if(font) d.documentElement.style.fontSize=font; await d.fonts.load("16px Inter"); await wait(30); return {f,d,w:f.contentWindow};
  }
  const inspect=({d,w})=>{const is=[]; d.querySelectorAll("details").forEach(x=>x.open=true);
    const W=d.documentElement.clientWidth; if(d.documentElement.scrollWidth>W) is.push("overflow "+d.documentElement.scrollWidth);
    d.querySelectorAll("main *").forEach(e=>{const r=e.getBoundingClientRect(); if(r.width&&r.right>W+1) is.push("past edge: "+e.tagName+" "+e.textContent.slice(0,20));});
    const tap=e=>{const h=e.getBoundingClientRect().height, a=w.getComputedStyle(e,"::after"); return a.content!=="none"&&a.position==="absolute"?h-parseFloat(a.top)-parseFloat(a.bottom):h;}; // an ::after can widen the tap area
    d.querySelectorAll("label,button,summary").forEach(e=>{if(tap(e)<43.5) is.push("small: "+e.textContent.slice(0,20)+" "+tap(e).toFixed(0));});
    d.querySelectorAll(".blk").forEach(e=>{const c=[...e.children].map(x=>x.getBoundingClientRect()); for(let i=0;i<c.length;i++)for(let j=i+1;j<c.length;j++) if(c[i].right>c[j].left+1&&c[j].right>c[i].left+1&&c[i].bottom>c[j].top+1&&c[j].bottom>c[i].top+1) is.push("overlap: "+e.textContent.slice(0,30));});
    if(/undefined|NaN|null|Invalid/.test(d.body.innerText)) is.push("bad text"); if(w.errs.length) is.push("error "+w.errs[0]); return [...new Set(is)].slice(0,4).join("; ")||"ok";};
  const dl=d=>d.querySelector("dl").innerText.replace(/\s+/g," ");
  const P=Plan, half=P.blank(); for(let d=P.START,i=0;d<"2027-01-16";d=P.add(d,1),i++) for(const b of P.schedule(half,d).days[0].blocks) if((i*7+b.at)%11) P.toggle(half,P.schedule(half,d).days[0].blocks.find(x=>x.key===b.key),d);
  const ok=P.blank(); for(let d=P.START;d<"2027-02-08";d=P.add(d,1)) for(const k of P.schedule(ok,d).days[0].blocks.map(b=>b.key)) P.toggle(ok,P.schedule(ok,d).days[0].blocks.find(b=>b.key===k),d); const seen=(s,d)=>{for(const id in P.VIDS){P.VIDS[id].forEach((_,i)=>P.tickVideo(s,id,i,true,d)); if(s.p[id]?.length===P.T[id].n) P.setDone(s,id,P.T[id].n,d);}}; // as the page does on the last video seen(ok,"2027-02-07"); // finished topics have their videos ticked
  const full=P.blank(); seen(full,"2027-02-01"); for(const id in P.T) P.setDone(full,id,P.T[id].n,"2027-02-01"); const one=structuredClone(full); P.setDone(one,"d60",0,"2027-02-01");
  const cases={empty:[null,null,"2026-12-17T07:30"],"16 Jan, some missed":[{p:half.p,x:half.x},half.tcs,"2027-01-16T10:00"],"nothing done by 1 March":[null,null,"2027-03-01T13:00"],"one lesson left":[{p:one.p,x:{},w:one.w},one.tcs,"2027-02-02T16:00"],"8 Feb on time":[{p:ok.p,x:{},w:ok.w},ok.tcs,"2027-02-08T11:00"],"all finished":[{p:full.p,x:{},w:full.w},full.tcs,"2027-02-10T16:00"],"junk saved":['[1,2]','"x"',"2026-12-17T07:30"],"junk inside":[{p:{n1:"a",zz:[1],r1:[null,5]},x:[]},{n2:7,n3:null},"2026-12-20T16:00"]};
  for(const [n,[a,b,when]] of Object.entries(cases)){const r=[]; for(const W of [280,320,375,520,521,768,1280]){put(a,b); const o=await open(W,when); r.push(W+" "+inspect(o)); if(W===375) out.push("["+n+"] "+o.d.querySelector("h1").textContent+" | "+o.d.querySelector("[role=status]").textContent+" | now: "+(o.d.querySelector(".now b")?.textContent||"-")+" | "+dl(o.d)); o.f.remove();} out.push("   "+(r.every(x=>x.endsWith(" ok"))?"all widths ok":r.filter(x=>!x.endsWith(" ok")).join(" // ")));}
  for(const font of ["24px","32px"]) for(const W of [320,375,1280]){put({p:half.p,x:{}},half.tcs); const o=await open(W,"2027-01-16T10:00",{font}); out.push(`text ${font} ${W}: ${inspect(o)}`); o.f.remove();}
  // behaviour
  put(null,null); let o=await open(375,"2026-12-18T11:00"), d=o.d, bx=()=>[...d.querySelectorAll("[data-block]")];
  bx().forEach(b=>b.click()); out.push("tick all: "+d.querySelector("[role=status]").textContent+" saved "+Object.keys(JSON.parse(localStorage.getItem(K)).p)+" tcs "+localStorage.getItem(T));
  o.w.__t=new Date("2026-12-19T04:01").getTime(); o.w.dispatchEvent(new Event("pageshow")); out.push("after midnight: "+d.querySelector("h1").textContent+" | "+bx().filter(b=>b.checked).length+" ticked | "+d.querySelector(".blk b").textContent+" "+d.querySelector(".blk small").textContent);
  bx().forEach(b=>b.click()); out.push("day 2 tcs: "+localStorage.getItem(T));
  o.w.__t=new Date("2026-12-21T07:00").getTime(); bx()[0].click(); out.push("stale tick after date change: "+d.querySelector("h1").textContent+" ticked "+bx().filter(b=>b.checked).length);
  // /tcs tick and untick show up
  let t=JSON.parse(localStorage.getItem(T)); t.r2="2026-12-19"; localStorage.setItem(T,JSON.stringify(t)); o.w.dispatchEvent(new StorageEvent("storage",{key:T})); out.push("ticked r2 on /tcs: "+d.querySelector('[data-topic=r2]').checked); delete t.r2; delete t.n1; localStorage.setItem(T,JSON.stringify(t)); o.w.dispatchEvent(new StorageEvent("storage",{key:T})); out.push("unticked on /tcs: r2 "+d.querySelector('[data-topic=r2]').checked+", n1 "+d.querySelector('[data-topic=n1]').closest("label").innerText.replace(/\s+/g," "));
  // mis-tap keeps partial progress; focus and open state survive
  const jd=d.querySelector("[data-k=sb]"); jd.open=true; const j=()=>d.querySelector('[data-topic=j3]'); const a0=j().closest("label").innerText; j().focus(); j().click(); j().click(); out.push("mis-tap restored: "+(a0===j().closest("label").innerText)+" focus "+(d.activeElement===j())+" open "+jd.open);
  // link in a row doesn't tick
  const l=d.querySelector(".blk a"); l.addEventListener("click",e=>e.preventDefault()); const c0=bx().filter(b=>b.checked).length; l.click(); out.push("link ticks row: "+(c0!==bx().filter(b=>b.checked).length)+" "+l.href);
  // sync box shows its start state, and the one-time code is gone
  out.push("sync box: "+d.getElementById("cloud").textContent.includes("Get a sync code")+", old code gone "+!d.getElementById("copy")); o.f.remove();
  put(null,null); o=await open(375,"2026-12-17T07:30",{block:true}); o.d.querySelector("[data-block]").click(); out.push("blocked: "+o.d.getElementById("warn").textContent+" ticked "+o.d.querySelector("[data-block]").checked); o.f.remove();
  put(keep[0],keep[1]); keep[2]==null?localStorage.removeItem(M):localStorage.setItem(M,keep[2]); return out.join("\n");
};
