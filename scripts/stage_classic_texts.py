"""Stage approved public-domain English editions; keep original source as fallback."""
import concurrent.futures
import json
import pathlib
import re
import urllib.request
import time

BOOKS = {22:308,23:844,25:14522,32:4507,44:10000,46:17405,47:147,50:14474,74:768,75:1260,76:175,114:1342,115:16389,117:1232,118:1497,119:345,122:1026,123:174,124:1184}
OUT = pathlib.Path("_site/texts")
OUT.mkdir(parents=True, exist_ok=True)

def import_book(item):
    book_id, pg_id = item
    url = f"https://www.gutenberg.org/cache/epub/{pg_id}/pg{pg_id}.txt"
    try:
        # Prefer the last known published complete edition or a cached copy.
        # Retain Gutenberg notices; never substitute a summary or skip the guard.
        dest=OUT/f"{book_id}.txt"
        candidates=[f"https://thecuriousmind.top/texts/{book_id}.txt",url,
                    f"https://www.gutenberg.org/ebooks/{pg_id}.txt.utf-8",
                    f"https://www.gutenberg.org/files/{pg_id}/{pg_id}-0.txt",
                    url]
        errors=[]
        for candidate in ([None] if dest.exists() else [])+candidates:
            try:
                if candidate is None: raw=dest.read_bytes()
                else:
                    request=urllib.request.Request(candidate,headers={"User-Agent":"CuriousMindLibrary/1.0"})
                    with urllib.request.urlopen(request,timeout=25) as response: raw=response.read(8_000_001)
                if len(raw)>8_000_000:raise ValueError("Text exceeds size limit")
                text=raw.decode("utf-8-sig").replace("\r\n","\n")
                start=re.search(r"(?im)^\*\*\*\s*START OF (?:THE|THIS) PROJECT GUTENBERG EBOOK[^\n]*",text)
                end=re.search(r"(?im)^\*\*\*\s*END OF (?:THE|THIS) PROJECT GUTENBERG EBOOK[^\n]*",text)
                if not start or not end or end.start()<=start.end():raise ValueError("Missing edition boundaries")
                body=text[start.end():end.start()].strip()
                if len(body)<1000:raise ValueError("Incomplete text")
                # Require the Gutenberg identifier in the original header/footer.
                evidence=text[:start.start()]+text[end.end():]
                if not re.search(r"(?i)(?:e-?book\s*#?\s*"+str(pg_id)+r"\b|(?:ebooks|files|epub)/"+str(pg_id)+r"\b|pg"+str(pg_id)+r"\b)",evidence):
                    # Some older editions identify the ID in the boundary itself.
                    if not re.search(r"#\s*"+str(pg_id)+r"\b",start.group(0)+" "+end.group(0)):raise ValueError("Edition identifier not verified")
                break
            except Exception as exc:
                errors.append(str(exc));time.sleep(.3)
        else:raise ValueError("All edition sources failed: "+"; ".join(errors))
        # Retain the complete edition with original Gutenberg notices and terms.
        (OUT/f"{book_id}.txt").write_text(text,encoding="utf-8")
        print(f"Staged {book_id}: {len(body)} text characters",flush=True)
        return book_id
    except Exception as exc:
        print(f"Book {book_id} import unavailable; keep external source: {exc}",flush=True)
        return None

with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
    ready = [i for i in pool.map(import_book, BOOKS.items()) if i is not None]
# Existing catalog collections with public-domain component works.
# Preserve each source file and its notices; the browser selects the complete story.
wells = import_book((116,35))
invisible = import_book(("116-invisible",5230))
if wells is not None and invisible is not None:
    ready.append(116)
sherlock = import_book((120,1661))
if sherlock is not None:
    text = (OUT/"120.txt").read_text(encoding="utf-8")
    start = re.search(r"(?im)^\*\*\*\s*START OF (?:THE|THIS) PROJECT GUTENBERG EBOOK[^\n]*",text)
    end = re.search(r"(?im)^\*\*\*\s*END OF (?:THE|THIS) PROJECT GUTENBERG EBOOK[^\n]*",text)
    body = text[start.end():end.start()] if start and end else ""
    section = re.search(r"(?ims)^II\.\s+THE RED-HEADED LEAGUE\s*$\n(.*?)^III\.\s+A CASE OF IDENTITY\s*$",body)
    if section and len(section.group(1).split())>5000:
        ready.append(120)
    else:
        print("Red-Headed League chapter boundary validation failed; external source remains available.")
(OUT/"manifest.json").write_text(json.dumps({"books":ready}), encoding="utf-8")
print(f"Verified {len(ready)} complete classic text files for publication.")
