"""Speaks a narrated reel's script with Kokoro, a local text-to-speech model (Apache-2.0), voice "af_heart".

    python3 scripts/make-reel-voice.py src/beginner public/beginner /folder/with/kokoro-v1.0.onnx-and-voices-v1.0.bin

Reads <script folder>/script.json and writes <audio folder>/vo-<n>.wav, plus <script folder>/timing.json with each
line's length in seconds and "onsets": when each part of the line starts, so the picture can move with the words.
A line's words go in one of three forms:
- "say": "One sentence."        spoken in one go.
- "say": ["One.", "Two, then"]  spoken part by part and joined with a pause that suits each part's last mark,
                                so the timing of every part is known exactly.
- "items": ["C.", "E."], "beat"  a list, one item per beat; the beat stretches if a word would run into the next.
- "items" + "sing": [60, 62, ...]  each item is sung on that MIDI note, its vowel exactly on the beat ("beat" seconds,
                                fixed), held "hold" seconds. The clip starts "pre" (0.2 s) before the first vowel, so
                                the consonant leads like a singer's; timing gets "pre" and the vowel onsets.
                                "at": [seconds…] places the vowels at uneven times instead of one per beat.
A line may also set "voice", "lang" and "speed" (for example Hindi sargam in Devanagari: "voice": "hf_alpha", "lang": "hi").
Single syllables come out hissy from some voices (af_heart): measure, and prefer af_aoede or a native voice (REEL-VIRAL.md §8).
"""
import json, sys, wave
from pathlib import Path
import numpy as np
from kokoro_onnx import Kokoro

VOICE, SPEED = "af_heart", 1.0
PAUSE = {",": 0.14, ":": 0.2, ";": 0.2, ".": 0.3, "!": 0.3, "?": 0.34}  # seconds after a part, by its last mark
here = Path(__file__).resolve().parent.parent
script_dir, audio_dir, models = here / sys.argv[1], here / sys.argv[2], Path(sys.argv[3])
audio_dir.mkdir(parents=True, exist_ok=True)
kokoro = Kokoro(str(models / "kokoro-v1.0.onnx"), str(models / "voices-v1.0.bin"))
lines = json.loads((script_dir / "script.json").read_text())

def trim(samples, rate, keep=0.05):
    """Cut the silence the model leaves at both ends, keeping a short tail so the last word is not clipped."""
    loud = np.flatnonzero(np.abs(samples) > 0.01)
    if not len(loud): return samples
    return samples[max(0, loud[0] - int(keep * rate)): min(len(samples), loud[-1] + int(keep * 2 * rate))]

def clarity_db(f):
    """The voice EQ in dB (owner, reels 54 and 56: Kokoro's male voices sounded heavy): cut rumble below 90 Hz and mud
    at 280 Hz, lift presence at 3.5 kHz and air above 7 kHz, so the words stay crisp over the music."""
    f = np.maximum(f, 1.0)
    return (-12 * np.clip(np.log2(90 / f), 0, None) - 3 * np.exp(-0.5 * (np.log2(f / 280) / 0.6) ** 2)
            + 4 * np.exp(-0.5 * (np.log2(f / 3500) / 0.7) ** 2) + 3 / (1 + (7000 / f) ** 4))

def clarity(x, rate):
    """Apply clarity_db with a zero-phase FFT filter (padded, so nothing wraps around)."""
    pad = int(0.2 * rate); n = len(x) + 2 * pad
    X = np.fft.rfft(np.pad(x, pad), n) * 10 ** (clarity_db(np.fft.rfftfreq(n, 1 / rate)) / 20)
    return np.fft.irfft(X, n)[pad:pad + len(x)].astype(np.float32)

assert abs(clarity_db(np.array([3500.0]))[0] - 4) < 0.3 and clarity_db(np.array([40.0]))[0] < -12  # self-check

def speak(text, voice=VOICE, lang="en-us", speed=SPEED):
    samples, rate = kokoro.create(text, voice=voice, speed=speed, lang=lang)
    return trim(np.asarray(samples, dtype=np.float32), rate), rate

def track(x, rate, lo=110, hi=480):
    """f0 every 5 ms by autocorrelation (0 = unvoiced); takes the first lag near the best one, to avoid octave errors."""
    hop, win = int(rate * 0.005), int(rate * 0.03); out = []
    for i in range(0, max(1, len(x) - win), hop):
        w = x[i:i + win] - x[i:i + win].mean()
        if np.sqrt((w ** 2).mean()) < 0.015: out.append(0.0); continue
        ac = np.correlate(w, w, "full")[win - 1:]; ac = ac / (ac[0] or 1)
        a, b = int(rate / hi), int(rate / lo); seg = ac[a:b]; best = seg.max()
        if best < 0.45: out.append(0.0); continue
        L = a + np.flatnonzero(seg >= 0.9 * best)[0]
        while L + 1 < b and ac[L + 1] > ac[L]: L += 1
        out.append(rate / L)
    return np.array(out), hop, win

