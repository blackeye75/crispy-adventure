"""Builds public/guitar/<midi>.wav (E2 40 to C6 84) from the FreePats "FSBS Electric Guitar Clean #1" bridge small SFZ
(CC0 1.0, a real Fender, https://freepats.zenvoid.org/ElectricGuitar/clean-electric-guitar.html). Each note is the
nearest sample re-pitched by resampling (at most about 2 semitones), cut to 3 s with a fade, peak 0.8.

    python3 -I scripts/make-guitar-notes.py "<folder with the .sfz and samples/>" public/guitar
"""
import re, sys, wave
from pathlib import Path
import numpy as np

src, out = Path(sys.argv[1]), Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
sfz = next(src.glob("*.sfz")).read_text()
regions = [(int(c), src / s.strip()) for c, s in re.findall(r"pitch_keycenter=(\d+).*?sample=([^\n]+)", sfz, re.S)]
assert len(regions) >= 10, regions

def read(p):
    with wave.open(str(p)) as w:
        assert w.getsampwidth() == 2 and w.getnchannels() == 1, p
        return np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768, w.getframerate()

RATE, SECS = 44100, 3.0
for m in range(40, 85):
    c, path = min(regions, key=lambda r: abs(r[0] - m))
    x, rate = read(path)
    assert rate == RATE
    start = int(np.flatnonzero(np.abs(x) > 0.02)[0])  # the pick attack
    x = x[max(0, start - 64):]
    step = 2 ** ((m - c) / 12)  # read faster to go up
    n = int(SECS * RATE)
    y = np.interp(np.arange(n) * step, np.arange(len(x)), x, right=0.0)
    y *= np.minimum(1, (n - np.arange(n)) / (0.4 * RATE))
    y = y / max(1e-6, np.abs(y).max()) * 0.8
    # self-check: the pitch (autocorrelation over 0.2-0.6 s) must be within 35 cents of the target
    seg = y[int(0.2 * RATE):int(0.6 * RATE)]
    ac = np.correlate(seg, seg, "full")[len(seg) - 1:]
    target = 440 * 2 ** ((m - 69) / 12)
    lo, hi = int(RATE / (target * 1.15)), int(RATE / (target / 1.15))
    lag = lo + int(np.argmax(ac[lo:hi]))
    cents = 1200 * np.log2((RATE / lag) / target)
    assert abs(cents) < 35, (m, path.name, round(cents))
    with wave.open(str(out / f"{m}.wav"), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE); w.writeframes((y * 32767).astype(np.int16).tobytes())
print(f"{out}: 45 notes from {len(regions)} samples")
