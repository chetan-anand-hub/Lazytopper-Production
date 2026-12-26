import fs from 'fs';
const [ch,n]=process.argv.slice(2);
for(const g of ['pyq','sqp','cbq','ncert','exemplar']){const t=fs.readFileSync(`${ch}.${g}.ts`,'utf8');for(const r of JSON.parse(/\[\] = ([\s\S]*);\n?$/.exec(t)[1]))console.log(`${r.id.slice(5)} [${r.marks}${r.isCompetencyBased?'*':''}] ${r.questionText.replace(/\s+/g,' ').slice(0,+n)}`)}
