import sys,json,urllib.request,urllib.parse,time
UA={"User-Agent":"VC64DocResearch/1.0 (https://www.youtube.com/@videoclub64)"}
def api(p):
    p.update(format="json")
    u="https://commons.wikimedia.org/w/api.php?"+urllib.parse.urlencode(p)
    for i in range(4):
        try: return json.load(urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=30))
        except Exception as e: print("ERR",e,file=sys.stderr); time.sleep(8*(i+1))
def members(cat,n=200):
    r=api(dict(action="query",generator="categorymembers",gcmtitle="Category:"+cat,gcmlimit=n,gcmtype="file|subcat",prop="imageinfo",iiprop="url|size|extmetadata",iiextmetadatafilter="LicenseShortName|DateTimeOriginal"))
    out=[]
    for p in ((r or {}).get("query",{}).get("pages",{}) or {}).values():
        ii=(p.get("imageinfo") or [{}])[0]; m=ii.get("extmetadata",{})
        out.append((p["title"],ii.get("width"),ii.get("height"),m.get("LicenseShortName",{}).get("value",""),(m.get("DateTimeOriginal",{}).get("value","") or "")[:30],ii.get("url","")))
    return out
if __name__=="__main__":
    for c in sys.argv[1:]:
        print("##",c)
        for t in members(c): print(" | ".join(str(x) for x in t[:5]))
        time.sleep(3)
