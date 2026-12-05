"""Bounded public-domain audiobook pilot; never fetch personal Drive files."""
import pathlib, re, subprocess, tempfile, urllib.request
import numpy as np
import soundfile as sf
from kokoro import KPipeline

BOOKS = {32: (4507, "As a man thinketh", "James Allen", "af_bella"),
         25: (14522, "The Canterville Ghost", "Oscar Wilde", "am_onyx")}
import argparse
parser = argparse.ArgumentParser()
parser.add_argument("--book", type=int, choices=BOOKS, required=True)
args = parser.parse_args()
pg, title, author, voice = BOOKS[args.book]
url = f"https://www.gutenberg.org/cache/epub/{pg}/pg{pg}.txt"
request = urllib.request.Request(url, headers={"User-Agent":"CuriousMindLibrary/1.0"})
with urllib.request.urlopen(request, timeout=40) as response:
    raw = response.read(1_000_001)
if len(raw)>1_000_000:
    raise ValueError("Pilot text too large")
text = raw.decode("utf-8-sig").replace("\r\n","\n")
start = re.search(r"(?im)^\*\*\*\s*START OF (?:THE|THIS) PROJECT GUTENBERG EBOOK[^\n]*", text)
end = re.search(r"(?im)^\*\*\*\s*END OF (?:THE|THIS) PROJECT GUTENBERG EBOOK[^\n]*", text)
if not start or not end or end.start()<=start.end() or title.lower() not in text[:start.end()+2000].lower() or author.lower() not in text[:start.end()+2000].lower():
    raise ValueError("Edition identity or boundaries not verified")
body=text[start.end():end.start()].strip()
words=len(body.split())
if not 2000<=words<=20000:
    raise ValueError(f"Unexpected pilot word count: {words}")
print(f"Verified source: {title}; {words} words; voice {voice}",flush=True)
# Preserve text order; join wrapped lines, retain paragraph breaks.
paragraphs=[re.sub(r"\s+"," ",p).strip() for p in re.split(r"\n\s*\n",body) if p.strip()]
chunks=[]
for p in paragraphs:
    # Bounded word chunks to avoid silently truncating long passages.
    tokens=p.split()
    chunks.extend(" ".join(tokens[n:n+90]) for n in range(0,len(tokens),90))
assert sum(len(c.split()) for c in chunks)==words
pipe=KPipeline(lang_code=voice[0],repo_id="hexgrad/Kokoro-82M",device="cpu")
out=pathlib.Path("classic-audio-output")
out.mkdir(exist_ok=True)
target=out/f"book-{args.book}-{voice}.mp3"
with tempfile.TemporaryDirectory() as td:
    wav=pathlib.Path(td)/"full.wav"
    samples=0
    with sf.SoundFile(wav,mode="w",samplerate=24000,channels=1,subtype="PCM_16") as handle:
        for n,chunk in enumerate(chunks,1):
            count=0
            for _,_,audio in pipe(chunk,voice=voice,speed=1.0):
                if audio is not None:
                    a=np.asarray(audio,dtype=np.float32)
                    if not np.isfinite(a).all() or a.size==0: raise ValueError("Invalid audio samples")
                    handle.write(a)
                    count+=a.size
            if count==0: raise RuntimeError(f"No speech for chunk {n}")
            handle.write(np.zeros(4800,dtype=np.float32))
            samples+=count+4800
            if n%20==0 or n==len(chunks): print(f"Completed {n}/{len(chunks)} chunks",flush=True)
    duration=samples/24000
    if not 60<=words/duration*60<=350:
        raise ValueError("Unexpected narration duration")
    subprocess.run(["ffmpeg","-nostdin","-v","error","-y","-i",str(wav),"-codec:a","libmp3lame","-b:a","64k",str(target)],check=True)
    subprocess.run(["ffmpeg","-nostdin","-v","error","-i",str(target),"-f","null","-"],check=True)
    print(f"Complete validated narration: {target.name}; {duration:.1f} seconds",flush=True)
