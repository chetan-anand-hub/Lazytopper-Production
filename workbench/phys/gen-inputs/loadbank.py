import re,json,glob,sys
def load(d):
  rows={}
  for f in glob.glob(d+'/*.ts'):
    if f.endswith('index.ts'): continue
    t=open(f).read()
    m=re.search(r'C12PRow\[\] = (\[.*\]);\s*$',t,re.S)
    if m:
      for r in json.loads(m[1]): r['_file']=f.split('/')[-1]; rows[r['id']]=r
  return rows
if __name__=='__main__':
  rows=load(sys.argv[1]); json.dump(rows,open(sys.argv[2],'w'),ensure_ascii=False); print(len(rows))
