import sys, json, urllib.request, urllib.parse
UA={"User-Agent":"VC64DocResearch/1.0 (https://www.youtube.com/@videoclub64) python-urllib"}
def api(params):
    params.update(format="json")
    u="https://commons.wikimedia.org/w/api.php?"+urllib.parse.urlencode(params)
    return json.load(urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=30))
def search(q, ns=6, n=20, ftype=None):
    sq=q+(f" filetype:{ftype}" if ftype else "")
    r=api(dict(action="query",generator="search",gsrsearch=sq,gsrnamespace=ns,gsrlimit=n,prop="imageinfo",iiprop="url|size|extmetadata|mime|duration",iiextmetadatafilter="LicenseShortName|Artist|DateTimeOriginal|ImageDescription"))
    out=[]
    for p in (r.get("query",{}).get("pages",{}) or {}).values():
        ii=p.get("imageinfo",[{}])[0]; m=ii.get("extmetadata",{})
        g=lambda k:(m.get(k,{}).get("value","") or "")[:80].replace("\n"," ")
        out.append((p["title"],ii.get("width"),ii.get("height"),ii.get("mime"),ii.get("duration"),g("LicenseShortName"),g("DateTimeOriginal")))
    return out
if __name__=="__main__":
    ft=sys.argv[2] if len(sys.argv)>2 else None
    for t in search(sys.argv[1], ftype=ft): print(" | ".join(str(x) for x in t))
