"""Gera public/audio/noite-feliz-milonga.mp3.

"Noite Feliz" (Franz Gruber, 1818, domínio público) em arranjo próprio de milonga campeira.
Violões: gravações reais do FreePats (CC0), em violao.py. Demais instrumentos: MuseScore General (licença MIT). Precisa de: fluidsynth, ffmpeg, musescore-general-soundfont-lossless,
pip install mido numpy e um clone de https://github.com/freepats/spanish-classical-guitar.
Uso: python3 scripts/milonga.py pasta-temporaria pasta-do-violao
"""
import random, subprocess, sys, wave
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import mido
import numpy as np
import violao

random.seed(12)
TMP = Path(sys.argv[1]); TMP.mkdir(parents=True, exist_ok=True)
OUT = Path(__file__).resolve().parent.parent / 'public/audio/noite-feliz-milonga.mp3'
FONT = '/usr/share/sounds/sf2/MuseScore_General_Full.sf2'
SR = 44100
BASE = 0.24  # cada compasso tem 8 partes, acentuadas em 3-3-2
STEP = BASE
def breathe(i, k=1.0):  # o andamento respira: anda um pouco no meio da frase e cede no fim dela
    global STEP, bar
    STEP = BASE * (1 + k * (0.012, -0.012, -0.006, 0.038)[i % 4] + (0.035 if i % 8 == 7 else 0)); bar = STEP * 8

# baixo (fundamental, sexta, quinta: a "caminhada" da milonga) e as três cordas do dedilhado
CH = {'Em': (40, 48, 47, 55, 59, 64), 'B7': (47, 51, 54, 57, 63, 66), 'G': (43, 52, 50, 55, 59, 62), 'D7': (50, 47, 45, 57, 60, 66),
      'C': (48, 45, 43, 55, 60, 64), 'Am': (45, 41, 40, 57, 60, 64), 'G/D': (50, 47, 43, 55, 59, 62), 'Gm6': (43, 52, 50, 55, 58, 64), 'Cm': (48, 44, 43, 55, 60, 63)}
e = lambda a, b, c: [(0, a, 3), (3, b, 1), (4, c, 4)]
G4, A4, B3, C5, D4, E4, F4, B4, D5 = 67, 69, 59, 72, 62, 64, 66, 71, 74
# melodia em sol maior, 24 compassos
SONG = [('G', e(62, 64, 62)), ('G', [(0, 59, 8)]), ('G', e(62, 64, 62)), ('G', [(0, 59, 8)]),
        ('D7', [(0, 69, 6), (6, 69, 2)]), ('D7', [(0, 66, 8)]), ('G', [(0, 67, 6), (6, 67, 2)]), ('G', [(0, 62, 8)]),
        ('C', [(0, 64, 6), (6, 64, 2)]), ('C', e(67, 66, 64)), ('G', e(62, 64, 62)), ('G', [(0, 59, 8)]),
        ('C', [(0, 64, 6), (6, 64, 2)]), ('C', e(67, 66, 64)), ('G', e(62, 64, 62)), ('G', [(0, 59, 8)]),
        ('D7', [(0, 69, 6), (6, 69, 2)]), ('D7', e(72, 69, 66)), ('G', [(0, 67, 8)]), ('G', [(0, 71, 8)]),
        ('G/D', [(0, 67, 3), (3, 62, 3), (6, 59, 2)]), ('D7', e(62, 60, 57)), ('G', [(0, 55, 8)]), ('G', [])]
REHARM = {3: 'Em', 11: 'Em', 13: 'Am', 15: 'Em', 19: 'Em'}
INTRO = ['Em', 'B7', 'Em', 'D7']
# segunda voz: a nota do acorde logo abaixo da melodia
SCALE = [55, 57, 59, 60, 62, 64, 66, 67, 69, 71, 72, 74, 76, 78, 79]
def second(n, chord):
    tones = {x % 12 for x in CH[chord]} - ({CH[chord][1] % 12} - {x % 12 for x in CH[chord][3:]})
    return next((x for x in range(n - 3, n - 10, -1) if x % 12 in tones), None)

