// Sync logic tests, against a fake Firebase and two fake devices. Run: node _tools/test/sync-test.js
const fs=require("fs"), path=require("path"), vm=require("vm"), A=require("assert");
const src=fs.readFileSync(path.join(__dirname,"..","..","sync.js"),"utf8")+"\n;Sync";
const tick=()=>new Promise(r=>setTimeout(r,0)), settle=async(n=30)=>{for(let i=0;i<n;i++) await tick();};

// One fake Firebase: PUT replaces the doc, GET reads it, every open stream hears each write.
function server(){
  const s={docs:{},puts:0,streams:new Set()};
  s.fetch=async(url,o={})=>{const k=url.split("/sync/")[1].replace(".json","");
    if(o.method==="PUT"){s.puts++; const d=JSON.parse(o.body); s.docs[k]=JSON.parse(JSON.stringify(d,(a,v)=>isObjEmpty(v)?undefined:v)); for(const e of s.streams) if(e.k===k) e.emit(s.docs[k]);}
    return {ok:true,json:async()=>s.docs[k]??null};};
  return s;
}
const isObjEmpty=v=>v&&typeof v==="object"&&!Array.isArray(v)&&!Object.keys(v).length; // Firebase drops empty objects

// One fake device: its own storage, page events and a stream to the server.
function device(s){
  const store={}, ls={getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>{delete store[k]}};
  const ev={}, on=(t,f)=>{(ev[t]??=[]).push(f)};
  class ES{constructor(u){this.k=u.split("/sync/")[1].replace(".json",""); this.h={}; s.streams.add(this); setTimeout(()=>this.emit(s.docs[this.k]??null),0);}
    addEventListener(t,f){this.h[t]=f} emit(doc){this.h.put?.({data:JSON.stringify({path:"/",data:doc})})} close(){s.streams.delete(this)}}
  const ctx={localStorage:ls,fetch:s.fetch,EventSource:ES,addEventListener:on,dispatchEvent:e=>{(ev[e.type]||[]).forEach(f=>f(e))},
    StorageEvent:class{constructor(t,o){this.type=t;Object.assign(this,o)}},document:{hidden:false,addEventListener(){},activeElement:null},
    navigator:{onLine:true},crypto:require("crypto").webcrypto,setTimeout,clearTimeout,setInterval:()=>0,Date,JSON,Object,Array,Set,Uint8Array,Promise,Math,String};
  const Sync=vm.runInNewContext(src,ctx);
  return {Sync,ls,store,refreshed:()=>((ev.storage||[]).length),save:(k,v)=>{ls.setItem(k,JSON.stringify(v)); Sync.changed();}};
}

(async()=>{
  // merge keeps everything ticked on either side
  const {Sync:M}=device(server());
  A.deepEqual(M.merge({p:{n1:["a"],n2:["a","b"]},w:{n1:{0:"2026-12-19"}}},{p:{n1:["a","b"]},w:{n1:{0:"2026-12-18",1:"2026-12-19"}},x:{"k@10":1}}),
    {p:{n1:["a","b"],n2:["a","b"]},w:{n1:{0:"2026-12-18",1:"2026-12-19"}},x:{"k@10":1}});

  // a new code with no ticks yet: one write, then quiet (it once re-sent forever)
  const s=server(), a=device(s); await a.Sync.start(); await settle();
  const code=JSON.parse(a.ls.getItem("sync-v1")).code; A.match(code,/^PREP-[A-Z0-9]{4}$/); A.equal(s.puts,1,"one write for an empty new code");

  // one tick, one write
  a.save("tcs-syllabus-v1",{n1:"2026-12-19"}); await new Promise(r=>setTimeout(r,450)); await settle();
  A.equal(s.puts,2,"one write per change"); A.equal(JSON.parse(s.docs[code].d["tcs-syllabus-v1"]).n1,"2026-12-19");

  // a second device with its own tick joins: both ticks end up on both devices
  const b=device(s); b.ls.setItem("tcs-syllabus-v1",JSON.stringify({r2:"2026-12-18"}));
  await b.Sync.join(code.toLowerCase().replace("-","")); await settle();
  const both={n1:"2026-12-19",r2:"2026-12-18"};
  A.deepEqual(JSON.parse(b.ls.getItem("tcs-syllabus-v1")),both); A.deepEqual(JSON.parse(a.ls.getItem("tcs-syllabus-v1")),both,"live to the first device");

  // an untick travels too, and nothing bounces back and forth
  const before=s.puts; b.save("tcs-syllabus-v1",{n1:"2026-12-19"}); await new Promise(r=>setTimeout(r,450)); await settle(60);
  A.deepEqual(JSON.parse(a.ls.getItem("tcs-syllabus-v1")),{n1:"2026-12-19"}); A.equal(s.puts,before+1,"no echo writes");

  // bad and unknown codes
  const c=device(s); await c.Sync.join("hello"); A.equal(c.ls.getItem("sync-v1"),null); await c.Sync.join("PREP-ZZZZ"); A.equal(c.ls.getItem("sync-v1"),null);

  // stopping keeps the ticks
  a.Sync.leave(); A.equal(a.ls.getItem("sync-v1"),null); A.ok(a.ls.getItem("tcs-syllabus-v1"));
  console.log("SYNC OK"); process.exit(0);
})().catch(e=>{console.error(e); process.exit(1);});
