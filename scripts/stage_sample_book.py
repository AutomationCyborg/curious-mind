"""Build the illustrated, narrated native edition of a committed public-domain text.
Run after scripts/stage_native_books.py. No network access; the source is in books/<id>/."""
import hashlib, json, pathlib, re
from native_book import write

BOOK_ID = 32
ROOT = pathlib.Path(__file__).resolve().parents[1]
SRC = ROOT / "books" / str(BOOK_ID)
HEADINGS = ["FOREWORD", "THOUGHT AND CHARACTER", "EFFECT OF THOUGHT ON CIRCUMSTANCES",
            "EFFECT OF THOUGHT ON HEALTH AND THE BODY", "THOUGHT AND PURPOSE",
            "THE THOUGHT-FACTOR IN ACHIEVEMENT", "VISIONS AND IDEALS", "SERENITY"]

def title_case(s):
    words = s.lower().split()
    small = {"and", "of", "on", "the", "in"}
    out = [w if i and w in small else "-".join(p.capitalize() for p in w.split("-")) for i, w in enumerate(words)]
    return " ".join(out)

def paragraphs(chunk):
    for part in re.split(r"\n[ \t]*\n", chunk.strip("\n")):
        lines = [l.rstrip() for l in part.split("\n") if l.strip()]
        if not lines:
            continue
        verse = all(l.startswith("  ") for l in lines)
        text = ("\n" if verse else " ").join(l.strip() for l in lines).replace("_", "")
        # The second "AS A MAN THINKETH" half-title is not part of any chapter.
        if text != "AS A MAN THINKETH":
            yield text

# Opening matter is shown under its own name and is never counted as a chapter.
FRONT_MATTER = {"foreword", "preface", "introduction", "prologue", "author's note"}

def chapters_from(raw):
    text = raw.decode("utf-8-sig").replace("\r\n", "\n")
    start = re.search(r"(?m)^\*\*\* ?START OF [^\n]*", text)
    end = re.search(r"(?m)^(End of (the )?Project Gutenberg|\*\*\* ?END OF )[^\n]*", text)
    if not start or not end:
        raise ValueError("Source boundaries missing")
    body = text[start.end():end.start()]
    # Each heading also appears in the contents list; the last occurrence opens the chapter.
    marks = []
    for h in HEADINGS:
        found = list(re.finditer(r"(?m)^" + re.escape(h) + r"[ \t]*$", body))
        if not found:
            raise ValueError("Chapter heading missing: " + h)
        marks.append(found[-1])
    if [m.start() for m in marks] != sorted(m.start() for m in marks):
        raise ValueError("Chapter order unexpected")
    chapters = []
    number = 0
    for i, m in enumerate(marks):
        chunk = body[m.end(): marks[i + 1].start() if i + 1 < len(marks) else len(body)]
        cid = f"c{i + 1:04}"
        blocks = [{"id": f"{cid}-b{j + 1:04}", "type": "paragraph", "text": p} for j, p in enumerate(paragraphs(chunk))]
        # Nothing may be dropped: compare the words with the source chunk.
        expected = [w for w in chunk.replace("_", "").split()]
        actual = " ".join(b["text"] for b in blocks).split()
        leftover = " ".join(expected).replace("AS A MAN THINKETH", "").split()
        if actual != expected and actual != leftover:
            raise ValueError("Text changed in " + HEADINGS[i])
        front = HEADINGS[i].strip().lower() in FRONT_MATTER
        number += 0 if front else 1
        chapter = {"id": cid, "number": 0 if front else number, "title": title_case(HEADINGS[i]), "headerImage": None, "blocks": blocks}
        if front:
            chapter["kind"] = "front"
        chapters.append(chapter)
    return chapters

def anchors(chapter, every=400, tail=150):
    """Block ids after which an inline picture goes: about every 400 words, never at the very end."""
    total = sum(len(b["text"].split()) for b in chapter["blocks"])
    out, count, seen = [], 0, 0
    for b in chapter["blocks"][:-1]:
        n = len(b["text"].split()); count += n; seen += n
        if count >= every and total - seen >= tail:
            out.append(b["id"]); count = 0
    return out

def build():
    raw = (SRC / "source.txt").read_bytes()
    meta = json.loads((SRC / "edition.json").read_text(encoding="utf-8"))
    chapters = chapters_from(raw)
    art = f"illustrations/{BOOK_ID}/"
    pictures = []
    for c in chapters:
        c["headerImage"] = {"src": art + c["id"] + ".webp", "alt": meta["art"][c["id"]], "width": 1600, "height": 800}
        for k, block in enumerate(anchors(c), 1):
            key = f"{c['id']}-{k}"
            pictures.append({"afterBlock": block, "src": art + key + ".webp", "alt": meta["art"][key], "width": 1500, "height": 500})
    words = sum(len(b["text"].split()) for c in chapters for b in c["blocks"])
    digest = hashlib.sha256(raw + (SRC / "edition.json").read_bytes() + b"front-matter-v1").hexdigest()
    return {"schemaVersion": 1, "id": BOOK_ID, "version": digest[:16], "status": "published",
            "title": meta["title"], "author": meta["author"], "about": meta["about"],
            "rights": meta["rights"], "source": {"format": "public-domain-text", "reference": meta["reference"]},
            "backgroundImage": {"src": art + "cover.webp"}, "wordCount": words, "minutes": (words + 219) // 220,
            "audio": meta.get("audio"), "chapters": chapters, "illustrations": pictures}

def stage(out=pathlib.Path("_site")):
    book = build()
    dest = out / "native-books" / str(BOOK_ID) / book["version"] / "book.json"
    write(dest, book)
    index = out / "native-books" / "manifest.json"
    manifest = json.loads(index.read_text())
    manifest["books"] = [e for e in manifest["books"] if e["id"] != BOOK_ID]
    manifest["books"].append({"id": BOOK_ID, "version": book["version"], "sha256": hashlib.sha256(dest.read_bytes()).hexdigest(),
                              "title": book["title"], "author": book["author"], "chapterCount": len(book["chapters"]), "minutes": book["minutes"]})
    write(index, manifest)
    print("Staged", book["title"], len(book["chapters"]), "chapters", book["wordCount"], "words", len(book["illustrations"]), "inline pictures")

if __name__ == "__main__":
    stage()
    import stage_text_books
    stage_text_books.stage()
