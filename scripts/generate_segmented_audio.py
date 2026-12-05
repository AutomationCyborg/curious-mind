"""Generate bounded, speech-optimized audiobook parts from public-domain editions only."""
import argparse, pathlib, re, subprocess, tempfile, urllib.request, unicodedata
import numpy as np
import soundfile as sf
from kokoro import KPipeline
# Fixed, reviewed public-domain sources; never consume private Drive PDFs.
BOOKS={
114:([1342],"Pride and Prejudice","Austen","af_bella"),
115:([16389],"The Enchanted April","Arnim","af_bella"),
116:([35,5230],"The Time Machine & The Invisible Man","Wells","am_onyx"),
117:([1232],"The Prince","Machiavelli","am_onyx"),
118:([1497],"The Republic","Plato","am_onyx"),
119:([345],"Dracula","Stoker","am_onyx"),
120:([1661],"The Red-Headed League","Doyle","am_onyx"),
122:([1026],"The Diary of a Nobody","Grossmith","am_onyx"),
123:([174],"The Picture of Dorian Gray","Wilde","am_onyx"),
124:([1184],"The Count of Monte Cristo","Dumas","am_onyx"),
}
def get_text(pg,author):
    url=f"https://www.gutenberg.org/cache/epub/{pg}/pg{pg}.txt"
    req=urllib.request.Request(url,headers={"User-Agent":"CuriousMindLibrary/1.0"})
    with urllib.request.urlopen(req,timeout=45) as response: raw=response.read(8_000_001)
    if len(raw)>8_000_000: raise ValueError("Text too large")
    text=raw.decode("utf-8-sig").replace("\r\n","\n")
    start=re.search(r"(?im)^\*\*\*\s*START OF (?:THE|THIS) PROJECT GUTENBERG EBOOK[^\n]*",text)
    end=re.search(r"(?im)^\*\*\*\s*END OF (?:THE|THIS) PROJECT GUTENBERG EBOOK[^\n]*",text)
    if not start or not end or end.start()<=start.end() or author.lower() not in text[:start.end()+3000].lower(): raise ValueError("Edition verification failed")
    return text[start.end():end.start()].strip()
def split_parts(text,max_words=1400):
    # Keep sentence boundaries where feasible, preserve every non-whitespace token.
    words=text.split();parts=[];start=0
    while start<len(words):
        end=min(len(words),start+max_words)
        if end<len(words):
            for candidate in range(end,max(start+1000,end-250),-1):
                if re.search(r'[.!?][”"’\']?$',words[candidate-1]):
                    end=candidate;break
        parts.append(" ".join(words[start:end]));start=end
    assert " ".join(parts)==" ".join(words)
    return parts
def main():
    parser=argparse.ArgumentParser();parser.add_argument("--book",type=int,choices=BOOKS,required=True)
    parser.add_argument("--start",type=int,default=1);parser.add_argument("--count",type=int,default=1)
    args=parser.parse_args()
    if args.start<1 or not 1<=args.count<=12:raise ValueError("Invalid bounded batch")
    ids,title,author,voice=BOOKS[args.book]
    texts=[get_text(pg,author) for pg in ids]
    if args.book==120:
        section=re.search(r"(?ims)^II\.\s+THE RED-HEADED LEAGUE\s*$\n(.*?)^III\.\s+A CASE OF IDENTITY\s*$",texts[0])
        if not section:raise ValueError("Story boundaries missing")
        texts=[title+".\n"+section.group(1).strip()]
    body="\n\n".join(texts)
    if len(body.split())<2000:raise ValueError("Incomplete source")
    parts=split_parts(body)
    print(f"Verified {title}: {len(body.split())} words, {len(parts)} parts; Gutenberg {ids}",flush=True)
    if args.start>len(parts):print("No further parts");return
    out=pathlib.Path("segmented-audio-output");out.mkdir(exist_ok=True)
    pipe=KPipeline(lang_code=voice[0],repo_id="hexgrad/Kokoro-82M",device="cpu")
    for index in range(args.start,min(args.start+args.count,len(parts)+1)):
        part=parts[index-1];words=part.split()
        target=out/f"part-{args.book}-{voice}-{index:04d}-of-{len(parts):04d}.mp3"
        with tempfile.TemporaryDirectory() as temp:
            wav=pathlib.Path(temp)/"speech.wav";samples=0
            with sf.SoundFile(wav,mode="w",samplerate=24000,channels=1,subtype="PCM_16") as handle:
                # Short synthesis chunks prevent model input truncation.
                for offset in range(0,len(words),60):
                    chunk=" ".join(words[offset:offset+60]);count=0
                    for _,_,audio in pipe(chunk,voice=voice,speed=1.0):
                        if audio is not None:
                            a=np.asarray(audio,dtype=np.float32)
                            if not a.size or not np.isfinite(a).all():raise ValueError("Invalid samples")
                            handle.write(a);count+=a.size
                    if count==0:raise RuntimeError("Missing speech")
                    handle.write(np.zeros(2400,dtype=np.float32));samples+=count+2400
            seconds=samples/24000
            if not 60<=len(words)/seconds*60<=350:raise ValueError("Unexpected speech duration")
            subprocess.run(["ffmpeg","-nostdin","-v","error","-y","-i",str(wav),"-ac","1","-ar","24000","-codec:a","libmp3lame","-b:a","32k",str(target)],check=True)
            subprocess.run(["ffmpeg","-nostdin","-v","error","-i",str(target),"-f","null","-"],check=True)
            print(f"Validated {target.name}: {seconds:.1f} seconds, {target.stat().st_size} bytes",flush=True)
if __name__=="__main__":main()
