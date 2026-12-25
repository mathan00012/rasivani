"""Original festive sound bed for the festival Shorts (no tanpura, no copyright): a light drum groove,
temple bells on each reveal, whooshes on cuts, pin-drop silence + low boom before the caution card.
Usage: python festival-audio.py out.wav 29 [bpm cuts care bells]
  cuts = comma list of scene start times (whoosh), care = caution scene start (pin-drop + boom, -1 = none),
  bells = comma list of reveal times (bell). With only out + dur it plays the Pongal cue list."""
import sys, wave
import numpy as np

SR = 48000
out, dur = sys.argv[1], float(sys.argv[2])
BPM = float(sys.argv[3]) if len(sys.argv) > 3 else 112
CUTS = [float(v) for v in sys.argv[4].split(',')] if len(sys.argv) > 4 else [0.0, 2.2, 4.6, 7.1, 9.6, 12.1, 14.6, 24.8, 28.3]
CARE = float(sys.argv[5]) if len(sys.argv) > 5 else 20.6
BELLS = [float(v) for v in sys.argv[6].split(',')] if len(sys.argv) > 6 and sys.argv[6] else [4.75, 7.25, 9.75, 12.25]
CUSTOM = len(sys.argv) > 4
n = int(SR * dur)
mix = np.zeros((n, 2), np.float32)
rng = np.random.default_rng(15)

def add(sig, t, gain=1.0, pan=0.0):
    i = int(t * SR); j = min(n, i + len(sig))
    if i >= n: return
    s = sig[: j - i] * gain
    mix[i:j, 0] += s * (1 - max(0, pan)); mix[i:j, 1] += s * (1 + min(0, pan))

def env(length, a=0.002, d=0.2):
    t = np.arange(int(length * SR)) / SR
    return np.minimum(1, t / a) * np.exp(-t / d)

def tom(f0=90, d=0.25):
    t = np.arange(int(0.5 * SR)) / SR
    f = f0 * (1 + 0.8 * np.exp(-t * 30))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(0.5, 0.002, d)

def slap():
    s = rng.standard_normal(int(0.12 * SR)) * env(0.12, 0.001, 0.025)
    t = np.arange(len(s)) / SR
    return (s * 0.6 + np.sin(2 * np.pi * 420 * t) * env(0.12, 0.001, 0.04)) * 0.7

def bell(f=880, d=1.8):
    t = np.arange(int(d * 1.6 * SR)) / SR
    parts = [(1, 1), (2.76, 0.5), (5.4, 0.25), (8.93, 0.12)]
    return sum(np.sin(2 * np.pi * f * k * t) * g * np.exp(-t * (1.2 + k * 0.6) / d) for k, g in parts) * 0.35

def whoosh(d=0.45, up=True):
    m = int(d * SR); s = rng.standard_normal(m)
    k = np.linspace(0.02, 0.35, m) if up else np.linspace(0.35, 0.02, m)
    y = np.zeros(m); acc = 0.0
    for i in range(m): acc += k[i] * (s[i] - acc); y[i] = acc
    return y * np.sin(np.linspace(0, np.pi, m)) ** 2 * 0.8

def boom():
    t = np.arange(int(1.2 * SR)) / SR
    return np.sin(2 * np.pi * (45 + 40 * np.exp(-t * 8)) * t) * np.exp(-t * 2.5) * 0.9

# drum groove, 112 bpm, eighth notes; drops out 20.15-20.6 (pin-drop) and gets lighter on the caution card
beat = 60 / BPM
pattern = [('t', 1.0), ('s', 0.5), ('s', 0.35), ('t', 0.7), ('t', 0.9), ('s', 0.5), ('t', 0.6), ('s', 0.45)]
T, i = 0.0, 0
TOM, SLAP = tom(), slap()
while T < dur - 0.3:
    if not (CARE - 0.45 <= T < CARE):
        kind, g = pattern[i % 8]
        g *= 0.55 if CARE >= 0 and CARE <= T < CARE + 4.2 else 1.0
        g *= min(1, T / 0.4 + 0.3)
        add(TOM if kind == 't' else SLAP, T, 0.5 * g, -0.15 if kind == 't' else 0.2)
    T += beat / 2; i += 1

# events
for t in CUTS: add(whoosh(0.4), max(0, t - 0.32), 0.35)
add(bell(660, 2.2), 1.45, 0.9)               # hook reveal
for t in BELLS: add(bell(990, 1.2), t, 0.55, 0.2)
if CARE >= 0: add(boom(), CARE + 0.05, 0.9)  # caution
end = CUTS[-2] if len(CUTS) > 1 else dur - 4
add(bell(1320, 1.0), end + 0.2, 0.5)          # end card ding
if not CUSTOM:
    for k in range(12): add(bell(1760, 0.25), 14.7 + k * 0.12, 0.12, (k % 2) * 0.6 - 0.3)  # grid tiles

mix[-int(0.25 * SR):] *= np.linspace(1, 0, int(0.25 * SR))[:, None]
mix /= max(1e-6, np.abs(mix).max()) / 0.85
w = wave.open(out, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((mix * 32767).astype('<i2').tobytes()); w.close()
