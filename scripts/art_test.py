"""Collect book pictures from a link-shared Drive folder, fit them for the reader and make preview sheets. Does not touch the website."""
import html, io, pathlib, re, site, subprocess, sys, time, urllib.request
subprocess.run([sys.executable, "-m", "pip", "install", "-q", "Pillow", "numpy"], check=True)
sys.path.append(site.getusersitepackages())
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

FOLDER = "1VFdCR7kJFlWReO8Q-38qDOR8pDIg1SL3"  # ChatGPT Jane Eyre
KS = [5,7,8,15,12,7,9,7,8,11,16,10,10,12,12,9,20,15,9,14,22,7,10,18,12,11,28,17,11,9,8,11,12,23,11,10,19,5]  # inline pictures per chapter
NAMES = ["cover"] + [n for c, k in enumerate(KS, 1) for n in ["c%04d" % c] + ["c%04d-%d" % (c, i) for i in range(1, k + 1)]]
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

def fit(raw, width, height):
    a = np.array(Image.open(io.BytesIO(raw)).convert("RGB")).astype(int)
    edge = np.median(a[:60].reshape(-1, 3), 0)
    a = np.clip(a + (np.array(BG) - edge), 0, 255).astype(np.uint8)
    im = Image.fromarray(a)
    mask = Image.fromarray((np.abs(a.astype(int) - BG).sum(2) > 18).astype(np.uint8) * 255)
    box = mask.filter(ImageFilter.MedianFilter(5)).getbbox() or (0, 0, im.width, im.height)
    box = (max(box[0] - 12, 0), max(box[1] - 12, 0), min(box[2] + 12, im.width), min(box[3] + 12, im.height))
    part = im.crop(box)
    scale = min((height - 10) / part.height, (width - 20) / part.width, 1.0)
    part = part.resize((round(part.width * scale), round(part.height * scale)), Image.LANCZOS)
    soft = Image.new("L", part.size, 0)
    ImageDraw.Draw(soft).rectangle((8, 8, part.width - 9, part.height - 9), fill=255)
    out = Image.new("RGB", (width, height), BG)
    out.paste(part, ((width - part.width) // 2, (height - part.height) // 2), soft.filter(ImageFilter.GaussianBlur(4)))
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
            fit(raw, *((1500, 500) if "-" in name else (1600, 800))).save(out / (name + ".webp"), "WEBP", quality=82, method=6)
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
