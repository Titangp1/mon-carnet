"""Musique originale du film Mon Carnet (code, graine fixe) — 116 BPM, mi majeur, 54,6 s.
Arrangement tiré des limites de plans de plan.json (DIRECTION.md §Son) :
  0–2 mesures  : nappe qui s'ouvre + montée vers l'accroche (impact à 4,138 s)
  mesure 2     : accroche, rythmique serrée, impact au temps fort suivant (6,207 s)
  mesures 3–22 : groove clavier + basse + batterie légère ; allègement pendant la lecture des notes,
                 petite montée avant chaque nouvelle partie
  mesures 23+  : résolution sur Emaj9 avec le logo final, batterie coupée, longue traîne
Usage : python score.py <plan.json> <sortie.wav>"""
import sys, json, wave
import numpy as np

plan = json.load(open(sys.argv[1], encoding='utf-8')); OUT = sys.argv[2]
SR = 48000; BPM = plan['bpm']; BEAT = 60 / BPM; BAR = 4 * BEAT; DUR = plan['duration']
N = int(SR * DUR); L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(1186)
starts = {s['id']: s['start'] for s in plan['shots']}
hz = lambda m: 440 * 2 ** ((m - 69) / 12)

def put(sig, t, pan=0.0, g=1.0):
    i = int(round(t * SR))
    if i >= N or i + len(sig) <= 0: return
    if i < 0: sig = sig[-i:]; i = 0
    sig = sig[:N - i] * g
    L[i:i + len(sig)] += sig * np.sqrt((1 - pan) / 2) * 1.414
    R[i:i + len(sig)] += sig * np.sqrt((1 + pan) / 2) * 1.414

def env(n, a, r):
    e = np.ones(n); ai, ri = int(a * SR), int(r * SR)
    if ai: e[:ai] = np.linspace(0, 1, ai)
    if ri: e[-ri:] *= np.linspace(1, 0, ri) ** 2
    return e

def pad(m, d):
    n = int(d * SR); t = np.arange(n) / SR; s = np.zeros(n)
    for det, g in ((-.08, .5), (0, .8), (.09, .5)):
        f = hz(m) * 2 ** (det / 12)
        s += g * (np.sin(2 * np.pi * f * t) + .18 * np.sin(4 * np.pi * f * t + .4) + .06 * np.sin(6 * np.pi * f * t))
    return s * env(n, .9, 1.2)

def keys(m, d=.9):
    n = int(d * SR); t = np.arange(n) / SR; f = hz(m)
    s = np.sin(2 * np.pi * f * t) + .32 * np.sin(4 * np.pi * f * t) * np.exp(-7 * t) + .12 * np.sin(6 * np.pi * f * t) * np.exp(-11 * t)
    return s * np.exp(-4.2 * t) * env(n, .003, .06)

def bass(m, d):
    n = int(d * SR); t = np.arange(n) / SR; f = hz(m)
    s = np.sin(2 * np.pi * f * t) + .28 * np.sin(4 * np.pi * f * t) + .08 * np.sin(6 * np.pi * f * t)
    return s * np.exp(-2.2 * t) * env(n, .008, .08)

def kick(g=1.0):
    n = int(.32 * SR); t = np.arange(n) / SR; f = 46 + 90 * np.exp(-t * 32)
    return g * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 10)

def clap():
    n = int(.22 * SR); t = np.arange(n) / SR; x = rng.standard_normal(n)
    x = np.convolve(x, [1, -.6], 'same')
    e = np.exp(-t * 26) + .5 * np.exp(-((t - .012) * 300) ** 2) + .4 * np.exp(-((t - .024) * 300) ** 2)
    return x * e * .5

def hat(open_=False):
    n = int((.18 if open_ else .05) * SR); t = np.arange(n) / SR; x = rng.standard_normal(n)
    x = x - np.concatenate([[0], x[:-1]])
    return x * np.exp(-t * (18 if open_ else 80)) * .25

def riser(t0, t1, g=.25):
    n = int((t1 - t0) * SR); t = np.arange(n) / SR; p = t / (t1 - t0)
    x = rng.standard_normal(n); y = np.zeros(n); a = 0.0
    for i in range(0, n, 256):  # filtre qui s'ouvre
        k = .02 + .5 * p[i] ** 2; seg = x[i:i + 256]; o = np.empty_like(seg)
        for j, v in enumerate(seg): a += k * (v - a); o[j] = a
        y[i:i + 256] = o
    put(y * p ** 2 * g, t0, 0)

