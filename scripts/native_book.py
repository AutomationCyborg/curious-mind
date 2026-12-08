#!/usr/bin/env python3
"""Fail-closed native book preparation. Keep workspaces outside the public repo.
Dependencies: PyMuPDF, Poppler pdftotext. No remote AI or paid service."""
import argparse, hashlib, json, pathlib, re, shutil, subprocess, tempfile, datetime
def sha(data): return hashlib.sha256(data).hexdigest()
def digest_text(text): return sha(text.encode("utf-8"))
def now(): return datetime.datetime.now(datetime.timezone.utc).isoformat()
def read(p): return json.loads(p.read_text(encoding="utf-8"))
def write(p,data):
    p.parent.mkdir(parents=True,exist_ok=True)
    tmp=p.with_suffix(p.suffix+".tmp")
    tmp.write_text(json.dumps(data,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    tmp.replace(p)
def norm(s): return re.sub(r"\s+"," ",s).strip()
def log(work,state,**details):
    p=work/"job.json"
    j=read(p) if p.exists() else {"events":[]}
    j["state"]=state;j["events"].append({"state":state,"at":now(),**details})
    write(p,j)
def extract_pdf(src,work):
    import fitz
    pages=[]; source_sha=sha(src.read_bytes())
    with fitz.open(src) as doc:
        if doc.needs_pass or len(doc)==0: raise ValueError("Encrypted or empty PDF")
        for i,page in enumerate(doc,1):
            cache=work/"pages"/f"{i:05}.json"
            if cache.exists():
                record=read(cache)
                if record.get("page")==i and record.get("sourceSha")==source_sha and record.get("verified") and record.get("textSha")==digest_text(record["text"]):
                    pages.append(record);continue
            a=page.get_text("text",sort=True).strip()
            try:
                b=subprocess.run(["pdftotext","-f",str(i),"-l",str(i),"-layout","-enc","UTF-8",str(src),"-"],check=True,capture_output=True,timeout=45).stdout.decode("utf-8").replace("\x0c","").strip()
            except (subprocess.SubprocessError,UnicodeError) as exc:
                b=""; error=str(exc)
            else: error=None
            ok=bool(a and b and norm(a)==norm(b))
            record={"page":i,"sourceSha":source_sha,"text":a,"independentText":b,"textSha":digest_text(a),"verified":ok,"reason":None if ok else error or ("OCR or intentional blank-page review required" if not a or not b else "Independent extraction mismatch")}
            write(cache,record);pages.append(record)
    return pages
def structure(pages,meta,source_sha):
    chapters=[]; current=None
    def start(title):
        chapter={"id":f"c{len(chapters)+1:04}","number":len(chapters)+1,"title":title,"headerImage":None,"blocks":[]}
        chapters.append(chapter);return chapter
    for page in pages:
        text=page["text"]
        for para in re.split(r"\n\s*\n",text):
            if not para.strip():continue
            # A chapter boundary is only proposed when the entire first line is a clear heading.
            lines=para.splitlines(); heading=bool(re.fullmatch(r"(?:chapter|part|book)\s+(?:[0-9]+|[IVXLCDM]+|[a-z]+)(?:[.:\s—–-]+.{0,100})?",lines[0].strip(),re.I))
            if heading: current=start(lines[0].strip())
            if current is None: current=start("Opening")
            current["blocks"].append({"id":f'p{page["page"]:05}-b{len(current["blocks"])+1:05}-{len(chapters):04}',"type":"heading" if heading and len(lines)==1 else "paragraph","text":para,"sourcePage":page["page"],"audio":None})
    # Do not drop or reorder substantive content; check page-by-page normalized reconstruction.
    for page in pages:
        reconstructed="\n\n".join(b["text"] for c in chapters for b in c["blocks"] if b["sourcePage"]==page["page"])
        if norm(reconstructed)!=norm(page["text"]): raise ValueError("Structure changed source page "+str(page["page"]))
    count=sum(len(b["text"].split()) for c in chapters for b in c["blocks"])
    return {"schemaVersion":1,"id":meta["id"],"version":source_sha[:16],"title":meta["title"],"author":meta["author"],"subtitle":meta.get("subtitle"),"edition":meta.get("edition"),"translator":meta.get("translator"),"language":meta.get("language","en"),"genre":meta.get("genre"),"summary":meta.get("summary"),"description":meta.get("description"),"publication":meta.get("publication"),"rights":meta["rights"],"source":{"sha256":source_sha,"format":"pdf","pages":len(pages),"reference":meta.get("publicSourceReference")},"wordCount":count,"minutes":max(1,(count+219)//220),"chapters":chapters,"illustrations":[],"validation":{"textComparison":"independent-extractors","unresolved":0,"pageCoverage":len(pages),"structureReview":False},"status":"draft"}
def prepare(src,meta,workspace):
    if not src.is_file() or src.read_bytes()[:5]!=b"%PDF-":raise ValueError("Source is not a PDF")
    if not isinstance(meta.get("id"),int) or meta["id"]<1 or not all(isinstance(meta.get(k),str) and meta[k].strip() for k in ("title","author")):raise ValueError("Verified ID, title and author required")
    rights=meta.get("rights",{})
    if rights.get("status") not in ("public-domain","licensed","owner-authorised") or not rights.get("evidence"):raise ValueError("Rights confirmation and evidence required")
    source_sha=sha(src.read_bytes());work=workspace/str(meta["id"])/source_sha
    work.mkdir(parents=True,exist_ok=True)
    preserved=work/"original.pdf"
    if not preserved.exists():shutil.copyfile(src,preserved)
    if sha(preserved.read_bytes())!=source_sha:raise ValueError("Preserved original integrity mismatch")
    log(work,"source retrieved",sourceSha=source_sha)
    try:
        log(work,"extraction in progress")
        pages=extract_pdf(preserved,work)
        log(work,"verification in progress",pages=len(pages))
        failed=[p["page"] for p in pages if not p["verified"]]
        if failed:
            log(work,"correction required",pages=failed,reason="Unresolved page-level extraction discrepancies or OCR review")
            return work,False
        book=structure(pages,meta,source_sha)
        if not book["chapters"]:raise ValueError("No text chapters")
        write(work/"book.json",book)
        log(work,"book structured",pages=len(pages),chapters=len(book["chapters"]),unresolved=0,reason="Manual visual/structure, rights and reader acceptance checks still required")
        return work,True
    except Exception as exc:
        log(work,"failed",reason=str(exc));raise
def main():
    p=argparse.ArgumentParser();p.add_argument("pdf",type=pathlib.Path);p.add_argument("metadata",type=pathlib.Path);p.add_argument("--workspace",type=pathlib.Path,required=True)
    a=p.parse_args()
    root=pathlib.Path(__file__).resolve().parents[1]
    ws=a.workspace.resolve()
    if ws==root or root in ws.parents:raise SystemExit("Private workspaces must be outside the repository")
    work,ok=prepare(a.pdf,read(a.metadata),ws)
    print(json.dumps({"workspace":str(work),"structured":ok,"published":False}))
    raise SystemExit(0 if ok else 2)
if __name__=="__main__":main()