tracks = {k: [] for k in 'violao solo canto cello baixo cordas sinos bombo'.split()}
curves = {k: [] for k in tracks}
def note(track, t, n, d, v, spread=0.007):
    tracks[track].append((max(0, t + random.gauss(0, spread)), n, max(0.06, d), int(min(120, max(8, v + random.gauss(0, 3))))))
def swell(track, t, d, lo, hi, tail=None):
    for i in range(13): curves[track].append((t + d * 0.62 * i / 12, lo + (hi - lo) * np.sin(i / 12 * np.pi / 2)))
    for i in range(1, 9): curves[track].append((t + d * (0.62 + 0.36 * i / 8), hi + ((tail or lo) - hi) * i / 8))

strum = -1
def guitar(t, chord, s, vel=62, last=False, busy=True):
    b1, b2, b3, a, b, c = CH[chord]
    note('violao', t, b1, 5.8 * s, vel + 14); note('violao', t + 3 * s, b2, 3.2 * s, vel + 2); note('violao', t + 6 * s, b3, 2.1 * s, vel + 6)
    global strum; strum += 1
    pattern = [(2, a, -12), (4, b, -10), (6, c, -12)] if not busy else [
        [(1, a, -14), (2, b, -9), (4, c, -5), (5, b, -13), (7, a, -10)], [(1, b, -12), (2, c, -7), (4, b, -9), (5, a, -14), (7, c, -11)],
        [(1, a, -13), (2, c, -7), (4, b, -8), (5, c, -12), (6, b, -14), (7, a, -12)], [(2, b, -8), (4, c, -6), (5, b, -13), (7, b, -13)]][(0, 1, 0, 2, 0, 1, 2, 3)[strum % 8]]
    for k, n, dv in pattern: note('violao', t + k * s, n, (8.2 - k) * s, vel + dv)  # soa até trocar o acorde
    if busy: note('violao', t + 0.012, b, 2 * s, vel - 14)

t, bar = 0.25, STEP * 8
breathe(0)
# --- abertura: violão sozinho
motif = [[(2, 71, 2), (4, 76, 3), (7, 75, 1)], [(0, 75, 3), (3, 71, 5)], [(0, 71, 2), (2, 67, 2), (4, 64, 4)], [(0, 66, 3), (3, 64, 1), (4, 60, 4)]]
for i, ch in enumerate(INTRO):
    breathe(i, 1.4); guitar(t, ch, STEP, 56 + i * 2)
    for k, n, d in motif[i]: note('solo', t + k * STEP, n, d * STEP * 1.25, 76)
    t += bar
# --- primeira volta: violões, depois contrabaixo e violoncelo
for i, (ch, mel) in enumerate(SONG):
    breathe(i); up = 12 if i >= 8 else 0  # começa na região grave do violão e abre para a aguda
    guitar(t, ch, STEP, 58 + (4 if 16 <= i < 20 else 0) - (7 if i < 8 else 0))
    for k, n, d in mel:
        if k == 0 and i in (4, 12, 16, 19): note('solo', t - 0.075, (n - 2 if n - 2 in SCALE else n - 1) + up, 0.09, 60, 0)
        note('solo', t + k * STEP, n + up, d * STEP * 1.12, (84 if k == 0 else 74) + (6 if 16 <= i < 20 else 0) - (5 if i % 8 == 7 else 0))
        low = second(n + 12, ch)
        if i >= 8 and low and d >= 2: note('solo', t + k * STEP + 0.018, low, d * STEP * 1.2, 58)
    if i >= 8:
        note('baixo', t, CH[ch][0] - (12 if CH[ch][0] > 45 else 0), 5.4 * STEP, 66); note('baixo', t + 6 * STEP, CH[ch][2] - (12 if CH[ch][2] > 45 else 0), 1.8 * STEP, 54)
    if i >= 12 and i % 2 == 0:
        n = {'C': 60, 'G': 59, 'D7': 57, 'G/D': 59}[ch]
        note('cello', t, n, bar * 1.94, 70, 0); swell('cello', t, bar * 2, 38, 86)
    if i in (7, 15): note('sinos', t + 4 * STEP, 74, 2, 46); note('sinos', t + 6 * STEP, 79, 2, 40)
    t += bar
