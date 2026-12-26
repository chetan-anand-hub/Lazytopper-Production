import json,pymupdf,glob
from PIL import Image,ImageDraw
a=json.load(open('/tmp/bx_all.json'));o=json.load(open('/tmp/bx_old.json'))
# ids kept as new rows by the generator
src=open('/dev/null')
import re,os
kept=set()
for f in glob.glob('/tmp/b5_all/**/*.ts',recursive=True):
    kept|=set(re.findall(r"C12B-PYQ-20[0-9]{2}[-A-Z0-9]*?-\d\dB?(?![-\w])",open(f).read()))
new={k:v for k,v in a.items() if k not in o and k in kept}
json.dump(new,open('boxes_board3.json','w'),indent=1)
print(len(new))
for k,v in new.items(): print(k,v['pdf'],[(f['page'],[round(x) for x in f['bbox']]) for f in v['figures']])
