"""Generate Kokoro MP3 narration for text we are authorised to host."""
import json
import pathlib
import re
import subprocess
import tempfile

import numpy as np
import soundfile as sf
from kokoro import KPipeline

ROOT = pathlib.Path(__file__).resolve().parents[1]
OUT = ROOT / "audio-output"
OUT.mkdir(exist_ok=True)
catalog = (ROOT / "catalog.js").read_text(encoding="utf-8")
books = json.loads(re.search(r"window\.CURIOUS_BOOKS\s*=\s*(\[.*\])\s*;", catalog, re.S).group(1))
voices = ["af_bella", "af_heart", "am_michael", "bm_george"]
sample = "Welcome to The Curious Mind. Every story opens a door to another world, and every new idea begins with a little curiosity."
pipelines = {}
def render(text, voice, path):
    lang = voice[0]
    if lang not in pipelines:
        pipelines[lang] = KPipeline(lang_code=lang, repo_id="hexgrad/Kokoro-82M", device="cpu")
    pipe = pipelines[lang]
    parts = []
    for _, _, audio in pipe(text, voice=voice, speed=1.0, split_pattern=r"\n+"):
        if audio is not None:
            parts.append(np.asarray(audio, dtype=np.float32))
            parts.append(np.zeros(2400, dtype=np.float32))
    if not parts:
        raise RuntimeError(f"No audio generated for {path.name}")
    with tempfile.TemporaryDirectory() as temp:
        wav = pathlib.Path(temp) / "speech.wav"
        sf.write(wav, np.concatenate(parts), 24000)
        subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", str(wav), "-codec:a", "libmp3lame", "-b:a", "64k", str(path)], check=True)
    if path.stat().st_size < 1000:
        raise RuntimeError(f"Invalid audio: {path.name}")
    print(f"Created {path.name}", flush=True)

for voice in voices:
    render(sample, voice, OUT / f"preview-{voice}.mp3")
    for book in books:
        if book.get("body") and book.get("kind") == "Read here":
            render(book["title"] + ".\n" + book["body"], voice, OUT / f"book-{book['id']}-{voice}.mp3")
print("All narration assets generated.", flush=True)
