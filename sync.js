// Sync code: one fixed code, like PREP-7Q4M, shared by every device. The ticks live online in Firebase under /sync/<code>,
// so a tick on one device shows on the others within seconds. Used by /today and /tcs; both save to the same two keys.
// Online copy: {d: {key: the key's saved text}, t: when it was written, by: which device wrote it}.
// Each device keeps "sync-v1" = {code, by, t: the online copy it last matched, dirty: when it last changed without being sent}.
const Sync=(()=>{
  const DB="https://kuruin-prep-default-rtdb.asia-southeast1.firebasedatabase.app", KEYS=["today-plan-v1","tcs-syllabus-v1"], META="sync-v1";
  const ABC="ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // no 0/O, 1/I/L, so a code is easy to read out and type
  const isObj=d=>d&&typeof d==="object"&&!Array.isArray(d);
  const url=c=>`${DB}/sync/${c}.json`;
  const getMeta=()=>{try{const m=JSON.parse(localStorage.getItem(META));return isObj(m)&&/^[A-Z]{3,10}-[A-Z0-9]{4}$/.test(m.code)?m:null;}catch{return null;}};
  const setMeta=m=>{try{m?localStorage.setItem(META,JSON.stringify(m)):localStorage.removeItem(META);}catch{}};
  const mine=()=>Object.fromEntries(KEYS.map(k=>[k,localStorage.getItem(k)]).filter(x=>x[1]!=null));
  let es=null, status="off", note="", timer=0, retry=0, sent=new Set(); // sent: times of writes still on their way
  const mounts=new Set();

  // Joining two sets of ticks keeps everything ticked on either side: the longer list of finished blocks, the earlier date.
  const merge=(a,b)=>Array.isArray(a)&&Array.isArray(b)?(b.length>a.length?b:a)
    :isObj(a)&&isObj(b)?Object.fromEntries([...new Set([...Object.keys(a),...Object.keys(b)])].map(k=>[k,k in a&&k in b?merge(a[k],b[k]):k in a?a[k]:b[k]]))
    :typeof a==="string"&&typeof b==="string"&&b<a?b:a;
  const parse=s=>{try{return JSON.parse(s);}catch{return null;}};
  const mergeAll=(x,y)=>Object.fromEntries([...new Set([...Object.keys(x),...Object.keys(y)])].map(k=>[k,x[k]==null?y[k]:y[k]==null?x[k]:JSON.stringify(merge(parse(x[k]),parse(y[k])))]));
  // Write ticks into this browser and tell the page, the same way another tab's change would.
  function write(d){
    let changed=false;
    for(const k of KEYS) if(typeof d[k]==="string"&&d[k]!==localStorage.getItem(k)){localStorage.setItem(k,d[k]); changed=true;}
    if(changed) dispatchEvent(new StorageEvent("storage",{key:null}));
  }

  function set(s,n=""){status=s; note=n; paint();}
  async function push(){
    const m=getMeta(); if(!m) return; clearTimeout(timer);
    const t=Date.now(), dirty=m.dirty; sent.add(t);
    try{
      const r=await fetch(url(m.code),{method:"PUT",body:JSON.stringify({d:mine(),t,by:m.by})}); if(!r.ok) throw 0;
      const now=getMeta(); if(!now||now.code!==m.code) return;
      now.t=t; if(now.dirty===dirty) now.dirty=0; setMeta(now); set("on"); retry=0;
      if(now.dirty) push();
    }catch{sent.delete(t); set("wait"); clearTimeout(timer); timer=setTimeout(push,Math.min(60000,2000*2**retry++));}
  }
  // The online copy changed (or this is the first look at it).
  function seen(doc){
    const m=getMeta(); if(!m) return;
    if(!isObj(doc)||!doc.t) return push();                 // nothing online yet: put this device's ticks there
    const d=isObj(doc.d)?doc.d:{};                           // Firebase drops an empty list of ticks
    if(doc.by===m.by&&(doc.t<=m.t||sent.has(doc.t))) return status==="sending"?0:set("on"); // our own write coming back
    if(m.dirty){write(mergeAll(mine(),d)); m.t=doc.t; setMeta(m); return push();}
    write(d); m.t=doc.t; setMeta(m); set("on");
  }
  function listen(){
    if(es) es.close(); const m=getMeta(); if(!m||typeof EventSource==="undefined") return;
    es=new EventSource(url(m.code));
    const whole=()=>fetch(url(m.code)).then(r=>r.ok?r.json():Promise.reject()).then(seen).catch(()=>set("wait"));
    es.addEventListener("put",e=>{const v=parse(e.data); if(v&&v.path==="/") seen(v.data); else whole();});
    es.addEventListener("patch",whole);
    es.onerror=()=>{if(navigator.onLine===false) set("wait");};
  }

  // Called by the pages after every save.
  function changed(){const m=getMeta(); if(!m) return; m.dirty=Date.now(); setMeta(m); set("sending"); clearTimeout(timer); timer=setTimeout(push,400);}
  const newCode=()=>"PREP-"+Array.from(crypto.getRandomValues(new Uint8Array(4)),b=>ABC[b%ABC.length]).join("");
  async function start(){
    set("busy","Making your code…");
    try{
      let code; for(let i=0;i<5;i++){const c=newCode(), r=await fetch(url(c)); if(!r.ok) throw 0; if(await r.json()===null){code=c;break;}}
      if(!code) throw 0;
      setMeta({code,by:newCode().slice(5)+Date.now().toString(36),t:0,dirty:Date.now()}); await push(); listen();
    }catch{set("off","Couldn’t reach the sync service. Check your internet and try again.");}
  }
  async function join(text){
    const g=/^(PREP)-?([A-Z0-9]{4})$/.exec(String(text).toUpperCase().replace(/[\s_.]/g,""));
    if(!g) return set("off","A sync code looks like PREP-7Q4M. Check it on your other device.");
    const code=`${g[1]}-${g[2]}`; set("busy","Joining…");
    try{
      const r=await fetch(url(code)); if(!r.ok) throw 0; const doc=await r.json();
      if(!isObj(doc)||!doc.t) return set("off",`Nothing is saved under ${code}. Check the code on your other device.`);
      const d=isObj(doc.d)?doc.d:{};
      const had=Object.keys(mine()).length;
      setMeta({code,by:newCode().slice(5)+Date.now().toString(36),t:doc.t,dirty:had?Date.now():0});
      if(had){write(mergeAll(mine(),d)); await push();} else {write(d); set("on");}
      listen();
    }catch{set("off","Couldn’t reach the sync service. Check your internet and try again.");}
  }
  function leave(){if(es) es.close(); es=null; clearTimeout(timer); setMeta(null); set("off","Stopped. Your ticks stay on this device.");}

  // The box on each page. Several pages or tabs can show it; each one updates itself.
  const ago=t=>{const s=(Date.now()-t)/1000; return s<60?"just now":s<3600?`${Math.round(s/60)} min ago`:s<86400?`${Math.round(s/3600)} h ago`:new Date(t).toLocaleDateString("en-GB",{day:"numeric",month:"short"});};
  function html(){
    const m=getMeta();
    if(!m) return `<div class="sync"><button type="button" class="btn" data-sync="start"${status==="busy"?" disabled":""}>Get a sync code</button><input type="text" data-sync="code" aria-label="Sync code from your other device" placeholder="Have a code? Type it" autocomplete="off" autocapitalize="characters" spellcheck="false"><button type="button" class="btn" data-sync="join"${status==="busy"?" disabled":""}>Join</button></div>
      <p class="muted small sync-msg" role="status">${note||"Get a code on one device, then type it on your others. Ticks then stay the same everywhere, on their own."}</p>`;
    const state=status==="wait"?"Offline. Ticks are saved here and will sync when you’re back online.":status==="sending"?"Syncing…":m.t?`Synced ${ago(m.t)}.`:"Syncing…";
    return `<p class="sync-code">Your sync code <b>${m.code}</b></p>
      <div class="sync"><button type="button" class="btn" data-sync="copy">Copy code</button><button type="button" class="btn" data-sync="leave">Stop syncing here</button></div>
      <p class="muted small sync-msg" role="status">${note||state} Type this code on your other devices.</p>`;
  }
  function paint(){for(const el of mounts){if(!el.isConnected){mounts.delete(el);continue;} const f=document.activeElement, keep=el.contains(f)&&f.dataset.sync, val=el.querySelector("[data-sync=code]")?.value;
    el.innerHTML=html(); const box=el.querySelector("[data-sync=code]"); if(box&&val) box.value=val; if(keep) el.querySelector(`[data-sync=${keep}]`)?.focus();}}
  function mount(el){
    if(!el||mounts.has(el)) return; mounts.add(el); paint();
    el.addEventListener("click",async e=>{const a=e.target.closest("[data-sync]")?.dataset.sync;
      if(a==="start") start();
      else if(a==="join") join(el.querySelector("[data-sync=code]").value);
      else if(a==="leave") leave();
      else if(a==="copy"){const m=getMeta(); if(!m) return; let ok=true; try{await navigator.clipboard.writeText(m.code);}catch{ok=false;} note=ok?"Copied.":`Couldn’t copy. Your code is ${m.code}.`; paint(); note="";}});
    el.addEventListener("keydown",e=>{if(e.target.dataset.sync==="code"&&e.key==="Enter") join(e.target.value);});
  }

  // Another tab on this device started, joined or stopped syncing.
  addEventListener("storage",e=>{if(e.key===META){const m=getMeta(); if(!m){if(es) es.close(); es=null; set("off");} else if(!es) listen(); else paint();}});
  addEventListener("online",()=>{const m=getMeta(); if(m){m.dirty?push():set("on"); listen();}});
  document.addEventListener("visibilitychange",()=>{if(!document.hidden&&getMeta()){const m=getMeta(); if(m.dirty) push(); paint();}});
  setInterval(()=>{if(!document.hidden) paint();},60000);
  if(getMeta()){status="sending"; listen(); if(getMeta().dirty) push();}
  return {mount,changed,merge,start,join,leave};
})();
