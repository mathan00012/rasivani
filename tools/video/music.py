"""Calm original background music: tanpura drone + soft bell melody in raga Mohanam (S R G P D).
Usage: python music.py out.wav seconds"""
import sys, wave
import numpy as np

out, secs = sys.argv[1], float(sys.argv[2])
SR = 44100
n = int(SR * secs)
mix = np.zeros(n, dtype=np.float32)
SA = 130.81
rng = np.random.default_rng(7)

def add(sig, start):
    i = int(start * SR)
    if i >= n: return
    j = min(n, i + len(sig))
    mix[i:j] += sig[: j - i]

# one tanpura pluck and one bell, made once and reused
def pluck(f, dur=4.2):
    t = np.arange(int(SR * dur)) / SR
    s = np.zeros_like(t)
    for h, a in zip(range(1, 8), [1, .6, .45, .3, .22, .15, .1]):
        s += a * np.sin(2 * np.pi * f * h * t + 0.3 * h) * (1 + 0.002 * np.sin(2 * np.pi * 0.7 * t))
    env = np.exp(-t * 0.9) * np.minimum(1, t * 40)
    return (s * env * 0.05).astype(np.float32)

def bell(f, dur=3.0):
    t = np.arange(int(SR * dur)) / SR
    s = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 3) + 0.2 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 6)
    env = np.exp(-t * 1.6) * np.minimum(1, t * 200)
    return (s * env * 0.06).astype(np.float32)

strings = [SA * 1.5, SA * 2, SA * 2, SA]
P = {f: pluck(f) for f in set(strings)}
t = 0.0
while t < secs:
    for k, f in enumerate(strings):
        add(P[f], t + k * 1.0)
    t += 4.0

scale = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3, 2, 9 / 4, 5 / 2]  # S R G P D S' R' G'
B = {}
t, idx = 2.0, 3
while t < secs - 2:
    idx = int(np.clip(idx + rng.choice([-2, -1, 1, 2, 0]), 0, len(scale) - 1))
    f = SA * 2 * scale[idx]
    if f not in B: B[f] = bell(f)
    add(B[f], t)
    t += rng.choice([1.5, 2.0, 2.0, 3.0])

# simple room echo
d = int(0.23 * SR)
for g in (0.35, 0.18):
    mix[d:] += g * mix[:-d].copy(); d *= 2
# fade in / out, normalise
fi, fo = int(2 * SR), int(3 * SR)
mix[:fi] *= np.linspace(0, 1, fi); mix[-fo:] *= np.linspace(1, 0, fo)
mix /= max(1e-6, np.abs(mix).max()) / 0.5
pcm = (mix * 32767).astype(np.int16)
with wave.open(out, 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('wrote', out, secs, 's')
