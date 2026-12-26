import fs from 'fs';const ids=process.argv.slice(2);
for(const f of fs.readdirSync('.')){if(!/^[a-z-]+\.(pyq|sqp|cbq|ncert|exemplar)\.ts$/.test(f))continue;for(const r of JSON.parse(/\[\] = ([\s\S]*);\n?$/.exec(fs.readFileSync(f,'utf8'))[1]))if(ids.some(i=>r.id==='C12B-'+i))console.log(r.id,'\n',r.questionText,'\n')}
