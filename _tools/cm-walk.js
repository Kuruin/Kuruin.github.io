// Lists every Campus Monk video of a course through its public preview API, no login needed.
// Courses: 843502 (the old TCS NQT 2027 course, used by /today) and 904947 (New Sankalp 10.0, used by /today-test).
// Writes one line per video, "folder > subfolder > video > HH:MM:SS". Skips DSA, coding, mock, weekly-test, live-class, SQL, interview and company folders.
// Run: node _tools/cm-walk.js            old course into data/cm-videos.txt
//      node _tools/cm-walk.js sankalp    New Sankalp 10.0 into data/cm-sankalp-videos.txt   (each takes a minute or two)
const NEW=process.argv[2]==="sankalp", COURSE=NEW?"904947":"843502", OUT=NEW?"cm-sankalp-videos.txt":"cm-videos.txt";
const B='https://api.classplusapp.com/v2/course/preview/content/list/'+Buffer.from(JSON.stringify({courseId:COURSE,tutorId:null,orgId:44032,categoryId:null})).toString("base64");
const out=[];
async function walk(fid,path,d){for(let off=0;;off+=50){const r=await fetch(`${B}?folderId=${fid}&limit=50&offset=${off}`).then(r=>r.json()).catch(()=>({}));const L=Array.isArray(r.data)?r.data:[];
 for(const c of L){if(c.contentType===1){if(d<5&&!/DSA|Coding Challenge|Mock|Weekly Test|Live Classes|Technical\(|SQL|Interview|Company Specific/i.test(c.name)||d>0&&d<5) await walk(c.id,[...path,c.name],d+1)} else if(c.contentType===2) out.push([...path,c.name,c.duration].join(' > '));}
 if(L.length<50)break;}}
walk(0,[],0).then(()=>require('fs').writeFileSync(require('path').join(__dirname,'data',OUT),out.join('\n')));
