"""Reflow an explicitly selected, previously published public-domain text.
This path is not a PDF import and never approves a private source.
The complete Gutenberg file and license remain available at texts/25.txt.
"""
import hashlib,json,pathlib,re
from native_book import norm,write
BOOK_ID=25
PG_ID=14522
ROMAN=["I","II","III","IV","V","VI","VII"]
HERE=pathlib.Path(__file__).resolve().parent.parent
def illustrate(book):
    """Add header pictures and evenly spaced inline pictures. Text blocks are not touched."""
    meta=json.loads((HERE/"books"/str(BOOK_ID)/"edition.json").read_text(encoding="utf-8"))
    art,alts=f"illustrations/{BOOK_ID}/",meta["art"]
    for c in book["chapters"]:
        c["headerImage"]={"src":art+c["id"]+".webp","alt":alts[c["id"]],"width":1600,"height":800}
        keys=sorted(k for k in alts if k.startswith(c["id"]+"-"))
        total=sum(len(b["text"].split()) for b in c["blocks"]);seen,n=0,0
        for b in c["blocks"][:-1]:
            seen+=len(b["text"].split())
            if n<len(keys) and seen>=total*(n+1)/(len(keys)+1):
                book["illustrations"].append({"afterBlock":b["id"],"src":art+keys[n]+".webp","alt":alts[keys[n]],"width":1500,"height":500});n+=1
    # The plain-text source writes the pound sign as a capital L.
    for c in book["chapters"]:
        for b in c["blocks"]:b["text"]=re.sub(r"\bL(?=\d)","\u00a3",b["text"])
    book["about"]=meta["about"];book["backgroundImage"]={"src":art+"cover.webp"}
def build(raw):
    text=raw.decode("utf-8-sig").replace("\r\n","\n")
    start=re.search(r"(?im)^\*\*\*\s*START OF (?:THE|THIS) PROJECT GUTENBERG EBOOK[^\n]*",text)
    end=re.search(r"(?im)^\*\*\*\s*END OF (?:THE|THIS) PROJECT GUTENBERG EBOOK[^\n]*",text)
    if not start or not end or end.start()<=start.end():raise ValueError("Missing original source boundaries")
    intro=text[:start.start()]
    if not re.search(r"(?i)e-?book\s*#?\s*14522\b",intro) or not re.search(r"(?i)Oscar Wilde",intro):raise ValueError("Unexpected source identity")
    body=text[start.end():end.start()].strip()
    # Captions of the printed edition's plates are not part of the story; the pictures are not shown.
    body=re.sub(r"\[Illustration[^\]]*\]","",body)
    markers=list(re.finditer(r"(?m)^[ \t]*(VII|VI|IV|III|II|V|I)[ \t]*$",body))
    if [m.group(1) for m in markers]!=ROMAN:raise ValueError("Seven chapter boundaries not verified")
    chapters=[]
    for idx,m in enumerate(markers):
        chunk=body[m.end():markers[idx+1].start() if idx+1<len(markers) else len(body)].strip()
        blocks=[p.strip() for p in re.split(r"\n[ \t]*\n",chunk) if p.strip()]
        if len(chunk.split())<250:raise ValueError("Unexpectedly short chapter")
        chapters.append({"id":f"c{idx+1:04}","number":idx+1,"title":m.group(1),"headerImage":None,"blocks":[{"id":f"c{idx+1:04}-b{j+1:04}","type":"paragraph","text":p} for j,p in enumerate(blocks)]})
    front=body[:markers[0].start()].strip()
    reconstructed="\n\n".join(c["title"]+"\n\n"+"\n\n".join(b["text"] for b in c["blocks"]) for c in chapters)
    if norm(front+"\n\n"+reconstructed)!=norm(body):raise ValueError("Native transformation changed source text")
    count=sum(len(b["text"].split()) for c in chapters for b in c["blocks"])
    if not 10000<=count<=13500:raise ValueError("Unexpected complete-story word count")
    digest=hashlib.sha256(raw).hexdigest()
    book={"schemaVersion":1,"id":BOOK_ID,"version":hashlib.sha256((digest+":classic-native-v3-pictures").encode()).hexdigest()[:16],"status":"published","title":"The Canterville Ghost","author":"Oscar Wilde","edition":"1906 edition, illustrated by Wallace Goldsmith; native text","rights":{"status":"public-domain","publicDistribution":True,"evidence":"https://www.gutenberg.org/ebooks/14522; author died 1900. Preserve Gutenberg source and license; observe local copyright law."},"source":{"format":"public-domain-text","sha256":digest,"reference":"https://www.gutenberg.org/ebooks/14522","localText":"texts/25.txt"},"frontMatterText":front,"wordCount":count,"minutes":(count+219)//220,"chapters":chapters,"illustrations":[],"validation":{"textComparison":"exact normalized source reconstruction","unresolved":0,"chapterCount":7}}
    illustrate(book)
    return book
def stage(out=pathlib.Path("_site")):
    index=out/"native-books/manifest.json";manifest=json.loads(index.read_text())
    if any(e["id"]==BOOK_ID for e in manifest["books"]):return
    if BOOK_ID not in json.loads((out/"texts/manifest.json").read_text())["books"]:raise ValueError("Approved source text not staged")
    book=build((out/"texts/25.txt").read_bytes())
    dest=out/"native-books"/str(BOOK_ID)/book["version"]/"book.json"
    write(dest,book)
    manifest["books"].append({"id":BOOK_ID,"version":book["version"],"sha256":hashlib.sha256(dest.read_bytes()).hexdigest(),"title":book["title"],"author":book["author"],"chapterCount":len(book["chapters"]),"minutes":book["minutes"]})
    write(index,manifest)
    print("Staged complete, independently hosted public-domain native text:",book["title"],book["wordCount"],"words")
if __name__=="__main__":stage()
