import { readFileSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
const B="/home/claude/wt/bio-infra-1/lazytopper/src/data/questionBanks/class12/physics/";
const g2s={pyq:"board",sqp:"sqp",cbq:"cbse-practice",ncert:"ncert",exemplar:"ncert-exemplar"};
const P={A:"A",B:"B",C:"C",D:"E",E:"D"};const out=[];
for(const n of readdirSync(B)){const m=/\.(pyq|sqp|cbq|ncert|exemplar)\.ts$/.exec(n);if(!m)continue;
 const t=readFileSync(B+n,"utf8");for(const r of JSON.parse(/: C12PRow\[\] = ([\s\S]*);\n?$/.exec(t)[1])){
  const q={...r,source:/COMPTT/.test(r.id)?"comptt":g2s[m[1]],section:P[r.section],inSyllabus2026_27:true,sourceDoc:r.sourcePaper.replace(/ · Q.*$/,"")};
  if(r.requiresDiagram)q.figure=r.diagramDescription;q.solutionFigure=r.solutionFigureSpec;
  if(r.pinNote==="non-standard-pattern"&&r.printedMarks){q.marks=r.printedMarks}
  if(q.source==="sqp")delete q.sourceDoc; out.push(q);}}
mkdirSync("/tmp/eq",{recursive:true});writeFileSync("/tmp/eq/all_rows.json",JSON.stringify(out));console.log(out.length);
