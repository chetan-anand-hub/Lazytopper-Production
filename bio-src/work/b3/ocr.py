import sys,re,os,subprocess,pymupdf
sys.path.insert(0,os.path.dirname(__file__))
for path in sys.argv[1:]:
    c="ocr/"+re.sub(r"\W+","_",path.split("Biology/",1)[-1])+".txt"
    if os.path.exists(c): continue
    out=[]
    for i,pg in enumerate(pymupdf.open(path)):
        pg.get_pixmap(dpi=200,colorspace=pymupdf.csGRAY).save("ocr/_p.png")
        t=subprocess.run(["tesseract","ocr/_p.png","-","-l","eng","--psm","4"],capture_output=True,text=True,env={**os.environ,"OMP_THREAD_LIMIT":"1"}).stdout
        out.append(f"== p{i+1}");out+=[l.strip() for l in t.split("\n") if l.strip()]
    open(c,"w").write("\n".join(out))
    print(path[-30:],len(out),flush=True)
