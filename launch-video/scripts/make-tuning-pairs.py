"""Reel 56: two real guitar notes played together, the second one out of tune and gliding into tune, so the wobble
(beating) slows and stops. Uses the CC0 guitar samples in public/guitar (40 to 84).
Each pair: reference midi (the fretted note), tuned midi (the open string), cents at the start, when the glide starts and
ends (s). Run: python3 -I scripts/make-tuning-pairs.py public/guitar public/vertical/neck6"""
import math, struct, sys, wave

SRC, OUT = sys.argv[1], sys.argv[2]
RATE = 44100
PAIRS = {  # id: (reference, tuned string, cents at start, glide from s, glide to s)
    "hook": (45, 45, -32, 0.35, 1.9),    # low E fret 5 (A2) and the open A string
    "ea": (45, 45, -22, 1.0, 2.2),
    "ad": (50, 50, -20, 0.6, 1.6),       # A string fret 5 (D3) and the open D
    "dg": (55, 55, -20, 0.6, 1.6),       # D string fret 5 (G3) and the open G
    "gb5": (60, 59, 0, 9, 9),            # G string fret 5 is C4, a half step above the open B: it never locks
    "gb4": (59, 59, -18, 0.6, 1.6),      # G string fret 4 (B3) and the open B
    "be": (64, 64, -18, 0.6, 1.6),       # B string fret 5 (E4) and the open high E
}


def read(m):
    with wave.open(f"{SRC}/{m}.wav") as w:
        assert w.getframerate() == RATE and w.getsampwidth() == 2 and w.getnchannels() == 1
        raw = w.readframes(w.getnframes())
    return [v / 32768 for v in struct.unpack(f"<{len(raw) // 2}h", raw)]


def detuned(x, cents_at):
    """Resample x with a pitch that changes over time: phase steps by 2^(cents/1200) per output sample."""
    out, pos = [], 0.0
    while pos < len(x) - 1:
        i = int(pos); a = pos - i
        out.append(x[i] * (1 - a) + x[i + 1] * a)
        pos += 2 ** (cents_at(len(out) / RATE) / 1200)
    return out


for name, (ref, tuned, c0, g0, g1) in PAIRS.items():
    def cents(t, c0=c0, g0=g0, g1=g1):
        if t <= g0: return c0
        if t >= g1: return 0.0
        p = (t - g0) / (g1 - g0)
        return c0 * (1 - p * p * (3 - 2 * p))  # eased glide into tune
    a, b = read(ref), detuned(read(tuned), cents)
    n = min(len(a), len(b))
    mix = [(a[k] + b[k]) * 0.5 for k in range(n)]
    peak = max(abs(v) for v in mix)
    mix = [v * 0.8 / peak for v in mix]
    fade = int(0.05 * RATE)
    for k in range(fade): mix[n - 1 - k] *= k / fade
    with wave.open(f"{OUT}/pair-{name}.wav", "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE)
        w.writeframes(struct.pack(f"<{n}h", *(int(v * 32767) for v in mix)))
    hz = 440 * 2 ** ((tuned - 69) / 12)
    print(name, f"{n / RATE:.2f} s", f"wobble at start {abs(hz - hz * 2 ** (c0 / 1200)):.2f} Hz" if ref == tuned else "a half step apart")

# self-check: 0 cents leaves the note as it is
x = read(45)
assert max(abs(p - q) for p, q in zip(x[:2000], detuned(x[:2001], lambda t: 0)[:2000])) < 1e-9
