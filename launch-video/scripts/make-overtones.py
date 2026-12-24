"""Audio for reel 61 (Your ear knows #2: one note is secretly a chord), made from scratch:
- tone-N.wav: harmonic N (1 to 6) of C3 (130.81 Hz) as a pure tone, so each hidden note can be heard on its own;
- stack.wav: harmonics 1 to 6 entering one by one (every 0.45 s) and blending into one note;
- bell.wav: a struck church bell on C4 with the classic tuned partials: hum (C3, 1/2), prime (C4), tierce (a minor
  third, E♭4, ratio 1.2), quint (G4, 1.5) and nominal (C5, 2), plus a few inharmonic upper partials;
- bed.wav: 40 s of winter night under the voice: a soft low drone on C, wind, and a slow low pulse at 70 bpm.
44.1 kHz mono, peak 0.8. Run: python3 -I scripts/make-overtones.py public/vertical/bell1"""
import sys, wave
import numpy as np

RATE, C3 = 44100, 130.8128
rng = np.random.default_rng(61)
t = lambda s: np.arange(int(s * RATE)) / RATE

def save(name, x, peak=0.8):
    x = x / np.abs(x).max() * peak
    f = int(0.02 * RATE); x[-f:] *= np.linspace(1, 0, f)
    with wave.open(f"{sys.argv[1]}/{name}.wav", "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE); w.writeframes((x * 32767).astype(np.int16).tobytes())

def env(x, attack, release, total):
    return np.clip(x / attack, 0, 1) * np.clip((total - x) / release, 0, 1)

def lowpass(x, a):
    y = np.zeros_like(x); acc = 0.0
    for i, v in enumerate(x): acc += a * (v - acc); y[i] = acc
    return y

for n in range(1, 7):
    x = t(1.3)
    save(f"tone-{n}", np.sin(2 * np.pi * C3 * n * x) * env(x, 0.04, 0.4, 1.3), 0.6)

x = t(4.6); s = np.zeros(len(x))
for n in range(1, 7):
    start = (n - 1) * 0.45
    s += np.sin(2 * np.pi * C3 * n * x) * np.clip((x - start) / 0.05, 0, 1) * (1 / n ** 0.6) * env(x, 0.01, 0.8, 4.6)
save("stack", s, 0.7)

x = t(7.0); f0 = 2 * C3
parts = [(0.5, 1.0, 2.6), (1.0, 0.8, 2.0), (1.2, 0.55, 1.6), (1.5, 0.4, 1.3), (2.0, 0.6, 1.4), (2.51, 0.2, 0.6), (2.66, 0.15, 0.5), (3.01, 0.15, 0.4), (4.07, 0.1, 0.25)]
bell = sum(a * np.sin(2 * np.pi * f0 * r * x + rng.random() * 6) * np.exp(-x / d) for r, a, d in parts)
n = rng.standard_normal(len(x)); bell += 0.6 * (n - lowpass(n, 0.3)) * np.exp(-x / 0.006)  # the clapper's strike
save("bell", bell, 0.8)

x = t(40.0)
drone = 0.5 * np.sin(2 * np.pi * C3 / 2 * x) + 0.25 * np.sin(2 * np.pi * C3 * 0.75 * x)
drone *= 0.7 + 0.3 * np.sin(2 * np.pi * 0.11 * x)
n = rng.standard_normal(len(x)); wind = lowpass(n, 0.02) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.07 * x + 1)) * 6
beat = 60 / 70; ph = x % beat; pulse = np.sin(2 * np.pi * 55 * ph) * np.exp(-ph / 0.09) * 0.5
bed = 0.5 * drone + 0.5 * wind + pulse
bed *= np.clip(x / 1.5, 0, 1) * np.clip((40 - x) / 2, 0, 1)
save("bed", bed, 0.5)

# self-check: harmonic 5 of C3 is E5 (14 cents flat of equal temperament, 659.3 Hz); the tierce is within 30 cents of E♭4
assert abs(1200 * np.log2(C3 * 5 / 659.26)) < 20 and abs(1200 * np.log2(f0 * 1.2 / 311.13)) < 30
print("ok")
