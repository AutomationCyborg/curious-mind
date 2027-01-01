"""Build native chapter editions for every books/<id>/ that has source.txt and a "headings" pattern.
Words are taken from the source unchanged. No network access."""
import hashlib, json, pathlib, re
from native_book import write

ROOT = pathlib.Path(__file__).resolve().parents[1]
FRONT = {"foreword", "preface", "the preface", "introduction", "prologue", "author's note"}

def paragraphs(chunk):
    for part in re.split(r"\n[ \t]*\n", chunk.strip("\n")):
        lines = [l.rstrip() for l in part.split("\n") if l.strip()]
        if lines:
            verse = all(l.startswith("  ") for l in lines)
            yield ("\n" if verse else " ").join(l.strip() for l in lines)

def build(folder):
    raw = (folder / "source.txt").read_text(encoding="utf-8")
    meta = json.loads((folder / "edition.json").read_text(encoding="utf-8"))
    book_id = int(folder.name)
    body = re.sub(r"\[Illustration[^\]]*\]", "", raw)
    marks = list(re.finditer(meta["headings"], body))
    if not marks or body[:marks[0].start()].strip():
        raise ValueError(f"Book {book_id}: text before the first heading")
    art, alts = f"illustrations/{book_id}/", meta.get("art", {})
    chapters, pictures, number = [], [], 0
    for i, m in enumerate(marks):
        chunk = body[m.end(): marks[i + 1].start() if i + 1 < len(marks) else len(body)]
        cid = f"c{i + 1:04}"
        blocks = [{"id": f"{cid}-b{j + 1:04}", "type": "paragraph", "text": p} for j, p in enumerate(paragraphs(chunk))]
        if " ".join(b["text"] for b in blocks).split() != chunk.split():
            raise ValueError(f"Book {book_id}: words changed in {m.group(1)}")
        part, _, name = m.group(1).strip().rpartition("|")  # "Novel|Chapter title" for combined editions
        front = name.lower() in FRONT or name.lower().startswith("introduction") or name in meta.get("front", [])
        number += 0 if front else 1
        title = name if part or not name.isupper() else re.sub(r"(?<=^Chapter )[ivxl]+$", lambda n: n[0].upper(), name.title(), flags=re.I)
        chapter = {"id": cid, "number": 0 if front else number, "title": "Preface" if title == "The Preface" else title,
                   "headerImage": {"src": art + cid + ".webp", "alt": alts[cid], "width": 1600, "height": 800} if cid in alts else None,
                   "blocks": blocks}
        if front:
            chapter["kind"] = "front"
        if part:
            chapter["part"] = part
        chapters.append(chapter)
        keys = sorted((k for k in alts if k.startswith(cid + "-")), key=lambda k: int(k.split("-")[1]))
        total, seen, n = sum(len(b["text"].split()) for b in blocks), 0, 0
        for b in blocks[:-1]:
            seen += len(b["text"].split())
            # A picture belongs to part n of the chapter, so it goes where that part starts.
            if n < len(keys) and seen >= total * n / len(keys):
                pictures.append({"afterBlock": b["id"], "src": art + keys[n] + ".webp", "alt": alts[keys[n]], "width": 1500, "height": 500}); n += 1
        if n == len(keys) - 1 and blocks:  # a very long paragraph passed two parts: the last picture ends the chapter
            pictures.append({"afterBlock": blocks[-1]["id"], "src": art + keys[n] + ".webp", "alt": alts[keys[n]], "width": 1500, "height": 500})
    # Number each novel of a combined edition on its own; an epilogue is named, not numbered.
    for part in {c["part"] for c in chapters if "part" in c}:
        own = [c for c in chapters if c.get("part") == part and c["title"] != "Epilogue"]
        for k, c in enumerate(own, 1):
            c["partIndex"], c["partCount"] = k, len(own)
    words = sum(len(b["text"].split()) for c in chapters for b in c["blocks"])
    digest = hashlib.sha256((raw + json.dumps(meta, sort_keys=True) + "picture-at-part-start").encode()).hexdigest()
    book = {"schemaVersion": 1, "id": book_id, "version": digest[:16], "status": "published", "title": meta["title"],
            "author": meta["author"], "about": meta["about"], "rights": meta["rights"],
            "source": {"format": "public-domain-text", "reference": meta["reference"]},
            "wordCount": words, "minutes": (words + 219) // 220, "chapters": chapters, "illustrations": pictures}
    if "cover" in alts:
        book["backgroundImage"] = {"src": art + "cover.webp"}
    return book

def stage(out=pathlib.Path("_site")):
    index = out / "native-books" / "manifest.json"
    manifest = json.loads(index.read_text())
    for folder in sorted(ROOT.glob("books/*")):
        meta = folder / "edition.json"
        if not (folder / "source.txt").exists() or "headings" not in json.loads(meta.read_text(encoding="utf-8")):
            continue
        book = build(folder)
        dest = out / "native-books" / str(book["id"]) / book["version"] / "book.json"
        write(dest, book)
        manifest["books"] = [e for e in manifest["books"] if e["id"] != book["id"]]
        manifest["books"].append({"id": book["id"], "version": book["version"], "sha256": hashlib.sha256(dest.read_bytes()).hexdigest(),
                                  "title": book["title"], "author": book["author"], "chapterCount": len(book["chapters"]), "minutes": book["minutes"]})
        print("Staged", book["title"], len(book["chapters"]), "parts", book["wordCount"], "words")
    write(index, manifest)