# --- ponte: conversa entre violão e violoncelo
bridge = [[(0, 71, 3), (3, 76, 3), (6, 75, 2)], [(0, 78, 3), (3, 75, 3), (6, 71, 2)], [(0, 76, 3), (3, 74, 1), (4, 71, 4)], [(0, 72, 3), (3, 71, 1), (4, 69, 4)]]
def drum(t, soft=0):
    for k, v in ((0, 66), (6, 44)): note('bombo', t + k * STEP, 41, 0.8, v - soft, 0.004)
for i, ch in enumerate(INTRO):
    breathe(i, 1.2); guitar(t, ch, STEP, 62); drum(t, 20 - i * 3)
    note('baixo', t, CH[ch][0] - (12 if CH[ch][0] > 45 else 0), 5.4 * STEP, 70); note('baixo', t + 6 * STEP, CH[ch][2] - (12 if CH[ch][2] > 45 else 0), 1.8 * STEP, 58)
    for k, n, d in bridge[i]: note('solo', t + k * STEP, n, d * STEP * 1.25, 80); note('solo', t + k * STEP + 0.016, second(n, ch) or n - 12, d * STEP * 1.2, 56)
    note('canto', t, (55, 54, 55, 57)[i], bar * 0.99, 72, 0); swell('canto', t, bar, 48, 84, 58)
    t += bar
# --- segunda volta: o violoncelo canta (0-7), devolve ao violão (8-15) e os dois se juntam no auge (16-23)
held = [62, 67, 71]
def lead(chord):  # cada voz das cordas anda para a nota mais próxima do próximo acorde
    global held
    tones = [n for n in range(59, 80) if n % 12 in {x % 12 for x in chord}]; out = []
    for h in held: out.append(min((n for n in tones if n not in out), key=lambda n: abs(n - h)))
    held = sorted(out); return held
counter = [59, 62, 64, 62, 60, 57, 59, 62, 64, 60, 59, 64, 64, 64, 62, 64, 66, 69, 67, 67, 62, 60, 59, 59]
for i, (ch0, mel) in enumerate(SONG):
    ch = REHARM.get(i, ch0); peak = 16 <= i < 20
    breathe(i, 0.8); cello = i < 8 or i >= 16; plucked = i >= 8
    guitar(t, ch, STEP, 61 + 6 * peak); drum(t, 6 - 6 * peak if i < 20 else (i - 19) * 7)
    note('baixo', t, CH[ch][0] - (12 if CH[ch][0] > 45 else 0), 5.4 * STEP, 74 + 6 * peak); note('baixo', t + 3 * STEP, CH[ch][0] - (12 if CH[ch][0] > 45 else 0) + 12, 0.8 * STEP, 40); note('baixo', t + 6 * STEP, CH[ch][2] - (12 if CH[ch][2] > 45 else 0), 1.8 * STEP, 60)
    for k, n, d in mel:
        hi = n + 12
        if cello: note('canto', t + k * STEP, n, d * STEP * 1.04, 88 if k == 0 else 80, 0.003)
        if plucked: note('solo', t + k * STEP + 0.008, hi, d * STEP * 1.3, (84 if k == 0 else 75) + 5 * peak)
        low = second(hi, ch)
        if plucked and low and d >= 2: note('solo', t + k * STEP + 0.026, low, d * STEP * 1.2, 55)
        if k == 0 and (peak or i in (0, 2, 8, 10)): note('sinos', t, hi, 2.2, 44 + 8 * peak)
    if mel and cello: swell('canto', t, bar, 78 + 8 * peak, 106 + 14 * peak, 80)
    c = counter[i] - 12
    note('cello', t, c, bar * 0.99, 74, 0); swell('cello', t, bar, 60, 88 + 12 * peak, 62)
    if i >= 4:
        for n in lead(CH[ch][3:]): note('cordas', t, n, bar * 1.04, 46 + 14 * peak, 0)
        swell('cordas', t, bar, 50 + 14 * peak, 62 + 28 * peak, 54 + 12 * peak)
    t += bar
