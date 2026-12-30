"""Collect the Hound pictures from the link-shared Drive folder, fit them to 1500x500 and make preview sheets. Does not touch the website."""
import html, io, pathlib, re, site, subprocess, sys, time, urllib.request
subprocess.run([sys.executable, "-m", "pip", "install", "-q", "Pillow", "numpy"], check=True)
sys.path.append(site.getusersitepackages())
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

FOLDER = "16qVhF9qH_XeiklxDICQsACU-yqvpv7Es"
NAMES = "c0001 c0001-1 c0001-2 c0001-3 c0001-4 c0001-5 c0001-6 c0002 c0002-1 c0002-10 c0002-2 c0002-3 c0002-4 c0002-5 c0002-6 c0002-7 c0002-8 c0002-9 c0003 c0003-1 c0003-2 c0003-3 c0003-4 c0003-5 c0003-6 c0003-7 c0004 c0004-1 c0004-10 c0004-2 c0004-3 c0004-4 c0004-5 c0004-6 c0004-7 c0004-8 c0004-9 c0005 c0005-1 c0005-2 c0005-3 c0005-4 c0005-5 c0005-6 c0005-7 c0005-8 c0005-9 c0006 c0006-1 c0006-2 c0006-3 c0006-4 c0006-5 c0006-6 c0006-7 c0006-8 c0006-9 c0007 c0007-1 c0007-10 c0007-11 c0007-12 c0007-2 c0007-3 c0007-4 c0007-5 c0007-6 c0007-7 c0007-8 c0007-9 c0008 c0008-1 c0008-2 c0008-3 c0008-4 c0008-5 c0008-6 c0008-7 c0009 c0009-1 c0009-10 c0009-11 c0009-12 c0009-13 c0009-14 c0009-15 c0009-16 c0009-17 c0009-2 c0009-3 c0009-4 c0009-5 c0009-6 c0009-7 c0009-8 c0009-9 c0010 c0010-1 c0010-2 c0010-3 c0010-4 c0010-5 c0010-6 c0010-7 c0010-8 c0010-9 c0011 c0011-1 c0011-10 c0011-11 c0011-2 c0011-3 c0011-4 c0011-5 c0011-6 c0011-7 c0011-8 c0011-9 c0012 c0012-1 c0012-10 c0012-2 c0012-3 c0012-4 c0012-5 c0012-6 c0012-7 c0012-8 c0012-9 c0013 c0013-1 c0013-10 c0013-2 c0013-3 c0013-4 c0013-5 c0013-6 c0013-7 c0013-8 c0013-9 c0014 c0014-1 c0014-10 c0014-2 c0014-3 c0014-4 c0014-5 c0014-6 c0014-7 c0014-8 c0014-9 c0015 c0015-1 c0015-10 c0015-2 c0015-3 c0015-4 c0015-5 c0015-6 c0015-7 c0015-8 c0015-9".split()
BG = (251, 248, 240)

def get(url):
    for attempt in range(4):
        try:
            request = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(request, timeout=120) as response:
                return response.read()
        except OSError as error:
            print(url[:80], error)
            time.sleep(5 * (attempt + 1))
    return b""

def fit(raw):
    a = np.array(Image.open(io.BytesIO(raw)).convert("RGB")).astype(int)
    edge = np.median(a[:60].reshape(-1, 3), 0)
    a = np.clip(a + (np.array(BG) - edge), 0, 255).astype(np.uint8)
    im = Image.fromarray(a)
    mask = Image.fromarray((np.abs(a.astype(int) - BG).sum(2) > 18).astype(np.uint8) * 255)
    box = mask.filter(ImageFilter.MedianFilter(5)).getbbox() or (0, 0, im.width, im.height)
    box = (max(box[0] - 12, 0), max(box[1] - 12, 0), min(box[2] + 12, im.width), min(box[3] + 12, im.height))
    part = im.crop(box)
    scale = min(490 / part.height, 1480 / part.width, 1.0)
    part = part.resize((round(part.width * scale), round(part.height * scale)), Image.LANCZOS)
    soft = Image.new("L", part.size, 0)
    ImageDraw.Draw(soft).rectangle((8, 8, part.width - 9, part.height - 9), fill=255)
    out = Image.new("RGB", (1500, 500), BG)
    out.paste(part, ((1500 - part.width) // 2, (500 - part.height) // 2), soft.filter(ImageFilter.GaussianBlur(4)))
    return out

def main():
    page = get("https://drive.google.com/embeddedfolderview?id=" + FOLDER).decode("utf-8", "replace")
    found = {}
    for file_id, title in re.findall(r'id="entry-([\w-]+)".*?class="flip-entry-title">(.*?)</div>', page, re.S):
        found[html.unescape(title).strip().lower()] = file_id
    print("files listed:", len(found))
    out = pathlib.Path("art-test")
    out.mkdir(exist_ok=True)
    done, missing = [], []
    for name in NAMES:
        file_id = found.get(name + ".png")
        raw = get("https://drive.usercontent.google.com/download?export=download&confirm=t&id=" + file_id) if file_id else b""
        try:
            fit(raw).save(out / (name + ".webp"), "WEBP", quality=82, method=6)
            done.append(name)
        except OSError as error:
            print(name, error)
            missing.append(name)
    for n in range(0, len(done), 33):
        sheet = Image.new("RGB", (1200, 11 * 134), "black")
        for i, name in enumerate(done[n:n + 33]):
            thumb = Image.open(out / (name + ".webp")).resize((399, 133))
            ImageDraw.Draw(thumb).text((4, 3), name, fill="black")
            sheet.paste(thumb, ((i % 3) * 400, (i // 3) * 134))
        sheet.save(out / ("sheet%d.jpg" % (n // 33 + 1)), quality=80)
    (out / "report.txt").write_text("listed %d, done %d, missing: %s\n" % (len(found), len(done), " ".join(missing) or "none"))
    print((out / "report.txt").read_text())
    if not done:
        sys.exit("No picture was collected.")

if __name__ == "__main__":
    main()
