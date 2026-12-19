// Lists every Campus Monk video (TCS NQT 2027 course 843502) through its public preview API, no login needed.
// Writes data/cm-videos.txt: one line per video, "folder > subfolder > video > HH:MM:SS". Skips DSA, coding challenge, mock and weekly-test folders.
// Run: node _tools/cm-walk.js   (takes a minute or two)
const B='https://api.classplusapp.com/v2/course/preview/content/list/eyJjb3Vyc2VJZCI6Ijg0MzUwMiIsInR1dG9ySWQiOm51bGwsIm9yZ0lkIjo0NDAzMiwiY2F0ZWdvcnlJZCI6bnVsbH0=';
const out=[];
async function walk(fid,path,d){for(let off=0;;off+=50){const r=await fetch(`${B}?folderId=${fid}&limit=50&offset=${off}`).then(r=>r.json()).catch(()=>({}));const L=Array.isArray(r.data)?r.data:[];
 for(const c of L){if(c.contentType===1){if(d<5&&!/DSA|Coding Challenge|Mock|Weekly Test/i.test(c.name)||d>0&&d<5) await walk(c.id,[...path,c.name],d+1)} else if(c.contentType===2) out.push([...path,c.name,c.duration].join(' > '));}
 if(L.length<50)break;}}
walk(0,[],0).then(()=>require('fs').writeFileSync(require('path').join(__dirname,'data','cm-videos.txt'),out.join('\n')));
