"""Extra sound effects, made from scratch (no samples): public/sfx/drip.wav (a water plop), slap.wav (paper slapped onto
paper), clamp.wav (a capo snapping onto the neck), jingle.wav (one shake of sleigh bells), crackle.wav (2 s of vinyl
crackle, loopable) and ribbon.wav (a ribbon pulled through the air). 44.1 kHz mono, peak 0.8.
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

def jingle():
    x = t(0.5); out = np.zeros(len(x))
    for k in range(14):  # many small bells, each a cluster of inharmonic metal partials, hit a few ms apart
        at = int(RATE * (0.004 * k + 0.012 * rng.random())); f0 = 2400 + 2600 * rng.random(); seg = x[: len(x) - at]
        ring = sum(np.sin(2 * np.pi * f0 * r * seg + rng.random() * 6) * a for r, a in [(1, 1), (1.47, 0.6), (2.09, 0.35)])
        out[at:] += ring * np.exp(-seg / (0.05 + 0.08 * rng.random())) / 14
    n = rng.standard_normal(len(x))
    return out + 0.25 * (n - lowpass(n, 0.5)) * np.exp(-x / 0.03)

def crackle():
    x = t(2.0); out = 0.02 * lowpass(rng.standard_normal(len(x)), 0.05)
    for _ in range(90):
        i = rng.integers(0, len(x) - 200); out[i:i + 60] += rng.choice([-1, 1]) * (0.3 + 0.7 * rng.random()) * np.exp(-np.arange(60) / 8)
    return out

def ribbon():
    x = t(0.6); n = rng.standard_normal(len(x)); env = np.sin(np.pi * np.clip(x / 0.6, 0, 1)) ** 2
    flutter = 1 + 0.5 * np.sin(2 * np.pi * (18 + 30 * x) * x)
    return (n - lowpass(n, 0.12)) * env * flutter * 0.6

for name, x in [("drip", drip()), ("slap", slap()), ("clamp", clamp()), ("jingle", jingle()), ("crackle", crackle()), ("ribbon", ribbon())]:
    x = x / np.abs(x).max() * 0.8
    fade = int(0.01 * RATE); x[-fade:] *= np.linspace(1, 0, fade)
    assert np.isfinite(x).all() and np.abs(x).max() <= 0.8001
    with wave.open(f"{sys.argv[1]}/{name}.wav", "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE); w.writeframes((x * 32767).astype(np.int16).tobytes())
    print(name, f"{len(x) / RATE:.2f} s")