def impact(t, g=.9):
    n = int(1.6 * SR); tt = np.arange(n) / SR
    sub = np.sin(2 * np.pi * (38 + 40 * np.exp(-tt * 9)) * tt) * np.exp(-tt * 2.6)
    noise = rng.standard_normal(n) * np.exp(-tt * 14) * .25
    put((sub + noise) * g, t)

# Progression : E - C#m - A - B (un accord par mesure), voicings ouverts
CH = [[52, 59, 63, 66, 68], [49, 56, 59, 64, 68], [45, 52, 57, 61, 64], [47, 54, 59, 63, 66]]
ROOT = [40, 37, 33, 35]
nbars = int(DUR / BAR) + 1
hook0 = starts['hook']; main0 = starts['today']; out0 = starts['outro']
light = (starts['notes'] + BAR, starts['conduite'] - .1)        # allègement pendant la lecture de la courbe

for b in range(nbars):
    t0 = b * BAR; c = CH[b % 4]
    if t0 >= out0: break
    for i, m in enumerate(c[1:]): put(pad(m, BAR * 1.2), t0, (i - 1.5) * .35, .016 if t0 >= hook0 else .012 + .004 * b)
    if t0 >= hook0:
        put(bass(ROOT[b % 4], BEAT * 1.6), t0, 0, .11)
        put(bass(ROOT[b % 4], BEAT * .9), t0 + 2.5 * BEAT, 0, .08)
        put(bass(ROOT[b % 4] + 12, BEAT * .9), t0 + 3 * BEAT, 0, .08)
    # arpège de clavier en croches
    patt = [0, 2, 1, 3, 2, 4, 3, 1] if b % 2 == 0 else [0, 3, 2, 4, 1, 3, 2, 4]
    if t0 >= BAR or True:
        for k, idx in enumerate(patt):
            if t0 < hook0 and k % 2: continue
            g = (.05 if k % 2 == 0 else .035) * (.55 if t0 < hook0 else 1) * (.7 if light[0] <= t0 < light[1] else 1)
            put(keys(c[idx] + 12), t0 + k * BEAT / 2, -.3 if k % 2 == 0 else .3, g)
    # batterie
    if hook0 <= t0 < out0:
        quiet = light[0] <= t0 < light[1]
        for q in range(4):
            tb = t0 + q * BEAT
            put(kick(.3 if quiet else .38), tb, 0, 1)
            if q % 2 == 1 and not quiet: put(clap(), tb, .05, .55)
            put(hat(), tb + BEAT / 2, .4, .7)
            if not quiet: put(hat(), tb + BEAT / 4 * 3, -.35, .35)
        if b % 4 == 3: put(hat(True), t0 + 3.5 * BEAT, .2, .5)

# montées et impacts aux changements de partie
riser(1.0, hook0, .22); impact(hook0, .45)
impact(main0, .3)
for sid in ['agenda', 'notes', 'conduite', 'titan', 'pro', 'banque', 'ctrlk']:
    riser(starts[sid] - BAR / 2, starts[sid], .12)
riser(out0 - BAR, out0, .2); impact(out0, .45)
# résolution : Emaj9 long, cloche aiguë
for i, m in enumerate([40, 52, 59, 63, 66, 71]): put(pad(m, DUR - out0), out0, (i - 2.5) * .3, .028 if m > 45 else .014)
for k, m in enumerate([76, 80, 83, 87]): put(keys(m, 2.5), out0 + .25 + k * BEAT / 2, (k - 1.5) * .4, .05)

# écho stéréo léger et sortie
mix = np.stack([L, R], 1)
# passe-haut doux (~45 Hz) pour retirer le sous-grave inutile
a = np.exp(-2 * np.pi * 45 / SR); y = np.zeros_like(mix); px = np.zeros(2); py = np.zeros(2)
for i0 in range(0, N, 4096):
    seg = mix[i0:i0 + 4096]; out = np.empty_like(seg)
    for j in range(len(seg)): py = a * (py + seg[j] - px); px = seg[j]; out[j] = py
    y[i0:i0 + 4096] = out
mix = y
for d, g in ((int(.39 * SR), .22), (int(.52 * SR), .14)):
    wet = np.zeros_like(mix); wet[d:, 0] = mix[:-d, 1] * g; wet[d:, 1] = mix[:-d, 0] * g; mix += wet
fo = int(2.5 * SR); mix[-fo:] *= np.linspace(1, 0, fo)[:, None] ** 1.5
mix = np.tanh(mix / np.max(np.abs(mix)) * 1.15) * .8
with wave.open(OUT, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
print('ok', OUT, round(DUR, 2), 's')
