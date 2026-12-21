// cbq.mjs <lazytopper dir> <perPaper source report> [write]: CBQ_REPORT.md from the committed bank via the generator's own cbqReport()
import fs from 'fs';import path from 'path';import {pathToFileURL as u} from 'url';
const [L,src,w]=process.argv.slice(2);const g=await import(u(path.resolve(L,'scripts/c12phys/rowsToTs.mjs')));const B=path.resolve(L,'src/data/questionBanks/class12/physics');
let rows=[];for(const f of fs.readdirSync(B).filter(f=>/\.(pyq|sqp|cbq|ncert|exemplar|authored)\.ts$/.test(f)))rows.push(...g.bankFileRows(fs.readFileSync(path.join(B,f),'utf8')).map?.(x=>Array.isArray(x)?x[1]:x)??[]);
if(typeof rows[0]==='string')rows=rows.map(x=>JSON.parse(x));
const t=fs.readFileSync(src,'utf8').split('## Per source paper')[1].split('## Bank rows')[0];
const pp=[...t.matchAll(/^\| (.+?) \| (\d+) \| ([\d.]+) \| ([\d.]+) \| \d+% \|$/gm)].map(m=>[m[1],+m[2],+m[3],+m[4]]);
const {chapters,bands}=g.readCurriculum(path.resolve(L));
const out=g.cbqReport(rows,pp,bands,Object.fromEntries(Object.entries(chapters).map(([k,c])=>[k,c.title])));
const cur=fs.readFileSync(path.join(B,'CBQ_REPORT.md'),'utf8');console.log('rows',rows.length,'papers',pp.length,'equals committed:',out===cur);if(w)fs.writeFileSync(path.join(B,'CBQ_REPORT.md'),out);
