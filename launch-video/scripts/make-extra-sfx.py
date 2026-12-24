"""Three extra sound effects for reels 57 to 59, made from scratch (no samples): public/sfx/drip.wav (a water plop),
slap.wav (paper slapped onto paper) and clamp.wav (a capo snapping onto the neck). 44.1 kHz mono, peak 0.8.
Run: python3 -I scripts/make-extra-sfx.py public/sfx"""
import sys, wave
import numpy as np

RATE = 44100
rng = np.random.default_rng(7)
t = lambda s: np.arange(int(s * RATE)) / RATE

def lowpass(x, a):  # one-pole, a in 0..1 (smaller = darker)
    y = np.zeros_like(x); acc = 0.0
    for i, v in enumerate(x): acc += a * (v - acc); y[i] = acc
    return y

def drip():
    x = t(0.22); f = 380 + 1300 * (1 - np.exp(-x / 0.035))  # the pitch jumps up fast, like a drop hitting water
    s = np.sin(2 * np.pi * np.cumsum(f) / RATE) * np.exp(-x / 0.05)
    return s + 0.15 * lowpass(rng.standard_normal(len(x)), 0.3) * np.exp(-x / 0.01)

def slap():
    x = t(0.25); n = rng.standard_normal(len(x))
    body = lowpass(n, 0.25) * np.exp(-x / 0.03) + 0.4 * lowpass(n, 0.08) * np.exp(-x / 0.06)
    return body + 0.5 * np.sin(2 * np.pi * 90 * x) * np.exp(-x / 0.04)

def clamp():
    x = t(0.4); n = rng.standard_normal(len(x))
    click = (n - lowpass(n, 0.2)) * np.exp(-x / 0.004)  # a bright metal transient
    ring = sum(a * np.sin(2 * np.pi * f * x) * np.exp(-x / d) for f, a, d in [(2310, 0.35, 0.09), (3170, 0.25, 0.06), (4420, 0.15, 0.04)])
    return click + ring + 0.8 * np.sin(2 * np.pi * 78 * x) * np.exp(-x / 0.07)

for name, x in [("drip", drip()), ("slap", slap()), ("clamp", clamp())]:
    x = x / np.abs(x).max() * 0.8
    fade = int(0.01 * RATE); x[-fade:] *= np.linspace(1, 0, fade)
    assert np.isfinite(x).all() and np.abs(x).max() <= 0.8001
    with wave.open(f"{sys.argv[1]}/{name}.wav", "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE); w.writeframes((x * 32767).astype(np.int16).tobytes())
    print(name, f"{len(x) / RATE:.2f} s")
