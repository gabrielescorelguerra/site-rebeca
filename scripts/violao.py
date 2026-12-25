"""Violão de nylon tocado com gravações reais, uma por nota.

Gravações: "Spanish classical guitar", de roberto@zenvoid.org para o projeto FreePats (CC0, domínio público)
https://github.com/freepats/spanish-classical-guitar
"""
import random, subprocess
from pathlib import Path
import numpy as np

SR = 44100
NAMES = {'C': 0, 'C#': 1, 'D': 2, 'D#': 3, 'E': 4, 'F': 5, 'F#': 6, 'G': 7, 'G#': 8, 'A': 9, 'A#': 10, 'B': 11}
STRINGS = (40, 45, 50, 55, 59, 64)  # mi lá ré sol si mi
rnd = random.Random(7)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
db = lambda x: 10 ** (x / 20)
# quanto uma nota boa cai em meio segundo, do grave ao agudo
fall = lambda m: float(np.interp(m, (36, 60, 72, 84), (-5, -8, -10, -13)))

def load(folder):
    bank = {}
    for path in Path(folder, 'samples').glob('*.flac'):
        name = path.stem; m = NAMES[name[:-1]] + 12 * (int(name[-1]) + 1)
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(path), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
        x = np.frombuffer(raw, np.float32).astype(np.float64)
        start = max(0, int(np.argmax(np.abs(x) > np.abs(x).max() * 0.1)) - 130); x = x[start:].copy(); x[:90] *= np.linspace(0, 1, 90)
        # afinação medida, para corrigir
        part = x[4000:4000 + SR // 2]; S = np.abs(np.fft.rfft(part * np.hanning(len(part)), 1 << 19)); f = np.arange(len(S)) * SR / (1 << 19)
        near = (f > hz(m) * .97) & (f < hz(m) * 1.03); tune = float(f[near][S[near].argmax()]) / hz(m)
        rms = lambda t: np.sqrt(np.mean(x[int(t * SR):int(t * SR) + 3000] ** 2) + 1e-12)
        drop = 20 * np.log10(rms(.5) / rms(.03))
        bank[m] = dict(x=x / np.sqrt(np.mean(x[:int(.25 * SR)] ** 2)), tune=tune, drop=drop)
    return bank

def lowpass(x, cut):
    n = 1 << int(np.ceil(np.log2(len(x) + 2048))); f = np.fft.rfftfreq(n, 1 / SR)
    return np.fft.irfft(np.fft.rfft(x, n) / (1 + (f / cut) ** 2), n)[:len(x)]

def pluck(bank, m, v, length, vibrato, last):
    # entre as gravações vizinhas, prefere as que soam bem e nunca repete a mesma em seguida
    near = sorted((k for k in bank if abs(k - m) <= 2), key=lambda k: abs(k - m) * 1.6 + abs(bank[k]['drop'] - fall(k)) * .5 + (6 if k == last.get(m) else 0) + rnd.random() * 1.5)
    k = near[0]; last[m] = k; s = bank[k]
    size = int(length * SR); t = np.arange(size) / SR
    step = 2 ** ((m - k + rnd.gauss(0, 1.3) / 100) / 12) / s['tune'] * np.ones(size)
    if vibrato and length > .8: step *= 2 ** (np.clip((t - .28) / .5, 0, 1) * 7 / 1200 * np.sin(2 * np.pi * (4.9 + rnd.random() * .5) * t))
    at = np.cumsum(step) - step[0]
    x = np.interp(at, np.arange(len(s['x'])), s['x'], right=0)
    # alonga um pouco as que morrem cedo demais
    x *= db(np.minimum(max(0, fall(k) - s['drop']) * t / .5, 14))
    # ponto do ataque na corda e força do dedo: fraco é mais escuro
    d = int(SR / hz(m) * rnd.uniform(.13, .2)); y = x.copy(); y[d:] -= rnd.uniform(.05, .22) * x[:-d]
    return lowpass(y, 2600 + 7500 * (v / 100) ** 2) * (v / 80) ** 1.5

def play(bank, notes, total, solo=False):
    """notes: (início, nota, duração, força). Cada nota ocupa uma corda, e uma corda só soa uma nota por vez."""
    out = np.zeros(int(total * SR)); busy = [-1.0] * 6; plan = []; drift = 0
    for t, m, d, v in sorted(notes):
        drift = drift * .8 + rnd.gauss(0, .0035); t = max(0, t + drift)
        options = [s for s in range(6) if 0 <= m - STRINGS[s] <= 19] or [0]
        # corda livre primeiro, depois a posição mais confortável
        string = min(options, key=lambda s: (max(0, busy[s] - t) * 6 + abs((m - STRINGS[s]) - (6 if solo else 2)) * .12))
        busy[string] = t + d; plan.append([t, m, d, v, string])
    last = {}
    for i, (t, m, d, v, string) in enumerate(plan):
        following = next((p[0] for p in plan[i + 1:] if p[4] == string and p[0] > t + .02), 1e9)
        end = min(t + d, following); length = max(.09, end - t); tail = .035 if following <= t + d else .16
        x = pluck(bank, m, v, length + tail, solo, last)
        cut = int(tail * SR); x[-cut:] *= np.cos(np.linspace(0, np.pi / 2, cut)) ** 2
        a = int(t * SR); x = x[:max(0, len(out) - a)]; out[a:a + len(x)] += x
    return np.stack([out, out], 1)
