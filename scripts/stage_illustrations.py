"""Stage only reviewed, rights-cleared, referenced public raster artwork."""
import hashlib, io, json, pathlib, re, shutil
from PIL import Image
PATTERN = re.compile(r"illustrations/(?:[A-Za-z0-9_-]+/)*[A-Za-z0-9_-]+\.(webp|avif|png|jpg|jpeg)")
def stage(root=pathlib.Path("."), out=pathlib.Path("_site")):
    root, out = pathlib.Path(root), pathlib.Path(out)
    manifest = json.loads((root/"illustrations/manifest.json").read_text())
    if manifest.get("version") != 1: raise ValueError("Illustration schema")
    assets = {}
    def asset(a):
        if not isinstance(a,dict): raise ValueError("Invalid illustration")
        src=a.get("src","")
        if not isinstance(src,str) or not PATTERN.fullmatch(src): raise ValueError("Unsafe illustration path")
        for k in ("alt","rightsEvidence","reviewEvidence"):
            if not isinstance(a.get(k),str) or not a[k].strip(): raise ValueError("Missing illustration "+k)
        if a.get("publicDistribution") is not True or a.get("approved") is not True: raise ValueError("Artwork not approved")
        for k in ("width","height"):
            if type(a.get(k)) is not int or not 1<=a[k]<=8192: raise ValueError("Invalid image dimensions")
        p=root/src
        if p.resolve()!=root.resolve()/src or not p.is_file(): raise ValueError("Missing or linked artwork")
        data=p.read_bytes()
        if not data or len(data)>2_000_000 or hashlib.sha256(data).hexdigest()!=a.get("sha256"): raise ValueError("Artwork size or checksum")
        with Image.open(io.BytesIO(data)) as image:
            expected={"jpg":"JPEG","jpeg":"JPEG","png":"PNG","webp":"WEBP","avif":"AVIF"}[p.suffix[1:]]
            if image.format!=expected or image.size!=(a["width"],a["height"]) or getattr(image,"n_frames",1)!=1: raise ValueError("Artwork format or dimensions mismatch")
            image.verify()
        if src in assets and assets[src]!=a["sha256"]: raise ValueError("Conflicting asset digest")
        assets[src]=a["sha256"]
    if manifest.get("header") is not None: asset(manifest["header"])
    for ident,a in manifest.get("covers",{}).items():
        if not re.fullmatch(r"[1-9][0-9]*",ident): raise ValueError("Invalid cover book id")
        asset(a)
    for ident,entries in manifest.get("books",{}).items():
        if not re.fullmatch(r"[1-9][0-9]*",ident): raise ValueError("Invalid book id")
        for a in entries:
            if a.get("mode") not in ("classic","pdf") or a.get("kind") not in ("chapter","inline") or type(a.get("page")) is not int or a["page"]<1 or not isinstance(a.get("anchor"),str) or not a["anchor"].strip(): raise ValueError("Invalid legacy anchor")
            asset(a)
    native=json.loads((out/"native-books/manifest.json").read_text())
    for e in native["books"]:
        book=json.loads((out/"native-books"/str(e["id"])/e["version"]/"book.json").read_text())
        blocks=set()
        for c in book["chapters"]:
            if c.get("headerImage") is not None: asset(c["headerImage"])
            blocks.update(b["id"] for b in c["blocks"])
        anchors=set()
        for a in book.get("illustrations",[]):
            anchor=a.get("afterBlock")
            if not isinstance(anchor,str) or anchor not in blocks or anchor in anchors: raise ValueError("Missing or duplicate scene anchor")
            if a.get("layout","scene") not in ("scene","spot","wide"): raise ValueError("Invalid scene layout")
            anchors.add(anchor);asset(a)
    dest=out/"illustrations";dest.mkdir(parents=True,exist_ok=True)
    for src in assets:
        target=out/src;target.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(root/src,target)
    (dest/"manifest.json").write_text(json.dumps(manifest),encoding="utf-8")
    print("Staged",len(assets),"approved referenced illustrations; no unreferenced artwork copied.")
if __name__=="__main__": stage()