# --- final: volta o violão, devagar
for i, ch in enumerate(['C', 'Gm6', 'D7', 'G']):
    s = BASE * (1.03, 1.08, 1.17, 1.3)[i]
    if i < 3:
        guitar(t, ch, s, 54 - 3 * i, busy=i < 2)
        for k, n, d in ([(0, 64, 3), (3, 66, 1), (4, 67, 4)], [(0, 64, 4), (4, 62, 4)], [(0, 66, 3), (3, 64, 1), (4, 60, 4)])[i]: note('solo', t + k * s, n + 12, d * s * 1.3, 74 - 4 * i)
        note('cello', t, (60, 58, 57)[i], 7.9 * s, 60, 0); swell('cello', t, 8 * s, 44, 70 - 6 * i)
        note('baixo', t, CH[ch][0] - 12, 7 * s, 54)
    else:
        for j, n in enumerate((43, 50, 55, 59, 62, 67, 71)): note('violao', t + j * 0.055, n, 5, 60 - j * 2, 0.002)
        note('baixo', t, 31, 4, 52); note('cello', t, 55, 3.6, 54, 0); swell('cello', t, 3.6, 50, 66, 20)
        for j, n in enumerate((83, 86, 91)): note('sinos', t + (3 + j * 2) * s, n - 12, 2.8, 44 - j * 4)
    t += 8 * s
TOTAL = t + 2.6

PROGRAM = dict(violao=24, solo=24, canto=42, cello=42, baixo=32, cordas=49, sinos=8, bombo=116)
#            nível (dB), panorama, sala, corte de graves (Hz)
MIX = dict(violao=(-24.5, -0.28, .20, 70), solo=(-19.5, 0.16, .26, 110), canto=(-20.5, -0.06, .32, 75), cello=(-28, -0.38, .34, 90),
           baixo=(-25, 0.0, .08, 32), cordas=(-29.5, 0.30, .45, 180), sinos=(-30, 0.34, .5, 300), bombo=(-31, -0.06, .3, 35))
def loud(x):  # nível de quando o instrumento está tocando de verdade
    block = SR // 5; frames = x[:len(x) // block * block].reshape(-1, block, 2)
    rms = np.sqrt((frames ** 2).mean((1, 2))); return np.sqrt(np.mean(rms[rms > rms.max() * 0.12] ** 2))
def render(name):
    channel = 0
    events = [(0, mido.Message('program_change', channel=channel, program=PROGRAM[name])), (0, mido.Message('control_change', channel=channel, control=91, value=0)), (0, mido.Message('control_change', channel=channel, control=93, value=0))]
    for at, n, d, v in tracks[name]: events += [(at, mido.Message('note_on', channel=channel, note=n, velocity=v)), (at + d, mido.Message('note_off', channel=channel, note=n))]
    for at, v in curves[name]: events.append((at, mido.Message('control_change', channel=channel, control=11, value=int(min(127, max(0, v))))))
    events.append((TOTAL, mido.Message('control_change', channel=channel, control=64, value=0)))
    events.sort(key=lambda x: (x[0], x[1].type == 'note_on'))
    midi = mido.MidiFile(ticks_per_beat=1000); track = mido.MidiTrack(); midi.tracks.append(track)
    track.append(mido.MetaMessage('set_tempo', tempo=1_000_000)); last = 0
    for at, message in events: tick = round(at * 1000); track.append(message.copy(time=tick - last)); last = tick
    midi.save(TMP / f'{name}.mid')
    subprocess.run(['fluidsynth', '-ni', '-q', '-R', '0', '-C', '0', '-g', '0.7', '-r', str(SR), '-O', 's16', '-F', str(TMP / f'{name}.wav'), FONT, str(TMP / f'{name}.mid')], check=True, capture_output=True)
    with wave.open(str(TMP / f'{name}.wav')) as w: data = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, 2).astype(np.float64) / 32768
    size = int(TOTAL * SR); out = np.zeros((size, 2)); out[:min(size, len(data))] = data[:size]
    return name, out