def sing(x, rate, hz, hold=0.44, pre=0.2, vib=14):
    """Turn a spoken syllable into a sung note (TD-PSOLA, so the vowel keeps its formants): the consonant stays as
    spoken, the vowel is held `hold` seconds at `hz` with a light vibrato, then fades. The vowel starts `pre` s in."""
    f, hop, win = track(x, rate)
    runs, s = [], None
    for i, on in enumerate(list(f > 0) + [False]):
        if on and s is None: s = i
        if not on and s is not None: runs.append((s, i)); s = None
    s0, s1 = max(runs, key=lambda q: q[1] - q[0])  # the longest voiced run: the vowel
    ff = np.array([np.median(f[max(s0, i - 3):min(s1, i + 4)]) for i in range(s0, s1)])
    a, b = s0 * hop + win // 2, (s1 - 1) * hop + win // 2
    period = lambda n: rate / ff[min(len(ff) - 1, max(0, (n - win // 2) // hop - s0))]
    marks = [a + int(np.argmax(x[a:a + int(period(a))]))]  # one mark per glottal cycle, on the waveform peak
    while True:
        P = period(marks[-1]); n = marks[-1] + int(round(P)); d = int(0.2 * P)
        if n + d >= min(b, len(x)): break
        marks.append(n - d + int(np.argmax(x[n - d:n + d + 1])))
    marks = np.array(marks)
    cons = x[max(0, a - int(pre * rate)):a].copy()
    if len(cons): cons *= np.minimum(1, np.arange(len(cons)) / (0.01 * rate))
    D, keep, src_end = int(hold * rate), int(0.06 * rate), a + int(0.7 * (b - a))  # skip the falling, fading end of the word
    out, t = np.zeros(D + int(0.03 * rate)), 0.0
    while t < D:
        cents = vib * np.sin(2 * np.pi * 5.5 * t / rate) * min(1, max(0, (t / rate - 0.15) / 0.15))
        src = a + t if t < keep else a + keep + (t - keep) / (D - keep) * max(1, src_end - a - keep)
        c = marks[int(np.argmin(np.abs(marks - src)))]; P = int(round(period(c))); at = int(round(t)) - P
        if c - P >= 0 and c + P <= len(x):
            g = x[c - P:c + P] * np.hanning(2 * P); lo, hi = max(0, at), min(len(out), at + 2 * P)
            if hi > lo: out[lo:hi] += g[lo - at:hi - at]
        t += rate / (hz * 2 ** (cents / 1200))
    rms = lambda y: np.sqrt((y ** 2).mean()) or 1
    out = out[:D] * rms(x[a:src_end]) / rms(out[:D])
    fade = int(0.09 * rate); out[D - fade:] *= np.linspace(1, 0, fade) ** 1.5
    sung = np.concatenate([np.zeros(int(pre * rate) - len(cons)), cons, out]).astype(np.float32)
    # self-check: the held vowel is on the note
    fv, _, _ = track(sung[int((pre + 0.08) * rate):int((pre + hold - 0.1) * rate)], rate, lo=hz / 1.5, hi=hz * 1.5)
    err = 12 * np.log2(np.median(fv[fv > 0]) / hz)
    assert abs(err) < 0.3, f"sung note is {err:+.2f} semitones off"
    return sung

def place(clips, starts, rate):
    """Lay the clips out at the given start times (seconds) in one track."""
    out = np.zeros(int(starts[-1] * rate) + len(clips[-1]), dtype=np.float32)
    for clip, start in zip(clips, starts):
        at = int(start * rate); out[at:at + len(clip)] += clip[: len(out) - at]
    return out

timing = []
for n, line in enumerate(lines, 1):
    parts = line["items"] if "items" in line else line["say"] if isinstance(line["say"], list) else [line["say"]]
    spoken = [speak(p, line.get("voice", VOICE), line.get("lang", "en-us"), line.get("speed", SPEED)) for p in parts]
    rate = spoken[0][1]
    clips = [c for c, _ in spoken]
    if "sing" in line:
        pre = line.get("pre", 0.2)
        clips = [sing(c, rate, 440 * 2 ** ((m - 69) / 12), line.get("hold", 0.44), pre) for c, m in zip(clips, line["sing"])]
        starts = line.get("at") or [round(k * line["beat"], 3) for k in range(len(clips))]  # "at": uneven times, seconds
    elif "items" in line:
        # never let one word run into the next: the beat is at least the longest word plus a breath
        beat = max(line["beat"], max(len(c) for c in clips) / rate + 0.08)
        starts = [round(k * beat, 3) for k in range(len(clips))]
    else:
        starts, t = [], 0.0
        for part, clip in zip(parts, clips):
            starts.append(round(t, 3)); t += len(clip) / rate + PAUSE.get(part.strip()[-1], 0.12)
    samples = place(clips, starts, rate)
    if line.get("clarity", True) and "sing" not in line: samples = clarity(samples, rate)  # "clarity": false to skip
    samples = samples / (np.abs(samples).max() or 1) * 0.89  # the same level for every line, with headroom
    with wave.open(str(audio_dir / f"vo-{n}.wav"), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate)
        w.writeframes((samples * 32767).astype(np.int16).tobytes())
    timing.append({"seconds": round(len(samples) / rate, 2), "onsets": starts})
    if "sing" in line: timing[-1].update(pre=pre, onsets=[round(pre + o, 3) for o in starts])
    print(n, timing[-1]["seconds"], starts)
(script_dir / "timing.json").write_text(json.dumps(timing, indent=2) + "\n")
print("total", round(sum(t["seconds"] for t in timing), 1), "s")
