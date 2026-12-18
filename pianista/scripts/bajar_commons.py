# Descarga originales de Commons calculando la ruta de upload.wikimedia.org (sin API)
import sys,hashlib,urllib.request,urllib.parse,time,os,json
UA={"User-Agent":"VC64DocResearch/1.0 (https://www.youtube.com/@videoclub64)"}
def url(fn):
    fn=fn.replace("File:","").replace(" ","_")
    h=hashlib.md5(fn.encode()).hexdigest()
    return f"https://upload.wikimedia.org/wikipedia/commons/{h[0]}/{h[:2]}/{urllib.parse.quote(fn)}"
def thumb(fn,w=1920):
    fn=fn.replace("File:","").replace(" ","_")
    h=hashlib.md5(fn.encode()).hexdigest(); q=urllib.parse.quote(fn)
    suf=".jpg" if fn.lower().endswith((".tif",".tiff",".webm",".png"))==False else (".png" if fn.lower().endswith(".png") else ".jpg")
    return f"https://upload.wikimedia.org/wikipedia/commons/thumb/{h[0]}/{h[:2]}/{q}/{w}px-{q}"
def bajar(fn,dest):
    if os.path.exists(dest) and os.path.getsize(dest)>1000: return "ya"
    for i in range(6):
        try:
            u=url(fn) if (i%2==1 or fn.endswith(".webm")) else thumb(fn)
            d=urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=120).read()
            open(dest,"wb").write(d); return f"ok {len(d)//1024}KB"
        except Exception as e:
            err=str(e)
            if "404" in err: return "404"
            time.sleep(40*(i+1))
    return "ERR "+err
if __name__=="__main__":
    lista=json.load(open(sys.argv[1])); out=sys.argv[2]
    for k,fn in lista.items():
        ext=os.path.splitext(fn)[1].lower().replace(".jpeg",".jpg")
        print(k,bajar(fn,os.path.join(out,k+ext)),fn,flush=True); time.sleep(20)
