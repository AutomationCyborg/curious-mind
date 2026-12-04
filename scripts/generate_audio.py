"""Generate Kokoro MP3 narration for text we are authorised to host."""
import json
import os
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
allowed_voices = ["af_bella","af_kore","af_aoede","af_sarah","af_river","bf_isabella","af_heart","am_michael","am_fenrir","am_eric","am_liam","am_onyx","am_santa","bm_fable","bm_lewis","bm_daniel","bm_george", "am_adam"]
requested = os.environ.get("CM_VOICES", ",".join(allowed_voices)).split(",")
voices = [v.strip() for v in requested if v.strip()]
if not voices or any(v not in allowed_voices for v in voices):
    raise ValueError("Unknown narration voice")
sample = "The rain had stopped, but the city was still awake. He stood in the doorway, his voice low and deliberate. I told you I would return. She held his gaze, wondering whether to trust the promise or the silence that followed."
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