guitars = ('violao', 'solo')
with ThreadPoolExecutor(4) as pool: stems = dict(pool.map(render, [k for k in tracks if k not in guitars]))
bank = violao.load(sys.argv[2])
for k in guitars: stems[k] = violao.play(bank, tracks[k], int(TOTAL * SR) / SR, solo=k == 'solo')
assert all(len(x) == int(TOTAL * SR) for x in stems.values())

# sala: reverberação curta e quente, com começo atrasado para não borrar o ataque
n = int(SR * 2.4); rng = np.random.default_rng(4); decay = np.exp(-np.arange(n) / SR * 3.1)
ir = rng.standard_normal((n, 2)) * decay[:, None]
for ms, g in ((11, .5), (17, .42), (23, .36), (31, .3), (41, .24), (53, .2)): ir[int(SR * ms / 1000), 0] += g * 26; ir[int(SR * (ms + 2.3) / 1000), 1] += g * 26
size = int(TOTAL * SR); full = size + n
while True:  # próximo tamanho só com fatores 2, 3 e 5
    m = full
    for f in (2, 3, 5):
        while m % f == 0: m //= f
    if m == 1 and full % 2 == 0: break
    full += 1
n = full - size; freqs = np.fft.rfftfreq(size + n, 1 / SR)
IR = np.fft.rfft(ir, size + n, axis=0) * (1 / (1 + (freqs / 3300) ** 2))[:, None] * (freqs / (freqs + 160))[:, None]
IR /= np.sqrt(np.mean(np.abs(IR) ** 2)); IR *= np.exp(-2j * np.pi * freqs * 0.022)[:, None]
mixed = np.zeros((size + n, 2)); levels = {}
for name, stem in stems.items():
    target, pan, wet, cut = MIX[name]
    mono = stem.mean(1, keepdims=True); stem = mono * 0.6 + stem * 0.4
    stem = stem * [np.cos((pan + 1) * np.pi / 4) * 1.414, np.sin((pan + 1) * np.pi / 4) * 1.414]
    S = np.fft.rfft(stem, size + n, axis=0) * (freqs ** 2 / (freqs ** 2 + cut ** 2))[:, None]
    if name in ('solo', 'violao'): S *= ((1 + 1.1 * np.exp(-((np.log2(np.maximum(freqs, 1) / 2600)) ** 2) / 1.6)) * (1 - 0.2 * np.exp(-((np.log2(np.maximum(freqs, 1) / 380)) ** 2))))[:, None]
    if name == 'canto': S *= (1 - 0.3 * np.exp(-((np.log2(np.maximum(freqs, 1) / 2900)) ** 2)))[:, None]
    dry = np.fft.irfft(S, size + n, axis=0); gain = 10 ** (target / 20) / loud(dry)
    mixed += np.fft.irfft(S * gain * (1 + 0.55 * wet * IR), size + n, axis=0); levels[name] = 20 * np.log10(gain)
mixed = mixed[:size]; mixed = np.tanh(mixed / np.percentile(np.abs(mixed), 99.95) * 0.75)
fade = int(SR * 1.6); mixed[-fade:] *= np.linspace(1, 0, fade)[:, None] ** 1.5
with wave.open(str(TMP / 'mix.wav'), 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mixed / np.abs(mixed).max() * 0.94 * 32767).astype(np.int16).tobytes())
OUT.parent.mkdir(parents=True, exist_ok=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(TMP / 'mix.wav'), '-af', 'highshelf=f=7500:g=-1.5,loudnorm=I=-17:TP=-1.5:LRA=10', '-ar', '44100', '-b:a', '176k', str(OUT)], check=True)
print(f'{TOTAL:.1f}s', {k: round(float(v), 1) for k, v in levels.items()})
