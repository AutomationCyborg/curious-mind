"""Publish only explicit, version-pinned, accepted public native editions."""
import hashlib,json,pathlib,shutil,re
ROOT=pathlib.Path("native-books"); OUT=pathlib.Path("_site/native-books")
REQUIRED=("rights","sourcePages","textIntegrity","chapterStructure","metadata","admin","reader","desktop","mobile","directRoute","refresh","sourceIndependence")
def stage():
    manifest=json.loads((ROOT/"manifest.json").read_text())
    if manifest.get("schemaVersion")!=1:raise ValueError("Manifest schema")
    OUT.mkdir(parents=True,exist_ok=True); result=[]; ids=set()
    for entry in manifest["books"]:
        ident=entry["id"]; version=entry["version"]
        if not isinstance(ident,int) or ident<1 or ident in ids or not re.fullmatch(r"[a-f0-9]{16,64}",version):raise ValueError("Invalid or duplicate edition")
        ids.add(ident); src=ROOT/str(ident)/version/"book.json"; data=src.read_bytes()
        if hashlib.sha256(data).hexdigest()!=entry["sha256"]:raise ValueError("Version checksum mismatch")
        book=json.loads(data); a=entry.get("acceptance",{})
        if any(not isinstance(a.get(k),str) or not a[k].strip() for k in REQUIRED):raise ValueError("Missing recorded acceptance evidence")
        if book.get("id")!=ident or book.get("version")!=version or book.get("status")!="published" or book.get("validation",{}).get("unresolved")!=0 or book.get("validation",{}).get("structureReview") is not True:raise ValueError("Book not approved")
        if book.get("rights",{}).get("status") not in ("public-domain","licensed","owner-authorised") or not book["rights"].get("evidence") or book["rights"].get("publicDistribution") is not True:raise ValueError("Public distribution rights required")
        chapters=book.get("chapters",[]); seen=set()
        if not chapters:raise ValueError("No chapters")
        for i,c in enumerate(chapters,1):
            if c["number"]!=i or c["id"] in seen or not c["blocks"]:raise ValueError("Chapter structure invalid")
            seen.add(c["id"])
            for b in c["blocks"]:
                if b["id"] in seen or not isinstance(b["text"],str) or not b["text"].strip():raise ValueError("Block invalid")
                seen.add(b["id"])
        dest=OUT/str(ident)/version/"book.json";dest.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(src,dest)
        result.append({"id":ident,"version":version,"sha256":entry["sha256"],"title":book["title"],"author":book["author"],"chapterCount":len(chapters),"minutes":book["minutes"]})
    (OUT/"manifest.json").write_text(json.dumps({"schemaVersion":1,"books":result}),encoding="utf-8")
    print("Staged",len(result),"explicitly accepted native books; no drafts copied.")
if __name__=="__main__":stage()
