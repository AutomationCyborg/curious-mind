"""Prepare a REVIEW-ONLY text edition from an authorized local PDF.

Requires PyMuPDF. No Drive credentials, upload, deployment, or public release.
Usage: python scripts/prepare_edition.py book.pdf metadata.json review-output
"""
import argparse, hashlib, json, pathlib, re
import fitz

def prepare(pdf, metadata, out):
    required=("bookId","title","author","description","rights","rightsEvidence","language")
    if any(not metadata.get(k) for k in required):
        raise ValueError("Complete metadata and distribution permission evidence required")
    if metadata["rights"] not in ("public-domain","open-license","written-permission","original"):
        raise ValueError("Public distribution is not approved")
    if not isinstance(metadata["bookId"],int) or metadata["bookId"]<1:
        raise ValueError("Stable catalog ID required")
    out=pathlib.Path(out)
    if out.exists():
        raise FileExistsError("Use a new review directory to preserve earlier editions")
    raw=pathlib.Path(pdf).read_bytes()
    digest=hashlib.sha256(raw).hexdigest()
    pages=[]; nontext=[]; chapter_candidates=[]
    with fitz.open(stream=raw,filetype="pdf") as doc:
        if doc.needs_pass: raise ValueError("Encrypted PDF; review required")
        for index,p in enumerate(doc):
            text=p.get_text("text",sort=False)
            page=index+1
            if not text.strip(): nontext.append(page)
            pages.append({"sourcePage":page,"text":text})
            for line in text.splitlines():
                if re.fullmatch(r"(?:chapter|part)\s+(?:[0-9]+|[IVXLCDM]+)(?:[.:\s].*)?",line.strip(),re.I):
                    chapter_candidates.append({"sourcePage":page,"heading":line.strip()})
        toc=doc.get_toc()
    if not pages or sum(len(p["text"].strip()) for p in pages)<100:
        raise ValueError("No usable text; manual scan/OCR review required")
    out.mkdir(parents=True)
    (out/"pages").mkdir()
    for p in pages:
        (out/"pages"/f'{p["sourcePage"]:05d}.json').write_text(json.dumps(p,ensure_ascii=False),encoding="utf-8")
    manifest={"schemaVersion":1,"bookId":metadata["bookId"],"title":metadata["title"],
      "author":metadata["author"],"description":metadata["description"],"language":metadata["language"],
      "sourceSha256":digest,"pageCount":len(pages),"wordCount":sum(len(p["text"].split()) for p in pages),
      "rights":metadata["rights"],"reviewStatus":"pending","sourcePagesWithoutText":nontext,
      "pdfBookmarks":toc,"chapterCandidates":chapter_candidates,"illustrations":[],
      "pages":[{"sourcePage":p["sourcePage"],"path":f'pages/{p["sourcePage"]:05d}.json'} for p in pages]}
    (out/"manifest.json").write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding="utf-8")
    (out/"private-review.json").write_text(json.dumps({"rightsEvidence":metadata["rightsEvidence"],"reviewStatus":"pending","checks":["Compare every page with source","Review text order and blank pages","Confirm distribution and illustration rights","Approve chapter boundaries","Test reader on desktop and mobile"]},indent=2),encoding="utf-8")
    return manifest

if __name__=="__main__":
    p=argparse.ArgumentParser()
    p.add_argument("pdf");p.add_argument("metadata");p.add_argument("output")
    a=p.parse_args()
    m=prepare(a.pdf,json.loads(pathlib.Path(a.metadata).read_text(encoding="utf-8")),a.output)
    print(f'Prepared {m["pageCount"]} pages, {m["wordCount"]} words for REVIEW only. No publication performed.')
