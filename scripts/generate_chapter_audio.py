"""One MP3 per chapter and voice for the native edition. Run once; the site only plays files."""
import pathlib, re, subprocess, tempfile
import numpy as np
import soundfile as sf
from kokoro import KPipeline
import stage_sample_book

def main():
    book = stage_sample_book.build()
    out = pathlib.Path("chapter-audio-output"); out.mkdir(exist_ok=True)
    for voice in [v["id"] for v in book["audio"]["voices"]]:
        pipe = KPipeline(lang_code=voice[0], repo_id="hexgrad/Kokoro-82M", device="cpu")
        for chapter in book["chapters"]:
            words = " ".join([chapter["title"] + "."] + [b["text"] for b in chapter["blocks"]]).split()
            with tempfile.TemporaryDirectory() as temp:
                wav = pathlib.Path(temp) / "speech.wav"
                with sf.SoundFile(wav, mode="w", samplerate=24000, channels=1, subtype="PCM_16") as handle:
                    start = 0
                    while start < len(words):
                        end = min(len(words), start + 60)
                        # Break at a sentence end where possible so the voice pauses naturally.
                        for c in range(end, start + 25, -1):
                            if re.search(r'[.!?;:]["\']?$', words[c - 1]):
                                end = c; break
                        count = 0
                        for _, _, audio in pipe(" ".join(words[start:end]), voice=voice, speed=1.0):
                            if audio is not None:
                                a = np.asarray(audio, dtype=np.float32); handle.write(a); count += a.size
                        if not count:
                            raise RuntimeError("Missing speech")
                        start = end
                target = out / f"book{book['id']}-{chapter['id']}-{voice}.mp3"
                subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", str(wav), "-ac", "1", "-b:a", "32k", str(target)], check=True)
                print(target.name, target.stat().st_size, flush=True)

if __name__ == "__main__":
    main()
