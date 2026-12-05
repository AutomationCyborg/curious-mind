"""Narrate original Curious Mind articles using a shared model per bounded batch."""
import argparse,json,pathlib,re,subprocess,tempfile
import numpy as np
import soundfile as sf
from kokoro import KPipeline

EDITORIALS={26,27,28,29,30,31,37,38,39,40,41,42,43,45,48,49}
def speech_chunks(body):
    # Preserve section order, punctuation and all words; prefer sentence boundaries.
    for block in re.split(r"\n\s*\n",body):
        words=re.sub(r"^##\s+","",block).split()
        start=0
        while start<len(words):
            end=min(start+60,len(words))
            if end<len(words):
                for candidate in range(end,max(start+30,end-20),-1):
                    if re.search(r'[.!?][”"’\']?$',words[candidate-1]):
                        end=candidate
                        break
            yield " ".join(words[start:end])
            start=end
def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("--ids",nargs="+",type=int,required=True)
    parser.add_argument("--voice",choices=["af_bella","am_onyx"],required=True)
    args=parser.parse_args()
    if not 1<=len(args.ids)<=4 or len(set(args.ids))!=len(args.ids) or not set(args.ids)<=EDITORIALS:raise ValueError("Unapproved batch")
    out=pathlib.Path("editorial-audio-output");out.mkdir(exist_ok=True)
    # Reuse a single CPU pipeline for up to four articles rather than loading it for every article.
    pipe=KPipeline(lang_code=args.voice[0],repo_id="hexgrad/Kokoro-82M",device="cpu")
    for ident in args.ids:
        article=json.loads(pathlib.Path(f"editorials/{ident}.json").read_text(encoding="utf-8"))
        body=article["body"]
        count=len(re.sub(r"(?m)^## ","",body).split())
        if article["id"]!=ident or article["author"]!="The Curious Mind" or not 1000<=count<=2000:raise ValueError("Invalid editorial source")
        text=article["title"]+".\n\n"+body
        chunks=list(speech_chunks(text))
        assert " ".join(" ".join(chunks).split())==" ".join(re.sub(r"(?m)^## ","",text).split())
        words=sum(len(chunk.split()) for chunk in chunks)
        target=out/f"part-{ident}-{args.voice}-0001-of-0001.mp3"
        with tempfile.TemporaryDirectory() as td:
            wav=pathlib.Path(td)/"narration.wav"
            samples=0
            with sf.SoundFile(wav,mode="w",samplerate=24000,channels=1,subtype="PCM_16") as handle:
                for chunk in chunks:
                    size=0
                    for _,_,audio in pipe(chunk,voice=args.voice,speed=1.0):
                        if audio is not None:
                            a=np.asarray(audio,dtype=np.float32)
                            if not a.size or not np.isfinite(a).all():raise ValueError("Invalid speech samples")
                            handle.write(a);size+=a.size
                    if not size:raise ValueError("Missing narration chunk")
                    handle.write(np.zeros(2400,dtype=np.float32))
                    samples+=size+2400
            seconds=samples/24000
            if not 60<=words/seconds*60<=350:raise ValueError("Unexpected duration")
            subprocess.run(["ffmpeg","-nostdin","-v","error","-y","-i",str(wav),"-ac","1","-ar","24000","-codec:a","libmp3lame","-b:a","32k",str(target)],check=True)
            subprocess.run(["ffmpeg","-nostdin","-v","error","-i",str(target),"-f","null","-"],check=True)
            print(f"Validated complete article {ident}: {count} words, {seconds:.1f} seconds, {target.stat().st_size} bytes",flush=True)
if __name__=="__main__":main()
