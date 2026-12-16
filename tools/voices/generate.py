"""Speaks the receiver's recordings and filters them to radio quality.

The result is kept in public/voices/, so this is only needed after changing
content/recordings.ts. It uses Kokoro (Apache 2.0). Download kokoro-v1.0.onnx
and voices-v1.0.bin from
https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0
then run, from the project folder (needs uv, ffmpeg and Node.js 22.18 or newer):

    uv run --python 3.12 --with kokoro-onnx tools/voices/generate.py <folder with both files>
"""

import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np
from kokoro_onnx import Kokoro

VOICES = {
    "2960": ("bm_george", 0.9),
    "3045": ("bm_lewis", 0.92),
    "3115": ("bf_isabella", 0.94),
    "3170": ("bf_emma", 0.9),
    "3290": ("bm_daniel", 0.98),
    "3410": ("bm_fable", 0.9),
}
RATE = 24000
DIGITS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"]

models = Path(sys.argv[1])
kokoro = Kokoro(str(models / "kokoro-v1.0.onnx"), str(models / "voices-v1.0.bin"))
source = "import('./content/recordings.ts').then((m) => console.log(JSON.stringify(m.recordings)))"
recordings = json.loads(subprocess.check_output(["node", "-e", source]))
noise = np.random.default_rng(42)
out = Path("public/voices")
out.mkdir(parents=True, exist_ok=True)

for recording in recordings:
    voice, speed = VOICES[recording["id"]]
    track = np.zeros(recording["seconds"] * RATE)
    ends = [line["at"] for line in recording["lines"][1:]] + [recording["seconds"]]
    for line, end in zip(recording["lines"], ends):
        text = re.sub(r"\d", lambda digit: DIGITS[int(digit[0])] + " ", line["text"])
        speech, rate = kokoro.create(text, voice=voice, speed=speed, lang="en-gb")
        assert rate == RATE
        length = len(speech) / RATE
        print(f"{recording['id']} {line['at']:>3}s {length:5.1f}s of {end - line['at']}s  {line['text']}")
        if length > end - line["at"]:
            sys.exit("This line runs into the next one. Move it in content/recordings.ts.")
        speech = speech / np.abs(speech).max() * 0.7
        # People talk over the hiss. What comes after them is a little too clean.
        if not line.get("network"):
            speech = np.tanh(speech * 2.2) * 0.62 + noise.normal(0, 0.012, len(speech))
        start = line["at"] * RATE
        track[start : start + len(speech)] += speech
    track += noise.normal(0, 0.006, len(track))
    # The carrier opens and closes softly.
    fade = np.linspace(0, 1, RATE // 4)
    track[: len(fade)] *= fade
    track[-len(fade) :] *= fade[::-1]
    filters = "highpass=f=320,highpass=f=320,lowpass=f=2900,lowpass=f=2900,acompressor=threshold=-20dB:ratio=3,volume=1.4,alimiter=limit=0.8"
    command = ["ffmpeg", "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(RATE), "-ac", "1", "-i", "-",
               "-af", filters, "-c:a", "libmp3lame", "-b:a", "32k", "-map_metadata", "-1", str(out / f"{recording['id']}.mp3")]
    subprocess.run(command, input=track.astype(np.float32).tobytes(), check=True)
