"""Builds public/bass/<midi>.wav (E1 28 to A2 45) from the FreePats "Finger Bass YR" SFZ (CC0 1.0, a real Yamaha RBX,
https://freepats.zenvoid.org/ElectricGuitar/clean-electric-bass.html). 28 to 39 are the recorded notes; 40 to 45 are the
D#2 sample re-pitched by resampling, as the SFZ itself does. Each note is cut to 2 s with a fade, peak 0.8.

    python3 -I scripts/make-bass-notes.py "<folder with the .sfz and samples/>" public/bass
"""
import re, sys, wave
from pathlib import Path
import numpy as np

src, out = Path(sys.argv[1]), Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
sfz = next(src.glob("*.sfz")).read_text()
regions = []
for body in sfz.split("<region>")[1:]:
    key = re.search(r"pitch_keycenter=(\d+)", body) or re.search(r"\bkey=(\d+)", body)
    regions.append((int(key.group(1)), src / re.search(r"sample=([^\n]+)", body).group(1).strip()))
assert len(regions) == 12, regions

def read(p):
    with wave.open(str(p)) as w:
        assert w.getnchannels() == 1 and w.getsampwidth() in (2, 3), p
        raw, width = w.readframes(w.getnframes()), w.getsampwidth()
        if width == 2:
            return np.frombuffer(raw, np.int16).astype(np.float32) / 32768, w.getframerate()
        b = np.frombuffer(raw, np.uint8).reshape(-1, 3).astype(np.int32)
        v = b[:, 0] | (b[:, 1] << 8) | (b[:, 2] << 16)
        return (np.where(v >= 1 << 23, v - (1 << 24), v) / float(1 << 23)).astype(np.float32), w.getframerate()

RATE, SECS = 44100, 2.0
for m in range(28, 46):
    c, path = min((r for r in regions if r[0] <= m), key=lambda r: m - r[0])  # re-pitch up only
    x, rate = read(path)
    assert rate == RATE
    start = int(np.flatnonzero(np.abs(x) > 0.02 * np.abs(x).max())[0])  # the pluck
    x = x[max(0, start - 64):]
    step = 2 ** ((m - c) / 12)
    n = int(SECS * RATE)
    y = np.interp(np.arange(n) * step, np.arange(len(x)), x, right=0.0)
    y *= np.minimum(1, (n - np.arange(n)) / (0.4 * RATE))
    y = y / max(1e-6, np.abs(y).max()) * 0.8
    # self-check: the pitch (autocorrelation over 0.15-0.65 s) must be within 35 cents of the target
    seg = y[int(0.15 * RATE):int(0.65 * RATE)]
    ac = np.correlate(seg, seg, "full")[len(seg) - 1:]
    target = 440 * 2 ** ((m - 69) / 12)
    lo, hi = int(RATE / (target * 1.15)), int(RATE / (target / 1.15))
    lag = lo + int(np.argmax(ac[lo:hi]))
    cents = 1200 * np.log2((RATE / lag) / target)
    assert abs(cents) < 35, (m, cents)
    with wave.open(str(out / f"{m}.wav"), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE)
        w.writeframes((y * 32767).astype(np.int16).tobytes())
    print(m, path.name, f"{cents:+.0f} cents")
