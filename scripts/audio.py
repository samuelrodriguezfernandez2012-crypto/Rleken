"""Musica y efectos sintetizados por codigo (sin copyright) + mezcla con la voz.

Uso: python3 scripts/audio.py <video>
  lee   assets/<video>/voz_raw.wav  y  src/videos/<video>/words.json
  crea  public/<video>/mezcla.wav   (-14 LUFS)
"""
import json
import os
import subprocess
import sys
import wave

import numpy as np

SR = 48000
rng = np.random.default_rng(7)


# ---------------- utilidades ----------------
def t_(d):
    return np.arange(int(SR * d)) / SR


def env(n, a=0.005, r=0.1):
    e = np.ones(n)
    na, nr = min(n, int(SR * a)), min(n, int(SR * r))
    if na:
        e[:na] = np.linspace(0, 1, na)
    if nr:
        e[-nr:] *= np.linspace(1, 0, nr)
    return e


def add(buf, sig, at, gain=1.0):
    i = int(at * SR)
    if i >= len(buf) or i < 0:
        return
    j = min(len(buf), i + len(sig))
    buf[i:j] += sig[: j - i] * gain


def note(m):
    return 440 * 2 ** ((m - 69) / 12)


def lowpass(x, k=0.1):
    """filtro paso bajo de un polo (vectorizado por bloques via lfilter casero)"""
    y = np.empty_like(x)
    acc = 0.0
    for i, v in enumerate(x):
        acc += k * (v - acc)
        y[i] = acc
    return y


def osc(f, d):
    """oscilador seno con frecuencia constante o variable (array)"""
    if np.isscalar(f):
        return np.sin(2 * np.pi * f * t_(d))
    return np.sin(2 * np.pi * np.cumsum(f) / SR)


def noise(d):
    return rng.uniform(-1, 1, int(SR * d))


# ---------------- instrumentos ----------------
def kick(d=0.35):
    t = t_(d)
    return osc(50 + 110 * np.exp(-t * 30), d) * np.exp(-t * 9)


def snare(d=0.2):
    t = t_(d)
    return (noise(d) * 0.7 + np.sin(2 * np.pi * 190 * t) * 0.4) * np.exp(-t * 18)


def hat(d=0.05):
    t = t_(d)
    n = noise(d)
    return (n - lowpass(n, 0.5)) * np.exp(-t * 70)


def pluck(f, d=0.25, decay=12):
    t = t_(d)
    s = np.sign(np.sin(2 * np.pi * f * t)) * 0.5 + np.sin(2 * np.pi * f * 2 * t) * 0.3
    return s * np.exp(-t * decay) * env(len(t), 0.002, 0.03)


def bell(f, d=1.2):
    t = t_(d)
    s = np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.76 * t) + 0.25 * np.sin(2 * np.pi * f * 5.4 * t)
    return s * np.exp(-t * 3.5) * env(len(t), 0.002, 0.05) * 0.5


def bass(f, d=0.22):
    t = t_(d)
    s = lowpass(2 * (t * f % 1) - 1, 0.08)
    return s * env(len(t), 0.004, 0.05)


def pad(f, d):
    t = t_(d)
    s = sum(np.sin(2 * np.pi * f * m * t + m) / (i + 1) for i, m in enumerate([1, 1.004, 2, 0.5]))
    return s * env(len(t), 0.6, 0.8) * 0.3


def drone(f, d, wob=0.7):
    t = t_(d)
    ff = f * (1 + 0.01 * np.sin(2 * np.pi * wob * t))
    s = osc(ff, d) + 0.6 * osc(ff * 1.06, d) + 0.3 * osc(ff * 0.5, d)
    return s * env(len(t), 0.4, 0.3)


PROG_MINOR = [57, 53, 60, 55]  # Am F C G
ARP = [0, 3, 7, 12, 7, 3, 0, 7]


class Music:
    def __init__(self, n, bpm=128):
        self.b = np.zeros(n)
        self.beat = 60 / bpm

    def loop(self, start, end, fn):
        k, t = 0, start
        while t < end - 0.01:
            fn(k, t)
            k += 1
            t = start + k * self.beat

    def happy(self, s, e, prog=PROG_MINOR):
        B = self.beat

        def f(b, t):
            root = prog[(b // 4) % len(prog)]
            add(self.b, kick(), t, 0.55)
            if b % 2:
                add(self.b, snare(), t, 0.25)
            add(self.b, hat(), t + B / 2, 0.12)
            add(self.b, bass(note(root - 12), B * 0.45), t, 0.35)
            add(self.b, bass(note(root - 12), B * 0.4), t + B / 2, 0.25)
            for k in range(2):
                add(self.b, pluck(note(root + 12 + ARP[(b * 2 + k) % 8])), t + k * B / 2, 0.1)

        self.loop(s, e, f)

    def tense(self, s, e, roots=(45, 45, 46, 44)):
        B = self.beat

        def f(b, t):
            add(self.b, kick(), t, 0.7)
            add(self.b, kick(), t + B / 2, 0.35)
            if b % 2:
                add(self.b, snare(0.25), t, 0.35)
            for k in range(4):
                add(self.b, hat(), t + k * B / 4, 0.09)
            root = roots[(b // 4) % len(roots)]
            for k in range(4):
                add(self.b, bass(note(root), B * 0.22), t + k * B / 4, 0.32)
            if b % 4 == 0:
                add(self.b, pad(note(root + 24), B * 4), t, 0.25)
                add(self.b, pad(note(root + 27), B * 4), t, 0.2)

        self.loop(s, e, f)

    def calm(self, s, e, notes=(60, 64, 67)):
        for i, n in enumerate(notes):
            add(self.b, pad(note(n), e - s), s, 0.3 - i * 0.05)
        k, t = 0, s
        while t < e - 0.2:
            add(self.b, pluck(note([72, 76, 79, 84][k % 4]), 0.6), t, 0.07)
            t += self.beat
            k += 1

    def creepy(self, s, e, root=50, ticks=True):
        add(self.b, drone(note(root), e - s) * np.linspace(0.4, 1, int(SR * (e - s))), s, 0.25)
        t = s
        while t < e:
            add(self.b, kick(0.5), t, 0.6)
            t += self.beat * 2
        if ticks:
            t = s
            while t < e:
                add(self.b, hat(0.03), t, 0.25)
                t += self.beat / 2

    def musicbox(self, s, e, seq=(69, 72, 76, 74, 72, 71, 72, 69, 68, 71, 74, 72), step=None):
        """cajita de musica inquietante (menor)"""
        step = step or self.beat
        k, t = 0, s
        while t < e - 0.1:
            add(self.b, bell(note(seq[k % len(seq)] + 12), 1.0), t, 0.18)
            t += step
            k += 1
        add(self.b, drone(note(45), e - s), s, 0.12)

    def epic(self, s, e, roots=(45, 41, 48, 43)):
        B = self.beat

        def f(b, t):
            root = roots[(b // 4) % len(roots)]
            add(self.b, kick(0.5), t, 0.8)
            if b % 2:
                add(self.b, snare(0.3), t, 0.4)
                add(self.b, snare(0.15), t + B * 0.75, 0.15)
            add(self.b, bass(note(root - 12), B * 0.9), t, 0.4)
            if b % 4 == 0:
                for n in (0, 7, 12, 15):
                    add(self.b, pad(note(root + 12 + n), B * 4), t, 0.16)

        self.loop(s, e, f)

    def outro(self, s, e, prog=PROG_MINOR):
        B = self.beat

        def f(b, t):
            root = prog[(b // 4) % len(prog)]
            add(self.b, kick(), t, 0.4)
            add(self.b, hat(), t + B / 2, 0.1)
            add(self.b, pluck(note(root + 12 + ARP[b % 8])), t, 0.09)
            add(self.b, bass(note(root - 12), B * 0.4), t, 0.25)

        self.loop(s, e, f)

    def tapestop(self, at, length=0.5):
        a, b = int((at - length) * SR), int(at * SR)
        seg = self.b[a:b].copy()
        idx = np.cumsum(np.linspace(1, 0.05, len(seg) * 2))
        idx = idx[idx < len(seg) - 1].astype(int)
        self.b[a:b] = 0
        add(self.b, seg[idx] * np.linspace(1, 0, len(idx)), at - length)

    def silence(self, s, e):
        a, b = int(s * SR), int(e * SR)
        fade = min(int(0.05 * SR), b - a)
        self.b[a : a + fade] *= np.linspace(1, 0, fade)
        self.b[a + fade : b] = 0


# ---------------- efectos ----------------
def whoosh(d=0.45, up=True):
    t = t_(d)
    n = noise(d)
    k = np.linspace(0.02, 0.4, len(t)) if up else np.linspace(0.4, 0.02, len(t))
    y = np.empty_like(n)
    acc = 0.0
    for i in range(len(n)):
        acc += k[i] * (n[i] - acc)
        y[i] = acc
    return y * np.sin(np.pi * t / d) * 1.6


def impact(d=0.8):
    t = t_(d)
    return kick(d) * 1.2 + lowpass(noise(d), 0.05) * np.exp(-t * 6) * 2


def sparkle(d=0.8):
    out = np.zeros(int(SR * d))
    for k in range(10):
        s = osc(note(84 + rng.integers(0, 14)), 0.15) * np.exp(-t_(0.15) * 25)
        i = int(k * len(out) / 12)
        out[i : i + len(s)] += s[: len(out) - i]
    return out * 0.6


def zap(d=0.35):
    t = t_(d)
    return osc(2400 * np.exp(-t * 9) + 200, d) * np.exp(-t * 6)


def rise(d=1.0):
    t = t_(d)
    return osc(300 + 900 * (t / d) ** 2, d) * env(len(t), 0.05, 0.1) * 0.6


def coin():
    a = osc(note(88), 0.08) * np.exp(-t_(0.08) * 10)
    b = osc(note(95), 0.5) * np.exp(-t_(0.5) * 7)
    return np.concatenate([a, b]) * 0.6


def rumble(d=2.0):
    return lowpass(noise(d), 0.01) * 6 * env(int(SR * d), 0.4, 0.3)


def crack():
    t = t_(0.6)
    n = noise(0.6) * (np.exp(-t * 14) + 0.4 * (rng.uniform(0, 1, len(t)) > 0.995))
    return n + kick(0.6) * 0.8


def tick():
    t = t_(0.12)
    return np.sin(2 * np.pi * 1500 * t) * np.exp(-t * 50)


def poof():
    t = t_(1.0)
    return lowpass(noise(1.0), 0.15) * np.exp(-t * 5) * 1.5 + sparkle(1.0) * 0.8


def ding():
    t = t_(1.2)
    return (np.sin(2 * np.pi * note(84) * t) + 0.5 * np.sin(2 * np.pi * note(91) * t)) * np.exp(-t * 4) * 0.5


def glitch(d=0.6):
    out = np.zeros(int(SR * d))
    for _ in range(8):
        s = np.sign(osc(rng.uniform(100, 2000), 0.05))
        i = int(rng.uniform(0, 0.9) * len(out))
        out[i : i + len(s)] += s[: len(out) - i] * 0.5
    return out


def freeze():
    t = t_(1.2)
    return osc(3000 + 2000 * np.sin(2 * np.pi * 9 * t), 1.2) * np.exp(-t * 3) * 0.4


def boom(d=2.0):
    t = t_(d)
    return osc(70 * np.exp(-t * 0.8) + 30, d) * np.exp(-t * 1.5) * 1.4


def pop():
    t = t_(0.12)
    return osc(300 + 1200 * t / 0.12, 0.12) * np.exp(-t * 25)


def heartbeat():
    def thump(f=55):
        t = t_(0.25)
        return osc(f + 40 * np.exp(-t * 30), 0.25) * np.exp(-t * 14)

    out = np.zeros(int(SR * 0.8))
    add(out, thump(), 0.0, 1.0)
    add(out, thump(48), 0.22, 0.7)
    return out * 1.4


def glass(d=1.2):
    out = lowpass(noise(d), 0.6) * np.exp(-t_(d) * 9) * 0.8
    for _ in range(26):
        f = rng.uniform(2500, 7500)
        s = osc(f, 0.25) * np.exp(-t_(0.25) * rng.uniform(15, 40))
        add(out, s, rng.uniform(0, d * 0.7), rng.uniform(0.15, 0.4))
    return out + kick(d) * 0.3


def screech(d=1.0):
    t = t_(d)
    s = osc(1800 - 1500 * (t / d) ** 0.7, d) * 0.5 + noise(d) * 0.3
    return s * env(len(t), 0.01, 0.2) * np.exp(-t * 1.0)


def scratch():
    t = t_(0.5)
    f = 800 + 700 * np.sin(2 * np.pi * 6 * t)
    n = noise(0.5)
    return (osc(f, 0.5) * 0.5 + (n - lowpass(n, 0.3)) * 0.6) * env(len(t), 0.005, 0.1)


def static(d=0.6):
    n = noise(d)
    return (n - lowpass(n, 0.2)) * env(int(SR * d), 0.01, 0.1)


def wind(d=3.0):
    t = t_(d)
    n = noise(d)
    k = 0.03 + 0.03 * (1 + np.sin(2 * np.pi * 0.7 * t))
    y = np.empty_like(n)
    acc = 0.0
    for i in range(len(n)):
        acc += k[i] * (n[i] - acc)
        y[i] = acc
    return y * 5 * env(len(t), 0.4, 0.5)


def schoolbell(d=1.5):
    t = t_(d)
    return osc(1250, d) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 22 * t))) * env(len(t), 0.01, 0.2) * 0.5


def whispers(d=2.0, n=14):
    out = np.zeros(int(SR * d))
    for _ in range(n):
        ln = rng.uniform(0.2, 0.6)
        x = noise(ln)
        x = lowpass(x - lowpass(x, 0.05), 0.4) * np.sin(np.pi * t_(ln) / ln) * (1 + np.sin(2 * np.pi * rng.uniform(4, 9) * t_(ln)))
        add(out, x, rng.uniform(0, d - ln), rng.uniform(0.3, 0.8))
    return out * 1.5


def bark():
    t = t_(0.18)
    s = osc(500 * np.exp(-t * 6) + 250, 0.18) * 0.7 + lowpass(noise(0.18), 0.3) * 0.5
    out = np.zeros(int(SR * 0.5))
    add(out, s * np.exp(-t * 10), 0.0)
    add(out, s * np.exp(-t * 10), 0.26, 0.8)
    return out


def sonicboom():
    return np.concatenate([crack() * 1.2, np.zeros(int(SR * 0.9))]) + boom(1.5)


def wave_(d=2.0):
    t = t_(d)
    return lowpass(noise(d), 0.04) * 4 * np.sin(np.pi * t / d) ** 2


def thud():
    t = t_(0.4)
    return osc(80 * np.exp(-t * 8) + 40, 0.4) * np.exp(-t * 10) * 1.3


def swell(d=1.5):
    t = t_(d)
    return lowpass(noise(d), 0.08) * (t / d) ** 2 * 3


def chime():
    out = np.zeros(int(SR * 1.5))
    for i, n in enumerate([84, 88, 91, 96]):
        add(out, bell(note(n), 1.2), i * 0.07, 0.6)
    return out


SFX = {k: v for k, v in globals().items() if callable(v) and k in {
    'whoosh', 'impact', 'sparkle', 'zap', 'rise', 'coin', 'rumble', 'crack', 'tick', 'poof', 'ding', 'glitch',
    'freeze', 'boom', 'pop', 'heartbeat', 'glass', 'screech', 'scratch', 'static', 'wind', 'schoolbell',
    'whispers', 'bark', 'sonicboom', 'wave_', 'thud', 'swell', 'chime'}}


# ---------------- configuracion por video ----------------
def cfg_mentiras(m):
    m.happy(0.0, 21.7)
    m.tense(21.7, 36.0)
    m.calm(36.0, 41.5)
    m.creepy(41.5, 45.9)
    m.outro(47.0, 52.5)
    m.tapestop(45.9)
    m.silence(46.6, 47.0)
    return 52.5, [
        ('whoosh', 0.0, 0.5), ('impact', 0.2, 0.7), ('sparkle', 5.1, 0.5), ('zap', 6.7, 0.4),
        ('whoosh', 7.5, 0.5), ('pop', 8.0, 0.5), ('zap', 11.2, 0.6), ('sparkle', 11.3, 0.7),
        ('whoosh', 13.1, 0.5), ('pop', 14.0, 0.5), ('rise', 15.9, 0.6),
        ('whoosh', 17.6, 0.5), ('coin', 18.9, 0.7), ('coin', 20.6, 0.5), ('coin', 21.0, 0.5),
        ('whoosh', 21.6, 0.6), ('rumble', 23.8, 0.6), ('impact', 24.8, 0.8),
        ('crack', 26.5, 0.8), ('rumble', 27.5, 0.55),
        ('tick', 31.2, 0.7), ('tick', 32.7, 0.7), ('tick', 34.2, 0.7),
        ('whoosh', 33.7, 0.4), ('poof', 35.9, 0.9),
        ('whoosh', 37.0, 0.4), ('pop', 37.6, 0.4), ('ding', 38.6, 0.6),
        ('boom', 41.6, 0.8), ('glitch', 43.1, 0.5), ('glitch', 44.2, 0.5), ('freeze', 45.9, 0.8),
        ('whoosh', 46.9, 0.5), ('pop', 47.2, 0.6), ('ding', 49.6, 0.4),
    ]


def cfg_reflejo(m):
    m.musicbox(0.0, 12.9)
    m.creepy(12.9, 17.0, root=48)
    m.tense(17.0, 27.0, roots=(44, 44, 45, 43))
    m.epic(27.0, 37.3, roots=(44, 40, 47, 42))
    m.creepy(37.3, 43.2, root=46)
    m.silence(43.2, 43.6)
    m.musicbox(43.6, 50.2, seq=(64, 67, 71, 69, 67, 66, 67, 64), step=m.beat * 1.5)
    m.outro(50.4, 56.5, prog=(52, 48, 55, 50))
    return 56.5, [
        ('whoosh', 0.0, 0.5), ('impact', 0.2, 0.7), ('chime', 1.3, 0.4),
        ('heartbeat', 5.3, 0.9), ('glitch', 5.4, 0.5), ('heartbeat', 6.1, 0.8),
        ('whoosh', 6.8, 0.4), ('heartbeat', 8.7, 0.9), ('heartbeat', 9.5, 0.7),
        ('rise', 10.2, 0.3), ('scratch', 11.6, 0.5), ('heartbeat', 11.8, 0.9),
        ('swell', 13.0, 0.5), ('whispers', 13.5, 0.7), ('impact', 15.8, 0.6),
        ('whoosh', 17.0, 0.5), ('static', 18.6, 0.6), ('pop', 20.4, 0.5), ('static', 20.5, 0.4),
        ('pop', 21.7, 0.5), ('static', 21.8, 0.4),
        ('static', 23.0, 0.3), ('static', 23.6, 0.3), ('static', 24.2, 0.3), ('static', 24.8, 0.3), ('boom', 25.7, 0.8),
        ('whoosh', 27.0, 0.4), ('crack', 27.8, 0.7), ('glass', 28.8, 0.8), ('impact', 30.0, 0.6),
        ('glass', 30.4, 0.6), ('thud', 31.5, 1.0), ('rumble', 33.0, 0.5), ('whoosh', 35.2, 0.6),
        ('glass', 35.4, 0.9), ('impact', 36.3, 0.9),
        ('scratch', 37.4, 0.4), ('glitch', 39.2, 0.5), ('pop', 40.4, 0.5), ('tick', 41.2, 0.6), ('tick', 41.5, 0.6), ('pop', 41.9, 0.5),
        ('boom', 43.4, 0.9), ('heartbeat', 45.1, 1.0), ('thud', 45.6, 0.8), ('thud', 46.1, 0.8),
        ('swell', 46.9, 0.4), ('impact', 48.3, 0.6), ('glass', 49.6, 0.4),
        ('whoosh', 50.2, 0.5), ('pop', 50.5, 0.6), ('thud', 52.0, 0.7), ('ding', 52.8, 0.4),
    ]


def cfg_mentes(m):
    m.happy(0.0, 14.2, prog=(60, 57, 53, 55))
    m.silence(14.2, 14.5)
    m.tense(14.5, 22.8, roots=(45, 46, 45, 44))
    m.creepy(22.8, 33.3, root=47)
    m.epic(33.3, 41.8, roots=(45, 41, 46, 43))
    m.creepy(41.8, 45.6, root=45, ticks=False)
    m.silence(45.6, 46.8)
    m.calm(46.8, 52.0, notes=(57, 60, 64))
    m.outro(52.0, 58.5, prog=(60, 57, 53, 55))
    return 58.5, [
        ('whoosh', 0.0, 0.5), ('impact', 0.2, 0.7), ('tick', 0.4, 0.3), ('tick', 0.6, 0.3), ('tick', 0.8, 0.3), ('ding', 1.2, 0.6),
        ('rise', 2.6, 0.5), ('zap', 3.8, 0.5), ('whispers', 3.9, 0.5),
        ('whoosh', 5.5, 0.4), ('pop', 6.2, 0.6), ('bark', 8.0, 0.8),
        ('whoosh', 9.1, 0.4), ('pop', 9.8, 0.6), ('schoolbell', 11.8, 0.4),
        ('sparkle', 12.8, 0.6), ('scratch', 14.2, 0.8),
        ('whispers', 15.5, 0.6), ('pop', 16.0, 0.5), ('whispers', 17.6, 0.8), ('impact', 17.7, 0.6),
        ('whoosh', 18.4, 0.4), ('whoosh', 19.3, 0.4), ('whoosh', 20.0, 0.4), ('whispers', 18.6, 0.9),
        ('static', 21.2, 0.7), ('whispers', 21.2, 1.0),
        ('boom', 23.4, 0.9), ('impact', 25.6, 0.8),
        ('whoosh', 27.6, 0.5), ('heartbeat', 28.6, 1.0), ('heartbeat', 29.5, 0.9), ('pop', 31.2, 0.5), ('impact', 32.2, 0.5),
        ('whoosh', 33.5, 0.6), ('zap', 34.7, 0.6), ('pop', 35.2, 0.4), ('zap', 36.5, 0.6),
        ('thud', 38.4, 0.9), ('heartbeat', 39.0, 0.8), ('pop', 40.1, 0.5),
        ('swell', 42.0, 0.4), ('whispers', 43.0, 0.6), ('swell', 44.2, 0.6), ('chime', 45.6, 0.5),
        ('swell', 46.8, 0.3), ('boom', 48.4, 0.8), ('ding', 49.1, 0.6), ('impact', 50.4, 0.7),
        ('whoosh', 52.0, 0.5), ('pop', 52.3, 0.6), ('ding', 55.4, 0.4),
    ]


def cfg_tierra(m):
    m.epic(0.0, 7.2, roots=(45, 41, 48, 43))
    m.tapestop(7.2, 0.4)
    m.silence(7.2, 8.1)
    m.tense(8.1, 23.1, roots=(45, 45, 46, 44))
    m.calm(23.1, 31.8, notes=(57, 64, 69))
    m.creepy(31.8, 37.9, root=45, ticks=False)
    m.epic(37.9, 44.8, roots=(45, 41, 43, 40))
    m.silence(44.8, 45.9)
    m.epic(45.9, 52.4, roots=(45, 48, 50, 52))
    m.calm(52.4, 57.2, notes=(60, 64, 67))
    m.outro(57.2, 62.8)
    return 62.8, [
        ('whoosh', 0.0, 0.6), ('impact', 0.3, 0.7), ('wind', 0.0, 0.25),
        ('whoosh', 5.0, 0.4), ('tick', 5.4, 0.5), ('tick', 6.0, 0.5), ('screech', 6.8, 0.8), ('impact', 7.2, 0.9),
        ('wind', 8.2, 0.7), ('wind', 11.0, 0.7), ('whoosh', 11.4, 0.6), ('whoosh', 12.6, 0.6), ('impact', 12.8, 0.4),
        ('whoosh', 13.2, 0.6), ('thud', 13.5, 0.6), ('wave_', 13.9, 0.8), ('whoosh', 15.4, 0.7),
        ('sonicboom', 17.1, 0.9), ('wind', 18.2, 0.8), ('wind', 21.0, 0.8), ('impact', 18.5, 0.5),
        ('rumble', 21.3, 0.6), ('thud', 21.6, 0.5), ('thud', 22.1, 0.5),
        ('swell', 23.2, 0.3), ('ding', 25.0, 0.4), ('tick', 26.6, 0.4), ('tick', 26.9, 0.4), ('tick', 27.2, 0.4), ('tick', 27.5, 0.4), ('impact', 27.6, 0.5),
        ('whoosh', 28.6, 0.4), ('chime', 28.8, 0.4), ('swell', 30.2, 0.4),
        ('wave_', 32.0, 0.7), ('wave_', 34.0, 0.6), ('rumble', 35.5, 0.6), ('impact', 36.3, 0.7),
        ('whoosh', 38.0, 0.4), ('impact', 40.1, 0.8), ('thud', 41.4, 0.6), ('rumble', 43.6, 0.6), ('impact', 43.8, 0.5),
        ('tick', 45.0, 0.6), ('rumble', 46.0, 0.7), ('impact', 46.3, 0.5), ('rumble', 47.7, 0.8), ('boom', 48.2, 0.8),
        ('whoosh', 48.9, 0.5), ('rise', 49.3, 0.6), ('impact', 51.1, 0.7),
        ('swell', 52.5, 0.4), ('chime', 53.0, 0.5), ('sparkle', 55.6, 0.5),
        ('whoosh', 57.2, 0.5), ('pop', 57.5, 0.6), ('ding', 59.7, 0.4),
    ]



def cfg_largo1(m):
    import unicodedata, re
    words = json.load(open('src/videos/largo1/words.json'))
    chs = json.load(open('src/videos/largo1/chapters.json'))
    S = [c['start'] for c in chs]
    E = [c['start'] + c['dur'] for c in chs]
    def norm(x):
        x = unicodedata.normalize('NFD', x.lower())
        return re.sub(r'[^a-z0-9ñ]', '', ''.join(ch for ch in x if unicodedata.category(ch) != 'Mn'))
    def chap(ms):
        c = 0
        for i, st in enumerate(S):
            if ms / 1000 >= st - 0.05: c = i
        return c
    def W(c, w, n=1):
        k = 0
        for x in words:
            if chap(x['start_ms']) == c and norm(x['text']) == norm(w):
                k += 1
                if k == n: return x['start_ms'] / 1000
        raise KeyError((c, w, n))
    # musica por capitulos
    m.creepy(0, E[0], root=45)
    m.musicbox(S[1], W(1, 'golpe') + 0.3)
    m.creepy(W(1, 'golpe') + 0.3, W(1, 'volvio'), root=50, ticks=False)
    m.calm(W(1, 'volvio'), E[1], notes=(57, 60, 64))
    m.happy(S[2], W(2, 'porque'), prog=(60, 57, 53, 55))
    m.creepy(W(2, 'porque'), E[2], root=47, ticks=False)
    m.tense(S[3], W(3, 'la', 5))
    m.happy(W(3, 'la', 5), W(3, 'pero'), prog=(60, 55, 57, 53))
    m.creepy(W(3, 'pero'), E[3], root=45, ticks=False)
    m.creepy(S[4], E[4], root=44)
    m.happy(S[5], W(5, 'pero'), prog=(60, 57, 53, 55))
    m.creepy(W(5, 'pero'), E[5], root=46, ticks=False)
    m.calm(S[6], W(6, 'pero'), notes=(52, 55, 59))
    m.tense(W(6, 'pero'), E[6], roots=(44, 44, 45, 43))
    m.creepy(S[7], E[7], root=45)
    m.musicbox(S[8], E[8], seq=(64, 67, 71, 69, 67, 66, 67, 64), step=m.beat * 1.5)
    m.tense(S[9], E[9], roots=(45, 46, 45, 44))
    m.creepy(S[10], E[10], root=45)
    m.epic(S[11], W(11, '10'), roots=(45, 41, 48, 43))
    m.silence(W(11, 'blanco'), S[12])
    m.calm(S[12], W(12, 'eso'), notes=(60, 64, 67))
    m.creepy(W(12, 'eso'), W(13, 'dime'), root=47, ticks=False)
    m.outro(W(13, 'dime'), E[13] + 4)
    ev = []
    for i in range(1, 14):
        if i in (11, 13): continue
        ev += [('whoosh', S[i] - 2.35, 0.5), ('tick', S[i] - 1.9, 0.5), ('tick', S[i] - 1.4, 0.5), ('tick', S[i] - 0.9, 0.5), ('impact', S[i] - 2.1, 0.5)]
    fr = lambda t: [('freeze', t, 0.6), ('swell', t - 0.5, 0.4)]
    ev += [('impact', 0.0, 0.7), ('freeze', 0.1, 0.5), ('heartbeat', W(0, 'tengo'), 0.8), ('heartbeat', W(0, 'tengo') + 0.9, 0.7),
           ('boom', W(0, 'culpa'), 0.7), ('whoosh', W(0, 'hace'), 0.5), ('pop', W(0, 'hace') + 0.9, 0.4), ('pop', W(0, 'hace') + 1.8, 0.4),
           ('pop', W(0, 'hace') + 2.7, 0.4), ('rise', W(0, 'cada'), 0.5), ('boom', W(0, 'matando'), 0.8), ('chime', W(0, 'esta', 2), 0.5)]
    ev += fr(W(1, 'golpe') + 0.3) + [('glass', W(1, 'estrello'), 0.8), ('zap', W(1, 'parado', 2), 0.5), ('tick', W(1, 'cuenta'), 0.6), ('tick', W(1, 'cuenta') + 0.5, 0.6)]
    ev += fr(W(2, 'ate')) + [('thud', W(2, 'cayo'), 0.9), ('ding', W(2, 'saque'), 0.6), ('freeze', W(2, 'pare'), 0.4), ('sparkle', W(2, 'flipaba'), 0.5),
           ('freeze', W(2, 'ocho') + 1.5, 0.3), ('scratch', W(2, 'o'), 0.5), ('heartbeat', W(2, 'pelo'), 0.8)]
    ev += [('screech', W(3, 'camion'), 0.5)] + fr(W(3, 'pare') + 0.3) + [('whoosh', W(3, 'cogi'), 0.4), ('whoosh', W(3, 'aparte'), 0.4),
           ('impact', W(3, 'tiempo', 2), 0.7), ('whoosh', W(3, 'tiempo', 2) + 0.2, 0.9), ('coin', W(3, 'millon'), 0.6), ('sparkle', W(3, 'superheroe'), 0.5),
           ('heartbeat', W(3, 'pecho'), 0.9), ('heartbeat', W(3, 'pecho') + 0.9, 0.8)]
    ev += [('boom', W(4, 'alguien'), 0.6), ('tick', W(4, 'cada'), 0.5), ('boom', W(4, 'cada'), 0.6), ('impact', W(4, 'horas'), 0.5), ('heartbeat', W(4, 'tentacion'), 0.8)]
    ev += [('zap', W(5, 'apareci'), 0.6), ('sparkle', W(5, 'publico'), 0.6), ('coin', W(5, '30'), 0.6), ('coin', W(5, '30') + 0.4, 0.5),
           ('freeze', W(5, 'salve'), 0.4), ('freeze', W(5, 'apague'), 0.4), ('sparkle', W(5, 'imparable'), 0.5), ('boom', W(5, 'tenia'), 0.6)]
    ev += [('heartbeat', W(6, 'corazon'), 0.9), ('heartbeat', W(6, 'corazon') + 0.9, 0.8), ('glass', W(6, 'caia'), 0.5), ('screech', W(6, 'freno'), 0.6),
           ('impact', W(6, 'freno') + 0.3, 0.6)] + fr(W(6, 'mundo')) + [('boom', W(6, '50', 4), 0.7)]
    ev += [('thud', W(7, 'portazo'), 1.0), ('freeze', W(7, 'portazo'), 0.3), ('screech', W(7, 'claxon'), 0.4), ('rumble', W(7, 'trueno'), 0.8),
           ('thud', W(7, 'pasos'), 0.6), ('thud', W(7, 'pasos') + 0.5, 0.6), ('thud', W(7, 'pasos') + 1.0, 0.6), ('chime', W(7, 'gire'), 0.5), ('heartbeat', W(7, 'recorde'), 0.7), ('glass', W(7, 'siguiente') + 1.0, 0.4)]
    ev += [('ding', W(8, 'poder'), 0.4), ('ding', W(8, 'dura'), 0.4), ('ding', W(8, '100', 2), 0.4), ('boom', W(8, 'siempre'), 0.7), ('sparkle', W(8, 'entonces') + 1.0, 0.7)]
    ev += [('freeze', W(9, 'acabe'), 0.4), ('chime', W(9, 'guarda'), 0.5), ('freeze', W(9, '85'), 0.5), ('sparkle', W(9, 'hucha'), 0.6), ('boom', W(9, '60'), 0.7)]
    ev += [('freeze', S[10], 0.6), ('heartbeat', W(10, '3'), 0.9), ('heartbeat', W(10, '3') + 0.9, 0.9), ('chime', W(10, 'luz'), 0.6), ('heartbeat', W(10, 'latia'), 0.7)]
    ev += [('tick', S[11], 0.6), ('tick', W(11, '1'), 0.6), ('rise', W(11, 'cogi'), 0.5), ('glass', W(11, 'estampe') + 0.4, 1.0), ('impact', W(11, 'estampe') + 0.4, 0.9),
           ('boom', W(11, 'cristal'), 0.9), ('swell', W(11, 'cristal'), 0.7), ('tick', W(11, '30'), 0.6), ('tick', W(11, '10'), 0.6), ('rise', W(11, 'envolvio'), 0.7)]
    ev += [('chime', S[12], 0.6), ('sparkle', W(12, 'nino'), 0.6), ('ding', W(12, 'recuperado'), 0.6), ('scratch', W(12, 'eso'), 0.5)]
    ev += [('freeze', W(13, 'y'), 0.6), ('chime', W(13, 'reflejo'), 0.6), ('boom', W(13, 'podrias'), 0.7), ('pop', W(13, 'dime'), 0.5), ('ding', W(13, 'quieres'), 0.5)]
    return round(E[13] + 4, 2), ev



def cfg_duplicar(m):
    m.tense(0.0, 7.0, roots=(45, 45, 46, 44))
    m.happy(7.0, 18.7, prog=(60, 57, 53, 55))
    m.silence(18.7, 19.0)
    m.creepy(19.0, 23.0, root=47)
    m.epic(23.0, 32.6, roots=(45, 41, 48, 43))
    m.tense(32.6, 40.0, roots=(44, 44, 45, 43))
    m.creepy(40.0, 43.2, root=46, ticks=False)
    m.outro(43.2, 48.6)
    ev = [('impact', 0.0, 0.8), ('whoosh', 0.0, 0.5), ('pop', 0.6, 0.5), ('zap', 1.3, 0.4)]
    ev += [('pop', 1.3 + k * 0.19, 0.25) for k in range(8)]
    ev += [('whoosh', 2.8, 0.5), ('sparkle', 5.2, 0.5), ('rise', 7.1, 0.5),
           ('coin', 11.0, 0.7), ('pop', 13.6, 0.5), ('pop', 13.9, 0.4), ('pop', 14.2, 0.4), ('zap', 16.5, 0.5),
           ('sparkle', 17.5, 0.6), ('scratch', 18.8, 0.5), ('swell', 19.6, 0.4), ('boom', 21.6, 0.8), ('glitch', 21.7, 0.4),
           ('zap', 23.4, 0.5), ('impact', 25.0, 0.5), ('impact', 26.0, 0.6), ('impact', 27.0, 0.7),
           ('whoosh', 28.4, 0.6), ('whispers', 28.6, 0.6), ('boom', 30.5, 0.8), ('whispers', 30.6, 0.8),
           ('impact', 34.5, 0.6), ('pop', 36.6, 0.5), ('whispers', 37.9, 0.9), ('swell', 37.9, 0.5),
           ('heartbeat', 40.5, 0.9), ('heartbeat', 41.3, 0.9), ('whoosh', 43.2, 0.5), ('pop', 43.4, 0.6), ('ding', 44.8, 0.4)]
    return 48.6, ev



def cfg_sol(m):
    m.creepy(0.0, 7.6, root=45)
    m.happy(7.6, 14.5, prog=(60, 57, 53, 55))
    m.silence(14.5, 15.2)
    m.creepy(15.2, 28.0, root=44, ticks=False)
    m.tense(28.0, 34.6, roots=(44, 44, 45, 43))
    m.creepy(34.6, 41.0, root=43)
    m.outro(41.0, 46.5)
    return 46.5, [('boom', 0.0, 0.8), ('freeze', 0.1, 0.5), ('whoosh', 0.7, 0.4), ('rise', 1.4, 0.5), ('tick', 3.6, 0.5), ('tick', 4.4, 0.5),
        ('chime', 5.8, 0.4), ('whoosh', 7.7, 0.4), ('wave_', 8.0, 0.5), ('tick', 11.4, 0.5), ('tick', 12.4, 0.5), ('tick', 13.4, 0.5),
        ('boom', 14.6, 1.0), ('impact', 14.6, 0.7), ('swell', 16.3, 0.4), ('sparkle', 18.9, 0.4), ('wind', 21.0, 0.6), ('freeze', 22.8, 0.6),
        ('freeze', 26.6, 0.6), ('rumble', 28.1, 0.6), ('whoosh', 32.0, 0.4), ('heartbeat', 34.7, 0.9), ('heartbeat', 35.5, 0.9),
        ('boom', 36.8, 0.8), ('heartbeat', 38.1, 1.0), ('impact', 40.0, 0.9), ('glitch', 40.0, 0.4), ('whoosh', 41.0, 0.5), ('pop', 41.2, 0.6), ('ding', 42.7, 0.4)]


def cfg_parpadeo(m):
    m.tense(0.0, 3.0, roots=(45, 45, 46, 44))
    m.musicbox(3.0, 15.4)
    m.tense(15.4, 22.8, roots=(44, 45, 46, 47))
    m.creepy(22.8, 32.7, root=44)
    m.silence(32.7, 33.2)
    m.creepy(33.2, 41.4, root=42, ticks=False)
    m.epic(41.4, 44.0)
    m.outro(44.0, 50.6)
    return 50.6, [('boom', 0.0, 0.9), ('impact', 0.0, 0.7), ('whoosh', 0.45, 0.4), ('glitch', 0.6, 0.4), ('whoosh', 1.05, 0.4), ('glitch', 1.2, 0.4),
        ('whoosh', 1.65, 0.4), ('glitch', 1.8, 0.4), ('whoosh', 2.25, 0.4), ('zap', 2.4, 0.4), ('tick', 3.1, 0.4), ('rise', 4.4, 0.4), ('impact', 5.0, 0.7),
        ('whoosh', 6.4, 0.3), ('glitch', 8.0, 0.5), ('swell', 8.1, 0.5), ('ding', 10.1, 0.4), ('glitch', 11.2, 0.5), ('swell', 11.3, 0.5), ('pop', 13.2, 0.4),
        ('heartbeat', 15.6, 0.8), ('tick', 17.3, 0.6), ('heartbeat', 18.0, 0.8), ('tick', 18.8, 0.6), ('heartbeat', 19.4, 0.9), ('screech', 20.5, 0.3),
        ('tick', 21.6, 0.7), ('glitch', 23.0, 0.6), ('glitch', 23.35, 0.6), ('glitch', 23.7, 0.6), ('impact', 25.1, 0.8), ('bark', 26.7, 0.5),
        ('impact', 31.0, 0.7), ('rumble', 33.0, 0.6), ('rise', 33.2, 0.5), ('wind', 36.3, 0.6), ('boom', 36.3, 0.8), ('whoosh', 38.4, 0.4),
        ('impact', 41.5, 1.0), ('boom', 41.5, 0.9), ('whoosh', 44.0, 0.5), ('pop', 44.2, 0.6), ('ding', 45.6, 0.4)]


def cfg_agujero(m):
    m.epic(0.0, 6.5)
    m.calm(6.5, 12.2)
    m.silence(12.2, 12.6)
    m.tense(12.6, 22.7, roots=(45, 46, 47, 48))
    m.calm(22.7, 28.8)
    m.tense(28.8, 37.6, roots=(43, 44, 45, 46))
    m.silence(37.6, 38.3)
    m.creepy(38.3, 45.5, root=44)
    m.outro(45.5, 50.0)
    return 50.0, [('boom', 0.0, 0.9), ('impact', 0.0, 0.7), ('wind', 0.0, 0.6), ('whoosh', 1.0, 0.5), ('whoosh', 1.6, 0.4), ('impact', 2.2, 0.5),
        ('whoosh', 2.8, 0.4), ('whoosh', 3.4, 0.5), ('tick', 3.4, 0.6), ('whoosh', 4.0, 0.4), ('impact', 4.6, 0.5), ('whoosh', 5.2, 0.4), ('whoosh', 5.8, 0.4),
        ('scratch', 7.5, 0.4), ('pop', 9.0, 0.4), ('swell', 11.1, 0.4), ('screech', 12.3, 0.4), ('whoosh', 12.4, 0.6), ('wind', 13.3, 0.5),
        ('rise', 16.9, 0.5), ('sonicboom', 18.8, 0.8), ('rumble', 19.8, 0.7), ('impact', 21.7, 0.6), ('boom', 22.8, 0.8), ('sparkle', 23.3, 0.5),
        ('impact', 24.6, 0.7), ('chime', 26.6, 0.4), ('sparkle', 27.7, 0.4), ('rise', 28.9, 0.4), ('swell', 32.1, 0.5), ('chime', 33.6, 0.5),
        ('rise', 35.1, 0.5), ('heartbeat', 36.6, 0.9), ('glass', 38.4, 0.4), ('impact', 38.4, 0.7), ('whoosh', 39.7, 0.6), ('screech', 40.0, 0.3),
        ('wind', 41.0, 0.5), ('impact', 42.2, 0.6), ('pop', 44.4, 0.5), ('whoosh', 45.6, 0.5), ('pop', 45.8, 0.6), ('ding', 47.4, 0.4)]


def cfg_gta6(m):
    m.epic(0.0, 5.4)
    m.tense(5.4, 16.4, roots=(45, 45, 43, 44))
    m.happy(16.4, 26.4, prog=(60, 57, 53, 55))
    m.epic(26.4, 39.6)
    m.calm(39.6, 47.9)
    m.epic(47.9, 52.4)
    m.outro(52.4, 57.5)
    return 57.5, [('boom', 0.0, 0.9), ('screech', 0.0, 0.5), ('whoosh', 0.6, 0.4), ('impact', 1.2, 0.5), ('whoosh', 1.8, 0.4), ('boom', 1.5, 0.8),
        ('whoosh', 2.4, 0.4), ('impact', 3.0, 0.5), ('whoosh', 3.7, 0.4), ('whoosh', 4.4, 0.4), ('pop', 5.5, 0.5), ('impact', 9.0, 0.6),
        ('crack', 11.0, 0.6), ('crack', 13.2, 0.6), ('ding', 15.2, 0.5), ('sparkle', 15.3, 0.5), ('whoosh', 16.5, 0.4), ('glitch', 17.9, 0.5),
        ('rise', 19.0, 0.5), ('coin', 20.0, 0.3), ('coin', 21.0, 0.3), ('coin', 22.0, 0.3), ('impact', 23.0, 0.8), ('whoosh', 26.5, 0.4),
        ('pop', 27.4, 0.5), ('zap', 30.6, 0.5), ('sparkle', 30.8, 0.5), ('swell', 32.1, 0.4), ('impact', 35.3, 0.6), ('impact', 36.7, 0.6),
        ('coin', 38.6, 0.4), ('whoosh', 39.7, 0.4), ('pop', 40.3, 0.5), ('pop', 41.5, 0.5), ('tick', 43.2, 0.5), ('glass', 45.4, 0.5),
        ('scratch', 45.5, 0.4), ('whoosh', 48.0, 0.4), ('coin', 49.5, 0.4), ('coin', 50.2, 0.4), ('boom', 51.0, 0.7), ('whoosh', 52.5, 0.5),
        ('pop', 52.7, 0.6), ('ding', 53.9, 0.4)]


def cfg_futuro(m):
    import json as _j
    st = [c['start'] for c in _j.load(open('assets/futuro/starts.json'))]
    ws = _j.load(open('src/videos/futuro/words.json'))
    def at(c, word, n=1):
        import unicodedata, re
        nm = lambda x: re.sub(r'[^a-z0-9ñ]', '', ''.join(ch for ch in unicodedata.normalize('NFD', x.lower()) if unicodedata.category(ch) != 'Mn'))
        end = st[c + 1] - 0.3 if c + 1 < len(st) else 1e9
        k = 0
        for w in ws:
            s0 = w['start_ms'] / 1000
            if st[c] - 0.3 <= s0 < end and nm(w['text']) == nm(word):
                k += 1
                if k == n:
                    return s0
        raise KeyError(word)
    dur = round(ws[-1]['end_ms'] / 1000 + 3, 2)
    E = st + [dur]
    m.tense(0, E[1], roots=(44, 44, 45, 43))
    m.calm(E[1], E[2])
    m.happy(E[2], E[3], prog=(60, 57, 53, 55))
    m.happy(E[3], at(3, 'esa'), prog=(62, 59, 55, 57))
    m.creepy(at(3, 'esa'), E[4], root=45)
    m.tense(E[4], at(4, 'gente'), roots=(45, 46, 47, 48))
    m.epic(at(4, 'gente'), E[5])
    m.creepy(E[5], E[6], root=44)
    m.tense(E[6], E[7], roots=(43, 44, 45, 46))
    m.creepy(E[7], E[8], root=42, ticks=False)
    m.tense(E[8], E[9], roots=(42, 42, 43, 41))
    m.calm(E[9], at(9, '859'))
    m.tense(at(9, '859'), E[10], roots=(44, 45, 46, 47))
    m.epic(E[10], at(10, 'vera', 2))
    m.creepy(at(10, 'vera', 2), E[11], root=44)
    m.calm(E[11], at(11, 'comentarios'))
    m.outro(at(11, 'comentarios'), dur)
    ev = [('boom', 0.0, 0.9), ('rise', 0.0, 0.5), ('glitch', 0.1, 0.5), ('tick', at(0, 'nueve'), 0.8), ('tick', at(0, 'ocho'), 0.8), ('tick', at(0, 'siete'), 0.8),
          ('impact', at(0, 'nueve'), 0.6), ('impact', at(0, 'ocho'), 0.6), ('impact', at(0, 'siete'), 0.7), ('whoosh', at(0, 'hace'), 0.6), ('swell', at(0, 'historia') - 0.4, 0.6),
          ('glitch', at(1, 'vi'), 0.5), ('glass', at(1, 'vi') + 1.0, 0.6), ('whoosh', at(1, 'pegue'), 0.4), ('glass', at(1, 'resbalo') + 0.4, 0.8), ('freeze', at(1, 'helado'), 0.5),
          ('glitch', at(1, 'luego'), 0.5), ('sparkle', at(1, 'entendi'), 0.5), ('tick', at(1, 'exactamente', 2), 0.6),
          ('pop', at(2, 'gane'), 0.4), ('whoosh', at(2, 'patio'), 0.4), ('impact', at(2, 'patio') + 1.4, 0.6), ('ding', at(2, 'ganamos'), 0.5), ('zap', at(2, 'videojuegos'), 0.4), ('boom', at(2, 'ahi'), 0.6),
          ('tick', at(3, 'siete', 3) - 0.4, 0.5), ('ding', at(3, 'siete', 3), 0.6), ('ding', at(3, '12', 2), 0.6), ('coin', at(3, 'ganamos'), 0.5), ('scratch', at(3, 'hombre'), 0.4), ('impact', at(3, 'pinchazo'), 0.8), ('heartbeat', at(3, 'pinchazo') + 0.4, 0.8),
          ('glitch', at(4, 'nina'), 0.5), ('screech', at(4, 'coche'), 0.4), ('wind', at(4, 'pedalee'), 0.6), ('whoosh', at(4, 'coche', 2), 0.7), ('pop', at(4, 'pelota', 2), 0.6), ('swell', at(4, 'gente'), 0.5), ('coin', at(4, 'millones'), 0.4), ('chime', at(4, 'siempre', 2), 0.5),
          ('heartbeat', at(5, 'pero'), 0.8), ('impact', at(5, 'sangraba'), 0.6), ('glitch', at(5, 'apagarlo'), 0.6), ('tick', at(5, '12'), 0.6), ('tick', at(5, '15'), 0.6), ('rise', at(5, 'poder'), 0.5), ('crack', at(5, 'rompiendo'), 0.6),
          ('rumble', at(6, 'coche'), 0.5), ('glitch', at(6, 'segundos'), 0.5), ('whoosh', at(6, 'asi'), 0.6), ('whoosh', at(6, 'escondi'), 0.4), ('static', at(6, 'toco'), 0.4), ('boom', at(6, 'ella', 2), 0.7),
          ('chime', at(7, 'hola'), 0.4), ('impact', at(7, 'vera'), 0.7), ('pop', at(7, 'jugamos'), 0.4), ('boom', at(7, 'juntos'), 0.5),
          ('glitch', at(8, 'horrible'), 0.6), ('rumble', at(8, 'central'), 0.6), ('boom', at(8, 'apagaban'), 0.9), ('whispers', at(8, 'oscuridad'), 0.5), ('heartbeat', at(8, 'abri'), 0.9),
          ('sparkle', at(9, 'escribi'), 0.4), ('wind', at(9, '859'), 0.6), ('tick', at(9, 'nueve'), 0.8), ('tick', at(9, 'ocho'), 0.8), ('tick', at(9, 'siete'), 0.8), ('impact', at(9, 'tampoco'), 0.8),
          ('swell', at(10, 'desdoble'), 0.5), ('zap', at(10, 'cable', 2), 0.9), ('boom', at(10, 'cable', 2), 0.8), ('scratch', at(10, 'vera'), 0.4), ('tick', at(10, 'seis'), 0.7), ('tick', at(10, 'cinco'), 0.7), ('tick', at(10, 'cuatro'), 0.7), ('rumble', at(10, 'veo'), 0.6),
          ('chime', at(11, 'ayer'), 0.4), ('glitch', at(11, 'era', 4), 0.6), ('impact', at(11, 'tu'), 0.7), ('pop', at(11, 'comentarios'), 0.6), ('ding', at(11, 'porque'), 0.5)]
    return dur, ev


def cfg_nivel0(m):
    m.tense(0.0, 2.9, roots=(44, 45, 46, 47))
    m.calm(2.9, 13.0)
    m.creepy(13.0, 20.8, root=45, ticks=False)
    m.silence(20.8, 21.6)
    m.tense(21.6, 36.9, roots=(43, 44, 45, 46))
    m.epic(36.9, 43.0)
    m.creepy(43.0, 50.9, root=44)
    m.epic(50.9, 58.6)
    m.outro(58.6, 63.5)
    return 63.5, [('boom', 0.0, 0.9), ('impact', 0.6, 0.8), ('glitch', 1.2, 0.5), ('impact', 1.2, 0.6), ('freeze', 1.8, 0.6), ('whoosh', 2.9, 0.4),
        ('pop', 5.6, 0.4), ('pop', 8.1, 0.4), ('chime', 11.4, 0.5), ('static', 13.9, 0.5), ('heartbeat', 15.0, 0.6), ('heartbeat', 17.0, 0.6),
        ('wind', 18.6, 0.5), ('boom', 20.8, 0.9), ('rumble', 22.2, 0.7), ('impact', 23.0, 0.8), ('whoosh', 25.4, 0.6), ('crack', 26.9, 0.6),
        ('whoosh', 28.0, 0.5), ('impact', 29.3, 0.5), ('whoosh', 29.9, 0.5), ('heartbeat', 31.8, 0.8), ('screech', 33.9, 0.4), ('wind', 36.9, 0.6),
        ('scratch', 39.3, 0.4), ('sonicboom', 40.6, 0.9), ('boom', 40.6, 1.0), ('freeze', 43.0, 0.5), ('glitch', 44.3, 0.5),
        ('tick', 46.2, 0.7), ('tick', 47.4, 0.7), ('tick', 48.8, 0.7), ('impact', 49.8, 0.9), ('swell', 50.9, 0.6), ('zap', 55.8, 0.6),
        ('sparkle', 57.4, 0.5), ('whoosh', 58.6, 0.5), ('pop', 58.8, 0.6), ('ding', 60.2, 0.4)]


def cfg_fuerte(m):
    import json as _j, unicodedata, re
    st = [c['start'] for c in _j.load(open('assets/fuerte/starts.json'))]
    ws = _j.load(open('src/videos/fuerte/words.json'))
    nm = lambda x: re.sub(r'[^a-z0-9ñ]', '', ''.join(ch for ch in unicodedata.normalize('NFD', x.lower()) if unicodedata.category(ch) != 'Mn'))
    def at(c, word, n=1):
        end = st[c + 1] - 0.3 if c + 1 < len(st) else 1e9
        k = 0
        for w in ws:
            s0 = w['start_ms'] / 1000
            if st[c] - 0.3 <= s0 < end and nm(w['text']) == nm(word):
                k += 1
                if k == n:
                    return s0
        raise KeyError(word)
    dur = round(ws[-1]['end_ms'] / 1000 + 3, 2)
    E = st + [dur]
    m.epic(0, at(0, 'hace'))
    m.calm(at(0, 'hace'), E[1])
    m.happy(E[1], at(1, 'pero'), prog=(60, 57, 53, 55))
    m.creepy(at(1, 'pero'), E[2], root=45, ticks=False)
    m.tense(E[2], at(2, 'director'), roots=(44, 45, 46, 47))
    m.creepy(at(2, 'director'), E[3], root=44)
    m.epic(E[3], E[4])
    m.calm(E[4], at(4, 'pero'))
    m.creepy(at(4, 'pero'), E[5], root=45, ticks=False)
    m.tense(E[5], at(5, 'esa'), roots=(42, 43, 44, 42))
    m.calm(at(5, 'esa'), E[6])
    m.happy(E[6], E[7], prog=(62, 59, 55, 57))
    m.calm(E[7], at(7, '3'))
    m.tense(at(7, '3'), E[9], roots=(43, 44, 45, 46))
    m.epic(E[9], at(9, 'desmaye'))
    m.silence(at(9, 'desmaye'), E[10])
    m.epic(E[10], E[11])
    m.calm(E[11], at(11, 'aunque'))
    m.creepy(at(11, 'aunque'), at(11, 'que', 2), root=44)
    m.outro(at(11, 'que', 2), dur)
    ev = [('boom', 0.0, 1.0), ('rumble', 0.0, 0.7), ('crack', 0.3, 0.6), ('impact', at(0, 'debajo'), 0.6), ('crack', at(0, 'si', 2), 0.6), ('whoosh', at(0, 'hace'), 0.5), ('swell', at(0, '100'), 0.6),
          ('impact', at(1, 'golpecito') + 0.5, 0.9), ('glass', at(1, 'golpecito') + 0.6, 0.5), ('crack', at(1, 'pomo'), 0.5), ('crack', at(1, 'luego'), 0.6), ('scratch', at(1, 'cuchara'), 0.4), ('glass', at(1, 'vaso') + 0.6, 0.8),
          ('thud', at(2, 'empujo'), 0.6), ('impact', at(2, 'reboto'), 0.8), ('crack', at(2, 'apreté') if False else at(2, 'oi'), 0.7), ('heartbeat', at(2, 'pasillo', 2), 0.8), ('boom', at(2, 'monstruo'), 0.7),
          ('rise', at(3, 'coche'), 0.5), ('whoosh', at(3, 'salte'), 0.6), ('impact', at(3, 'salte') + 1.4, 0.6), ('sonicboom', at(3, 'corri'), 0.7), ('pop', at(3, 'compre'), 0.5),
          ('crack', at(4, 'dia'), 0.5), ('crack', at(4, 'dia', 2), 0.4), ('chime', at(4, 'dia', 3) + 0.5, 0.6), ('swell', at(4, 'dia', 4), 0.5), ('coin', at(4, 'millon'), 0.4), ('static', at(4, 'titulo'), 0.4),
          ('static', at(5, 'empece'), 0.4), ('boom', at(5, 'noche'), 0.5), ('heartbeat', at(5, 'madre', 2), 0.8), ('whoosh', at(5, 'fueron'), 0.4),
          ('swell', at(6, 'asi'), 0.5), ('pop', at(6, 'empujar'), 0.4), ('pop', at(6, 'subir'), 0.4), ('bark', at(6, 'sacar') + 0.5, 0.5), ('ding', at(6, 'nina'), 0.5), ('sparkle', at(6, 'pegue'), 0.5),
          ('chime', at(7, 'duele'), 0.4), ('swell', at(7, 'perdon'), 0.5), ('rumble', at(7, '3'), 0.8), ('boom', at(7, 'temblo'), 0.9),
          ('rumble', at(8, 'terremoto'), 0.9), ('crack', at(8, 'farolas'), 0.6), ('glass', at(8, 'ventanas'), 0.7), ('crack', at(8, 'puente'), 0.9), ('boom', at(8, 'puente') + 1.2, 0.7), ('sonicboom', at(8, 'corri'), 0.8), ('wave_', at(8, 'salte'), 0.6), ('impact', at(8, 'ahi'), 0.8),
          ('heartbeat', at(9, 'sentia'), 0.9), ('crack', at(9, 'hormigon'), 0.6), ('heartbeat', at(9, 'respire'), 0.8), ('ding', at(9, '32'), 0.6), ('wave_', at(9, 'desmaye'), 0.7),
          ('chime', at(10, 'desperte'), 0.5), ('swell', at(10, 'fuera'), 0.6), ('sparkle', at(10, 'nuestro'), 0.7),
          ('crack', at(11, 'esta') + 1.4, 0.6), ('rise', at(11, 'apretar'), 0.6), ('boom', at(11, '1000'), 0.8), ('pop', at(11, 'que', 2), 0.6)]
    return dur, ev


def cfg_luna(m):
    m.epic(0.0, 3.3)
    m.calm(3.3, 13.2)
    m.tense(13.2, 25.5, roots=(43, 44, 45, 46))
    m.creepy(25.5, 32.7, root=42)
    m.calm(32.7, 36.9)
    m.epic(36.9, 42.0)
    m.calm(42.0, 51.3)
    m.outro(51.3, 58.5)
    return 58.5, [('boom', 0.0, 1.0), ('crack', 0.1, 0.7), ('impact', 0.6, 0.7), ('whoosh', 1.2, 0.5), ('wave_', 1.8, 0.7), ('impact', 2.4, 0.5),
        ('swell', 3.4, 0.5), ('wave_', 6.3, 0.6), ('wave_', 10.3, 0.6), ('rumble', 13.4, 0.7), ('wave_', 14.7, 0.9), ('boom', 18.0, 0.8),
        ('rumble', 19.9, 0.9), ('crack', 20.7, 0.6), ('rise', 22.0, 0.5), ('heartbeat', 25.6, 0.8), ('tick', 28.2, 0.6), ('crack', 31.0, 0.9),
        ('boom', 31.6, 1.0), ('sparkle', 34.1, 0.6), ('chime', 36.0, 0.5), ('whoosh', 37.5, 0.6), ('impact', 38.5, 0.8), ('boom', 39.6, 0.8),
        ('glitch', 42.1, 0.5), ('swell', 45.0, 0.5), ('chime', 49.8, 0.5), ('whoosh', 51.4, 0.5), ('pop', 51.6, 0.6), ('ding', 54.0, 0.4)]


def cfg_doble(m):
    m.epic(0.0, 2.7)
    m.calm(2.7, 10.8)
    m.happy(10.8, 20.1, prog=(60, 57, 53, 55))
    m.tense(20.1, 37.3, roots=(43, 44, 45, 46))
    m.epic(37.3, 52.6)
    m.silence(52.6, 53.1)
    m.creepy(53.1, 62.3, root=44)
    m.outro(62.3, 69.5)
    ev = [('boom', 0.0, 1.0), ('rumble', 0.0, 0.6), ('impact', 0.6, 0.7), ('boom', 1.2, 0.6), ('whoosh', 1.8, 0.5), ('pop', 3.0, 0.4), ('rise', 4.4, 0.5)]
    for d in [5.8, 10.9, 16.5, 24.2, 29.6, 37.4, 44.8, 48.9]:
        ev += [('impact', d, 0.7), ('rise', d - 0.4, 0.4)]
    ev += [('crack', 9.5, 0.5), ('scratch', 14.2, 0.4), ('zap', 22.1, 0.5), ('boom', 22.7, 0.5), ('rumble', 26.9, 0.9), ('boom', 27.6, 0.7), ('wind', 33.3, 0.6),
           ('sparkle', 43.3, 0.5), ('swell', 46.5, 0.6), ('chime', 51.3, 0.5), ('freeze', 52.7, 0.6), ('glitch', 55.3, 0.6), ('impact', 57.1, 0.7),
           ('heartbeat', 58.7, 0.8), ('whoosh', 62.4, 0.5), ('pop', 62.6, 0.6), ('ding', 65.2, 0.4)]
    return 69.5, ev


def cfg_nivel0largo(m):
    import json as _j, unicodedata, re
    st = [c['start'] for c in _j.load(open('assets/nivel0largo/starts.json'))]
    ws = _j.load(open('src/videos/nivel0largo/words.json'))
    nm = lambda x: re.sub(r'[^a-z0-9ñ]', '', ''.join(ch for ch in unicodedata.normalize('NFD', x.lower()) if unicodedata.category(ch) != 'Mn'))
    def at(c, word, n=1):
        end = st[c + 1] - 0.3 if c + 1 < len(st) else 1e9
        k = 0
        for w in ws:
            s0 = w['start_ms'] / 1000
            if st[c] - 0.3 <= s0 < end and nm(w['text']) == nm(word):
                k += 1
                if k == n:
                    return s0
        raise KeyError(word)
    dur = round(ws[-1]['end_ms'] / 1000 + 3, 2)
    E = st + [dur]
    m.epic(0, at(0, 'gente'))
    m.calm(at(0, 'gente'), E[1])
    m.happy(E[1], at(1, 'entonces'), prog=(60, 57, 53, 55))
    m.creepy(at(1, 'entonces'), E[2], root=45, ticks=False)
    m.calm(E[2], E[3])
    m.tense(E[3], E[4], roots=(44, 45, 46, 47))
    m.calm(E[4], E[5])
    m.creepy(E[5], E[6], root=44)
    m.tense(E[6], E[7], roots=(42, 43, 44, 45))
    m.calm(E[7], at(7, 'cogi'))
    m.tense(at(7, 'cogi'), E[9], roots=(43, 44, 45, 46))
    m.epic(E[9], E[10])
    m.calm(E[10], E[11])
    m.creepy(E[11], at(11, 'que', 4), root=44)
    m.outro(at(11, 'que', 4), dur)
    ev = [('rumble', 0.0, 0.8), ('whoosh', 0.4, 0.6), ('boom', 0.75, 1.0), ('impact', 1.55, 0.9), ('impact', 2.3, 0.9), ('boom', 3.1, 0.9), ('glass', 0.8, 0.5), ('tick', at(0, '90'), 0.7), ('tick', at(0, '70'), 0.7), ('tick', at(0, '50'), 0.7), ('whoosh', at(0, 'hace'), 0.5), ('rise', at(0, 'empezo'), 0.6),
          ('boom', at(1, 'aparecio'), 0.8), ('sparkle', at(1, 'aparecio') + 0.2, 0.6), ('zap', at(1, 'vecina'), 0.4), ('whoosh', at(1, 'profe'), 0.6), ('static', at(1, 'noticias'), 0.4), ('freeze', at(1, 'cero'), 0.6),
          ('heartbeat', at(2, 'llamaban'), 0.7), ('impact', at(2, 'portero') + 0.6, 0.6), ('chime', at(2, 'fallo'), 0.4),
          ('glitch', at(3, '88'), 0.5), ('glitch', at(3, '88', 2), 0.5), ('crack', at(3, '12'), 0.6), ('boom', at(3, 'miedo'), 0.7),
          ('zap', at(4, 'taza'), 0.4), ('glitch', at(4, 'acerque'), 0.5), ('glass', at(4, 'cayo'), 0.6), ('sparkle', at(4, 'interruptor'), 0.6),
          ('static', at(5, 'periodista'), 0.4), ('heartbeat', at(5, 'arma'), 0.8),
          ('rumble', at(6, 'vortice'), 0.8), ('boom', at(6, 'tarde'), 0.8), ('whoosh', at(6, 'heroes'), 0.6), ('static', at(6, 'tele'), 0.4), ('ding', at(6, 'telefono'), 0.5),
          ('heartbeat', at(7, 'miedo'), 0.8), ('rumble', at(7, 'humo'), 0.5), ('swell', at(7, 'madre'), 0.5), ('whoosh', at(7, 'cogi'), 0.6),
          ('impact', at(8, '100'), 0.6), ('glitch', at(8, '50'), 0.5), ('zap', at(8, 'rio') + 0.6, 0.6), ('zap', at(8, 'rio') + 0.95, 0.6), ('zap', at(8, 'rio') + 1.3, 0.6), ('whoosh', at(8, 'autobus'), 0.8), ('boom', at(8, '10') + 0.65, 1.0), ('crack', at(8, '10') + 0.7, 0.7), ('heartbeat', at(8, 'cuando'), 0.8),
          ('boom', st[9] + 0.55, 1.0), ('impact', st[9] + 1.35, 0.9), ('boom', st[9] + 2.1, 1.0), ('freeze', at(9, 'nada'), 0.6), ('tick', at(9, '99'), 0.7), ('tick', at(9, '50'), 0.7), ('tick', at(9, '10'), 0.7), ('impact', at(9, 'cero'), 0.9), ('swell', at(9, 'calle'), 0.6),
          ('chime', at(10, 'hospital'), 0.4), ('sparkle', at(10, 'regalo'), 0.6),
          ('glitch', at(11, 'movio'), 0.6), ('tick', at(11, 'uno'), 0.6), ('tick', at(11, '10'), 0.6), ('tick', at(11, '100'), 0.7), ('glitch', at(11, 'esta'), 0.6), ('rise', at(11, 'girado'), 0.7), ('impact', at(11, 'tumbado'), 0.9), ('sparkle', at(11, 'tumbado') + 0.2, 0.7), ('boom', at(11, 'infinito'), 1.0), ('sonicboom', at(11, 'infinito'), 0.8), ('pop', at(11, 'que', 4), 0.6)]
    return dur, ev


def cfg_oceanos(m):
    m.epic(0.0, 2.4)
    m.calm(2.4, 7.3)
    m.tense(7.3, 30.0, roots=(43, 44, 45, 46))
    m.creepy(30.0, 45.1, root=44)
    m.epic(45.1, 53.3)
    m.outro(53.3, 60.0)
    ev = [('boom', 0.0, 1.0), ('rumble', 0.0, 0.7), ('wave_', 0.0, 0.5), ('impact', 0.6, 0.7), ('whoosh', 1.2, 0.5), ('boom', 1.8, 0.6), ('impact', 2.4, 0.6), ('rise', 4.4, 0.5)]
    for d in [7.4, 15.1, 21.5, 32.8, 36.8, 45.3]:
        ev += [('impact', d, 0.7), ('rise', d - 0.4, 0.4)]
    ev += [('wave_', 5.0, 0.6), ('rumble', 7.6, 0.8), ('screech', 9.5, 0.4), ('thud', 12.0, 0.7), ('wind', 17.0, 0.6), ('rumble', 22.9, 0.9), ('boom', 25.2, 0.6),
           ('pop', 30.7, 0.3), ('pop', 31.2, 0.3), ('wind', 34.0, 0.5), ('crack', 41.6, 0.4), ('swell', 43.3, 0.6), ('boom', 48.2, 0.8), ('heartbeat', 49.4, 0.8),
           ('sparkle', 50.7, 0.4), ('whoosh', 53.4, 0.5), ('ding', 55.5, 0.4)]
    return 60.0, ev


def cfg_nombre(m):
    m.epic(0.0, 3.1)
    m.happy(3.1, 17.0, prog=(60, 57, 53, 55))
    m.epic(17.0, 35.3)
    m.silence(35.3, 35.6)
    m.creepy(35.6, 40.7, root=44)
    m.tense(40.7, 49.7, roots=(44, 45, 46, 47))
    m.creepy(49.7, 61.0, root=42)
    ev = [('boom', 0.0, 1.0), ('whispers', 0.0, 0.7), ('coin', 0.6, 0.6), ('impact', 1.2, 0.6), ('whoosh', 1.8, 0.5), ('coin', 2.1, 0.6), ('pop', 3.6, 0.5)]
    ev += [('coin', 7.6, 0.6), ('coin', 11.5, 0.6), ('coin', 15.3, 0.6), ('coin', 15.6, 0.5), ('coin', 15.9, 0.5), ('ding', 18.0, 0.5), ('pop', 19.0, 0.4),
           ('rise', 22.6, 0.5), ('impact', 23.2, 0.7), ('impact', 27.0, 0.5), ('impact', 27.9, 0.5), ('impact', 28.6, 0.6), ('coin', 29.7, 0.6), ('sparkle', 30.0, 0.5),
           ('coin', 32.4, 0.5), ('coin', 33.4, 0.5), ('coin', 34.5, 0.5), ('scratch', 35.4, 0.5), ('heartbeat', 37.8, 0.7), ('whispers', 39.5, 0.6),
           ('boom', 40.8, 0.9), ('whispers', 41.0, 1.0), ('static', 43.0, 0.5), ('whispers', 44.4, 1.0), ('heartbeat', 46.6, 0.8), ('glitch', 48.2, 0.5),
           ('heartbeat', 49.8, 0.7), ('impact', 53.8, 0.6), ('whoosh', 55.7, 0.4), ('ding', 57.0, 0.4)]
    return 61.0, ev


def cfg_presente(m):
    m.epic(0.0, 2.4)
    m.calm(2.4, 11.6)
    m.tense(11.6, 18.0, roots=(43, 44, 45, 46))
    m.creepy(18.0, 25.9, root=44)
    m.tense(25.9, 40.7, roots=(44, 45, 46, 47))
    m.silence(40.7, 41.0)
    m.outro(41.0, 51.0)
    ev = [('boom', 0.0, 1.0), ('rumble', 0.0, 0.6), ('whoosh', 0.6, 0.5), ('glass', 1.2, 0.5), ('glitch', 1.8, 0.6), ('impact', 2.4, 0.6)]
    for d in [3.8, 6.1, 8.8, 18.0, 26.0, 28.8, 36.0]:
        ev += [('impact', d, 0.6), ('rise', d - 0.4, 0.4)]
    ev += [('zap', 4.4, 0.4), ('sparkle', 7.6, 0.4), ('boom', 12.2, 0.8), ('tick', 14.0, 0.4), ('tick', 15.0, 0.4), ('tick', 16.0, 0.4), ('tick', 17.0, 0.4),
           ('freeze', 23.0, 0.5), ('whispers', 24.4, 0.6), ('heartbeat', 30.0, 0.7), ('glitch', 34.7, 0.5), ('static', 37.6, 0.4),
           ('boom', 40.8, 0.8), ('heartbeat', 43.4, 0.7), ('whoosh', 44.5, 0.5), ('ding', 47.5, 0.4)]
    return 51.0, ev


def cfg_tiempo(m):
    m.epic(0.0, 2.4)
    m.calm(2.4, 7.3)
    m.creepy(7.3, 18.1, root=44)
    m.silence(18.1, 25.8)
    m.tense(25.8, 34.7, roots=(43, 44, 45, 46))
    m.epic(34.7, 48.6)
    m.outro(48.6, 54.0)
    ev = [('boom', 0.0, 1.0), ('freeze', 0.0, 0.7), ('heartbeat', 0.6, 0.7), ('impact', 1.2, 0.6), ('glitch', 1.8, 0.5), ('freeze', 2.4, 0.6)]
    for d in [7.4, 10.9, 18.2, 25.9, 34.8]:
        ev += [('impact', d, 0.7), ('rise', d - 0.4, 0.4)]
    ev += [('sparkle', 5.1, 0.4), ('glass', 16.6, 0.5), ('static', 19.2, 0.4), ('heartbeat', 24.1, 0.9), ('thud', 27.3, 0.6), ('thud', 28.4, 0.6),
           ('crack', 33.7, 0.5), ('heartbeat', 36.8, 1.0), ('heartbeat', 39.0, 1.0), ('tick', 41.7, 0.5), ('heartbeat', 43.0, 0.9), ('boom', 45.3, 0.6), ('whoosh', 48.7, 0.5), ('ding', 50.0, 0.4)]
    return 54.0, ev


def cfg_insomnio(m):
    m.epic(0.0, 2.4)
    m.calm(2.4, 4.5)
    m.tense(4.5, 15.7, roots=(43, 44, 45, 46))
    m.creepy(15.7, 27.8, root=44)
    m.epic(27.8, 37.3)
    m.tense(37.3, 45.1, roots=(44, 45, 46, 47))
    m.creepy(45.1, 51.9, root=42)
    m.outro(51.9, 57.0)
    ev = [('boom', 0.0, 1.0), ('whispers', 0.0, 0.7), ('glitch', 0.6, 0.6), ('tick', 1.2, 0.6), ('impact', 1.8, 0.6), ('tick', 2.6, 0.4)]
    for d in [4.6, 15.8, 21.4, 27.9, 30.1]:
        ev += [('impact', d, 0.7), ('rise', d - 0.4, 0.4)]
    ev += [('zap', 7.0, 0.4), ('static', 11.0, 0.5), ('static', 12.7, 0.5), ('static', 14.0, 0.5), ('whispers', 17.5, 0.8), ('whispers', 19.5, 0.8),
           ('glitch', 23.0, 0.5), ('scratch', 26.4, 0.5), ('chime', 29.1, 0.5), ('tick', 38.6, 0.4), ('tick', 39.2, 0.4), ('tick', 39.7, 0.4), ('tick', 40.3, 0.4),
           ('glitch', 41.8, 0.6), ('heartbeat', 45.6, 0.8), ('thud', 50.0, 0.8), ('whoosh', 52.0, 0.5), ('ding', 53.6, 0.4)]
    return 57.0, ev


def cfg_agua(m):
    m.epic(0.0, 2.3)
    m.calm(2.3, 10.8)
    m.tense(10.8, 27.5, roots=(43, 44, 45, 46))
    m.creepy(27.5, 38.0, root=44)
    m.epic(38.0, 53.6)
    m.outro(53.6, 60.0)
    ev = [('boom', 0.0, 1.0), ('heartbeat', 0.6, 0.8), ('glass', 1.2, 0.5), ('whoosh', 1.8, 0.5)]
    for d in [2.3, 10.9, 18.6, 27.6, 40.9]:
        ev += [('impact', d, 0.7), ('rise', d - 0.4, 0.4)]
    ev += [('heartbeat', 22.3, 0.8), ('heartbeat', 23.3, 0.8), ('heartbeat', 24.1, 0.8), ('glitch', 25.6, 0.5), ('whispers', 28.8, 0.8), ('swell', 33.8, 0.5),
           ('impact', 46.7, 0.6), ('ding', 48.6, 0.3), ('whoosh', 53.7, 0.6), ('pop', 54.0, 0.6), ('ding', 55.4, 0.6), ('chime', 55.6, 0.6)]
    return 60.0, ev


def cfg_espacio(m):
    m.epic(0.0, 2.8)
    m.calm(2.8, 8.5)
    m.tense(8.5, 30.3, roots=(43, 44, 45, 46))
    m.silence(30.3, 30.6)
    m.creepy(30.6, 35.5, root=44)
    m.epic(35.5, 56.8)
    m.outro(56.8, 63.0)
    ev = [('boom', 0.0, 1.0), ('wind', 0.0, 0.7), ('static', 0.6, 0.5), ('zap', 1.2, 0.5), ('heartbeat', 1.8, 0.7)]
    for d in [2.9, 8.6, 18.3, 30.4, 42.0]:
        ev += [('impact', d, 0.7), ('rise', d - 0.4, 0.4)]
    ev += [('wind', 10.2, 0.8), ('crack', 14.8, 0.5), ('sparkle', 21.3, 0.4), ('swell', 28.1, 0.5), ('heartbeat', 31.7, 0.8), ('heartbeat', 33.0, 0.6),
           ('chime', 37.5, 0.5), ('tick', 38.8, 0.4), ('tick', 39.8, 0.4), ('static', 46.5, 0.5), ('whispers', 51.2, 0.6), ('sparkle', 53.4, 0.5),
           ('whoosh', 56.9, 0.6), ('pop', 57.2, 0.6), ('ding', 58.6, 0.6), ('chime', 58.8, 0.6)]
    return 63.0, ev


def cfg_limites(m):
    import json as _j
    st = [c['start'] for c in _j.load(open('assets/limites/starts.json'))]
    ws = _j.load(open('src/videos/limites/words.json'))
    dur = round(ws[-1]['end_ms'] / 1000 + 3, 2)
    E = st + [dur]
    m.epic(0, 4.8)
    m.calm(4.8, E[1])
    moods = [('tense', dict(roots=(43, 44, 45, 46))), ('creepy', dict(root=44)), ('calm', {}), ('tense', dict(roots=(44, 45, 46, 47))),
             ('creepy', dict(root=42)), ('tense', dict(roots=(43, 44, 45, 46))), ('epic', {})]
    for c, (fn, kw) in enumerate(moods, start=1):
        getattr(m, fn)(E[c], E[c + 1] - 0.4, **kw)
        m.silence(E[c + 1] - 0.4, E[c + 1])
    m.outro(E[8], dur)
    ev = [('boom', 0.0, 1.0), ('wind', 0.0, 0.6), ('impact', 1.2, 0.6), ('boom', 2.4, 0.5), ('whispers', 3.6, 0.6)]
    for c in range(1, 9):
        ev += [('rise', E[c] - 0.6, 0.5), ('impact', E[c], 0.8), ('whoosh', E[c] + 0.1, 0.5)]
    return dur, ev


def cfg_mar(m):
    m.epic(0.0, 2.5)
    m.calm(2.5, 8.8)
    m.creepy(8.8, 18.6, root=45)
    m.tense(18.6, 32.0, roots=(43, 44, 45, 46))
    m.creepy(32.0, 43.2, root=42)
    m.epic(43.2, 56.5)
    m.outro(56.5, 65.0)
    ev = [('boom', 0.0, 1.0), ('crack', 0.2, 0.7), ('heartbeat', 0.6, 0.8), ('wave_', 1.2, 0.6), ('whoosh', 1.8, 0.5)]
    for d in [2.6, 8.9, 18.7, 27.1, 32.1, 43.3]:
        ev += [('impact', d, 0.7), ('rise', d - 0.4, 0.4)]
    ev += [('glitch', 11.5, 0.4), ('heartbeat', 20.3, 0.7), ('chime', 25.0, 0.4), ('rumble', 28.2, 0.6), ('rumble', 36.1, 0.9), ('thud', 37.3, 0.6),
           ('crack', 50.4, 0.9), ('glass', 52.6, 0.6), ('heartbeat', 54.0, 0.7), ('whoosh', 56.7, 0.6), ('pop', 57.0, 0.6), ('ding', 58.4, 0.6), ('chime', 58.6, 0.6)]
    return 65.0, ev


def cfg_rapido(m):
    m.epic(0.0, 3.7)
    m.happy(3.7, 12.1, prog=(60, 57, 53, 55))
    m.epic(12.1, 33.1)
    m.tense(33.1, 49.0, roots=(43, 44, 45, 46))
    m.epic(49.0, 56.0)
    m.silence(56.0, 56.3)
    m.creepy(56.3, 66.6, root=42)
    m.outro(66.6, 71.0)
    ev = [('boom', 0.0, 1.0), ('sonicboom', 0.0, 0.8), ('glass', 0.6, 0.7), ('whoosh', 1.2, 0.6), ('boom', 1.8, 0.9)]
    for d in [3.8, 7.5, 12.2, 21.8, 33.2, 43.8, 49.0]:
        ev += [('impact', d, 0.7), ('rise', d - 0.4, 0.4), ('whoosh', d + 0.3, 0.5)]
    ev += [('sonicboom', 14.9, 1.0), ('glass', 19.1, 0.9), ('rumble', 26.0, 0.7), ('zap', 31.3, 0.4), ('whoosh', 39.3, 0.7), ('sparkle', 47.1, 0.5),
           ('zap', 53.7, 0.6), ('heartbeat', 56.8, 0.8), ('boom', 59.3, 1.0), ('rumble', 59.4, 1.0), ('heartbeat', 62.4, 0.8), ('ding', 67.0, 0.4)]
    return 71.0, ev


def cfg_marte(m):
    m.epic(0.0, 2.5)
    m.happy(2.5, 10.5, prog=(60, 57, 53, 55))
    m.tense(10.5, 30.0, roots=(43, 44, 45, 46))
    m.creepy(30.0, 41.7, root=44)
    m.epic(41.7, 50.6)
    m.outro(50.6, 59.0)
    ev = [('boom', 0.0, 1.0), ('wind', 0.0, 0.7), ('whoosh', 0.6, 0.5), ('heartbeat', 1.2, 0.8), ('zap', 1.8, 0.5)]
    for d in [2.6, 10.6, 21.9, 27.3, 35.3]:
        ev += [('impact', d, 0.7), ('rise', d - 0.4, 0.4)]
    ev += [('pop', 8.3, 0.5), ('wind', 12.3, 0.6), ('heartbeat', 19.0, 0.8), ('sparkle', 26.0, 0.4), ('thud', 28.8, 0.7), ('freeze', 31.0, 0.6),
           ('chime', 39.6, 0.4), ('rumble', 42.0, 0.8), ('wind', 44.7, 0.8), ('whoosh', 50.8, 0.6), ('pop', 51.1, 0.6), ('ding', 52.5, 0.6), ('chime', 52.7, 0.6)]
    return 59.0, ev


def cfg_salto(m):
    m.epic(0.0, 3.7)
    m.happy(3.7, 17.1, prog=(60, 57, 53, 55))
    m.epic(17.1, 43.0)
    m.creepy(43.0, 50.6, root=44)
    m.silence(50.6, 50.9)
    m.tense(50.9, 61.4, roots=(43, 44, 45, 46))
    m.epic(61.4, 65.1)
    m.outro(65.1, 70.0)
    ev = [('boom', 0.0, 1.0), ('rumble', 0.0, 0.8), ('whoosh', 0.6, 0.5), ('whoosh', 1.2, 0.6), ('boom', 1.8, 1.0)]
    for d in [3.8, 6.9, 12.0, 17.2, 23.2, 32.1, 43.1]:
        ev += [('impact', d, 0.6), ('rise', d - 0.4, 0.4), ('whoosh', d + 0.3, 0.6)]
    ev += [('wind', 26.0, 0.7), ('freeze', 28.0, 0.5), ('wind', 33.0, 0.6), ('chime', 46.0, 0.5), ('heartbeat', 50.8, 0.8), ('rumble', 55.5, 1.0),
           ('wind', 57.0, 0.9), ('crack', 58.0, 0.6), ('boom', 61.4, 1.0), ('impact', 61.5, 0.9), ('ding', 65.3, 0.4)]
    return 70.0, ev


def cfg_volcan(m):
    m.epic(0.0, 2.6)
    m.tense(2.6, 16.8, roots=(43, 44, 45, 46))
    m.epic(16.8, 23.8)
    m.creepy(23.8, 47.3, root=44)
    m.epic(47.3, 62.6)
    m.outro(62.6, 70.0)
    ev = [('boom', 0.0, 1.0), ('rumble', 0.0, 0.9), ('boom', 0.6, 0.7), ('whispers', 1.2, 0.6), ('rumble', 1.8, 1.0)]
    for d in [2.7, 16.9, 23.9, 37.4, 47.5]:
        ev += [('impact', d, 0.7), ('rise', d - 0.4, 0.4)]
    ev += [('whoosh', 4.5, 0.6), ('thud', 5.6, 0.6), ('swell', 12.3, 0.5), ('crack', 19.4, 0.5), ('wind', 25.4, 0.6), ('heartbeat', 35.2, 0.8),
           ('wind', 41.6, 0.6), ('heartbeat', 44.5, 0.7), ('rumble', 51.4, 1.0), ('rumble', 54.0, 1.0), ('boom', 56.6, 0.9),
           ('whoosh', 62.7, 0.6), ('pop', 63.0, 0.6), ('ding', 64.4, 0.6), ('chime', 64.6, 0.6)]
    return 70.0, ev


def cfg_anios(m):
    m.epic(0.0, 4.2)
    m.calm(4.2, 16.0)
    m.tense(16.0, 28.0, roots=(43, 44, 45, 46))
    m.creepy(28.0, 35.8, root=44)
    m.epic(35.8, 46.8)
    m.outro(46.8, 53.0)
    ev = [('boom', 0.0, 1.0)]
    for b in [0.35, 0.95, 1.55, 2.1, 4.3, 7.5, 11.2, 21.2, 24.9, 34.2, 38.7]:
        ev += [('whoosh', b, 0.5), ('tick', b, 0.5)]
    ev += [('glass', 5.0, 0.5), ('chime', 12.0, 0.4), ('rise', 15.7, 0.4), ('impact', 16.1, 0.7), ('heartbeat', 26.9, 0.8), ('heartbeat', 30.5, 0.8),
           ('glitch', 32.3, 0.6), ('impact', 35.9, 0.7), ('sparkle', 43.3, 0.5), ('static', 45.7, 0.4), ('ding', 47.0, 0.5)]
    return 53.0, ev


def cfg_gta19(m):
    m.epic(0.0, 2.4)
    m.happy(2.4, 11.2, prog=(60, 57, 53, 55))
    m.epic(11.2, 40.6)
    m.tense(40.6, 50.8, roots=(43, 44, 45, 46))
    m.epic(50.8, 64.1)
    m.outro(64.1, 70.0)
    ev = [('boom', 0.0, 1.0), ('screech', 0.0, 0.6), ('whoosh', 0.8, 0.6), ('impact', 1.6, 0.7), ('ding', 3.4, 0.6)]
    for d in [13.4, 24.5, 34.3, 40.6, 50.9]:
        ev += [('impact', d, 0.7), ('rise', d - 0.4, 0.4), ('whoosh', d + 0.2, 0.5)]
    ev += [('pop', 8.4, 0.4), ('pop', 9.7, 0.4), ('chime', 17.4, 0.5), ('sparkle', 19.1, 0.5), ('zap', 29.3, 0.5), ('chime', 38.4, 0.5),
           ('scratch', 45.3, 0.5), ('scratch', 47.6, 0.5), ('ding', 49.0, 0.6), ('coin', 53.9, 0.6), ('coin', 54.3, 0.5), ('screech', 56.2, 0.6), ('ding', 64.1, 0.5)]
    return 70.0, ev


def cfg_inventa(m):
    m.happy(0.0, 23.4, prog=(60, 57, 53, 55))
    m.calm(23.4, 35.0)
    m.epic(35.0, 39.7)
    m.outro(39.7, 44.0)
    ev = [('whoosh', 0.0, 0.6), ('thud', 0.9, 1.0), ('impact', 0.9, 0.7), ('sparkle', 1.4, 0.5), ('pop', 2.1, 0.5), ('whoosh', 3.0, 0.5),
           ('scratch', 5.2, 0.5), ('whoosh', 5.4, 0.6), ('thud', 6.0, 1.0), ('impact', 6.0, 0.7), ('ding', 6.8, 0.4), ('pop', 7.1, 0.5),
           ('whoosh', 10.4, 0.6), ('thud', 12.3, 1.0), ('impact', 12.3, 0.7), ('pop', 13.4, 0.5), ('pop', 14.9, 0.4), ('pop', 15.9, 0.4),
           ('pop', 16.6, 0.4), ('wind', 17.6, 0.6), ('whoosh', 20.5, 0.6), ('sparkle', 21.0, 0.6), ('chime', 22.3, 0.5), ('scratch', 23.5, 0.4),
           ('chime', 30.0, 0.5), ('sparkle', 35.1, 0.5), ('ding', 38.5, 0.6), ('pop', 39.8, 0.5)]
    return 44.0, ev


def cfg_rueda(m):
    m.happy(0.0, 20.1, prog=(60, 57, 53, 55))
    m.calm(20.1, 31.0)
    m.outro(31.0, 35.0)
    ev = [('whoosh', 0.0, 0.7), ('rumble', 0.1, 0.5), ('pop', 1.9, 0.5)]
    for k in range(10):
        ev.append(('thud', 2.6 + k * 0.45, 0.5))
    for k in range(8):
        ev.append(('thud', 7.4 + k * 0.5, 0.6))
    ev += [('impact', 9.5, 0.8), ('ding', 10.0, 0.4), ('pop', 10.7, 0.5), ('scratch', 12.4, 0.5), ('glitch', 13.6, 0.4), ('pop', 14.7, 0.5),
           ('sparkle', 16.3, 0.5), ('whoosh', 17.4, 0.7), ('rise', 17.6, 0.6), ('boom', 19.5, 1.0), ('impact', 19.5, 0.8), ('chime', 20.2, 0.4),
           ('sparkle', 22.2, 0.4), ('chime', 26.4, 0.5), ('ding', 29.6, 0.5), ('pop', 31.1, 0.5)]
    return 35.0, ev


def cfg_avion(m):
    m.happy(0.0, 22.9, prog=(60, 57, 53, 55))
    m.calm(22.9, 46.3)
    m.epic(46.3, 50.6)
    m.outro(50.6, 54.0)
    ev = [('impact', 0.0, 0.9), ('whoosh', 0.0, 0.7), ('pop', 1.8, 0.5),
          ('whoosh', 4.7, 0.6), ('whoosh', 5.4, 0.5), ('whoosh', 5.9, 0.5), ('rise', 6.4, 0.4), ('boom', 8.1, 0.9),
          ('pop', 8.9, 0.5), ('scratch', 10.7, 0.5), ('impact', 11.8, 0.9), ('thud', 12.3, 0.6),
          ('pop', 13.3, 0.5), ('whoosh', 16.6, 0.7), ('boom', 17.5, 0.9), ('pop', 18.4, 0.5), ('rumble', 20.3, 0.6),
          ('rise', 20.6, 0.6), ('sparkle', 21.6, 0.6), ('chime', 22.0, 0.5), ('glitch', 23.0, 0.5),
          ('ding', 26.4, 0.5), ('thud', 32.2, 0.8), ('whoosh', 33.6, 0.5), ('chime', 35.0, 0.5), ('whoosh', 37.8, 0.6),
          ('ding', 38.9, 0.5), ('ding', 40.6, 0.5), ('pop', 42.6, 0.5), ('impact', 44.1, 0.7),
          ('rise', 46.4, 0.7), ('boom', 49.1, 0.9), ('sparkle', 49.8, 0.5), ('pop', 50.7, 0.5)]
    return 54.0, ev


def cfg_congela(m):
    m.tense(0.0, 3.8)
    m.calm(3.8, 19.5)
    m.tense(19.5, 35.8)
    m.tense(35.8, 51.6, roots=(44, 44, 45, 43))
    m.happy(52.6, 59.4, prog=(60, 57, 53, 55))
    m.outro(59.4, 63.0)
    ev = [('glass', 0.0, 0.9), ('impact', 0.0, 0.8), ('freeze', 0.6, 0.7), ('whoosh', 1.2, 0.6), ('sparkle', 1.3, 0.4),
          ('ding', 3.8, 0.4), ('pop', 5.9, 0.5), ('heartbeat', 6.2, 0.6), ('static', 7.2, 0.5), ('pop', 8.3, 0.4), ('impact', 11.4, 0.7),
          ('pop', 12.4, 0.5), ('rise', 15.4, 0.6), ('freeze', 16.6, 0.8), ('wind', 17.9, 0.5), ('glitch', 19.5, 0.5),
          ('rumble', 22.0, 0.5), ('freeze', 24.0, 0.6), ('crack', 26.6, 0.8), ('glass', 27.1, 0.9), ('ding', 28.3, 0.4),
          ('chime', 33.6, 0.4), ('glitch', 35.8, 0.5), ('rumble', 39.5, 0.6), ('boom', 42.2, 0.7), ('pop', 44.4, 0.4),
          ('coin', 47.6, 0.6), ('tick', 49.6, 0.3), ('tick', 50.1, 0.3), ('tick', 50.6, 0.3), ('tick', 51.1, 0.3), ('impact', 51.6, 0.9),
          ('freeze', 53.7, 0.5), ('sparkle', 57.4, 0.6), ('poof', 58.3, 0.6), ('pop', 59.4, 0.5)]
    return 63.0, ev


def cfg_gtahoy(m):
    m.epic(0.0, 10.4)
    m.happy(10.4, 37.6, prog=(60, 57, 53, 55))
    m.epic(37.6, 44.0)
    m.outro(44.0, 48.0)
    ev = [('boom', 0.0, 0.9), ('impact', 0.0, 0.8), ('screech', 0.6, 0.6), ('whoosh', 1.3, 0.6), ('ding', 1.4, 0.5), ('whoosh', 2.3, 0.5),
          ('rise', 5.4, 0.5), ('pop', 7.5, 0.5), ('pop', 10.4, 0.5), ('ding', 14.5, 0.4), ('ding', 15.0, 0.4), ('ding', 15.5, 0.4),
          ('pop', 17.3, 0.5), ('zap', 18.5, 0.5), ('glitch', 22.7, 0.5), ('ding', 23.8, 0.5), ('pop', 26.2, 0.5), ('pop', 27.7, 0.4),
          ('pop', 28.8, 0.4), ('scratch', 31.6, 0.6), ('pop', 32.6, 0.5), ('sparkle', 33.0, 0.6), ('coin', 34.4, 0.5),
          ('whoosh', 37.6, 0.6), ('rumble', 38.6, 0.5), ('tick', 41.7, 0.3), ('tick', 42.2, 0.3), ('tick', 42.7, 0.3), ('boom', 43.3, 0.9)]
    return 48.0, ev


def cfg_gtaflorida(m):
    m.epic(0.0, 4.8)
    m.happy(4.8, 44.6, prog=(60, 57, 53, 55))
    m.outro(44.6, 50.5)
    ev = [('impact', 0.0, 0.9), ('boom', 0.0, 0.6), ('static', 0.7, 0.5), ('screech', 1.4, 0.6), ('whoosh', 3.2, 0.5),
          ('pop', 4.8, 0.5), ('rumble', 5.7, 0.4), ('static', 7.6, 0.4), ('ding', 11.0, 0.4), ('sparkle', 12.1, 0.4),
          ('pop', 14.4, 0.5), ('crack', 15.4, 0.8), ('screech', 17.7, 0.5), ('pop', 22.5, 0.5), ('coin', 24.1, 0.3),
          ('static', 27.3, 0.4), ('pop', 32.6, 0.4), ('ding', 34.3, 0.4), ('pop', 36.1, 0.5), ('wind', 37.1, 0.7), ('whoosh', 39.6, 0.6),
          ('impact', 41.8, 0.6), ('pop', 44.6, 0.5)]
    return 50.5, ev


def cfg_gtaeggs(m):
    m.epic(0.0, 4.0)
    m.happy(4.0, 45.1, prog=(60, 57, 53, 55))
    m.outro(45.1, 51.0)
    ev = [('boom', 0.0, 0.8), ('screech', 0.0, 0.5), ('ding', 0.7, 0.5), ('zap', 1.4, 0.5), ('whoosh', 2.4, 0.5),
          ('pop', 4.0, 0.5), ('scratch', 6.1, 0.5), ('chime', 9.2, 0.4), ('whoosh', 11.5, 0.6), ('static', 16.1, 0.4),
          ('pop', 19.7, 0.5), ('screech', 20.6, 0.5), ('ding', 24.6, 0.5), ('pop', 26.9, 0.5), ('zap', 27.8, 0.5),
          ('pop', 33.3, 0.5), ('coin', 34.3, 0.3), ('coin', 36.4, 0.3), ('pop', 38.7, 0.5), ('impact', 40.6, 0.8), ('glitch', 41.0, 0.5),
          ('pop', 45.1, 0.5)]
    return 51.0, ev


def cfg_gtaleak(m):
    m.tense(0.0, 37.5)
    m.epic(37.5, 44.7)
    m.outro(44.7, 52.0)
    ev = [('glitch', 0.0, 0.7), ('impact', 0.1, 0.9), ('static', 0.7, 0.5), ('glitch', 1.5, 0.4), ('pop', 5.6, 0.4),
          ('tick', 7.9, 0.3), ('tick', 8.4, 0.3), ('tick', 8.9, 0.3), ('glitch', 9.4, 0.4), ('boom', 11.8, 0.8), ('rumble', 14.8, 0.5),
          ('impact', 16.0, 0.7), ('pop', 20.2, 0.5), ('zap', 25.2, 0.4), ('pop', 29.4, 0.5), ('impact', 30.1, 0.9),
          ('heartbeat', 30.7, 0.5), ('rise', 37.5, 0.6), ('screech', 37.8, 0.5), ('ding', 41.2, 0.5), ('sparkle', 43.7, 0.5), ('pop', 44.7, 0.5)]
    return 52.0, ev


def cfg_gtahoyen(m):
    m.epic(0.0, 8.0)
    m.happy(8.0, 37.2, prog=(60, 57, 53, 55))
    m.epic(37.2, 43.7)
    m.outro(43.7, 48.0)
    ev = [('boom', 0.0, 0.9), ('impact', 0.0, 0.8), ('screech', 0.6, 0.6), ('whoosh', 1.3, 0.6), ('ding', 1.4, 0.5),
          ('rise', 3.8, 0.5), ('pop', 6.2, 0.5), ('pop', 8.0, 0.5), ('ding', 12.0, 0.4), ('ding', 12.5, 0.4), ('ding', 13.0, 0.4),
          ('pop', 14.5, 0.5), ('zap', 15.6, 0.5), ('glitch', 20.9, 0.5), ('ding', 22.1, 0.5), ('pop', 24.7, 0.5), ('pop', 26.2, 0.4),
          ('pop', 27.3, 0.4), ('scratch', 30.1, 0.6), ('pop', 31.6, 0.5), ('sparkle', 32.0, 0.6), ('coin', 34.6, 0.5),
          ('whoosh', 37.2, 0.6), ('rumble', 38.0, 0.5), ('tick', 41.6, 0.3), ('tick', 42.1, 0.3), ('tick', 42.6, 0.3), ('boom', 43.2, 0.9)]
    return 48.0, ev


def cfg_gtaleaken(m):
    m.tense(0.0, 36.2)
    m.epic(36.2, 43.2)
    m.outro(43.2, 50.0)
    ev = [('glitch', 0.0, 0.7), ('impact', 0.1, 0.9), ('static', 0.7, 0.5), ('glitch', 1.5, 0.4), ('pop', 4.7, 0.4),
          ('tick', 6.9, 0.3), ('tick', 7.4, 0.3), ('tick', 7.9, 0.3), ('glitch', 8.4, 0.4), ('boom', 10.6, 0.8), ('rumble', 13.8, 0.5),
          ('impact', 14.8, 0.7), ('pop', 19.1, 0.5), ('zap', 24.0, 0.4), ('pop', 28.2, 0.5), ('impact', 28.9, 0.9),
          ('heartbeat', 29.5, 0.5), ('rise', 36.2, 0.6), ('screech', 36.5, 0.5), ('ding', 39.2, 0.5), ('sparkle', 41.6, 0.5), ('pop', 43.2, 0.5)]
    return 50.0, ev


def cfg_gtatrucos(m):
    m.epic(0.0, 4.6)
    m.happy(4.6, 61.7, prog=(60, 57, 53, 55))
    m.outro(61.7, 67.0)
    ev = [('boom', 0.0, 0.9), ('screech', 0.0, 0.5), ('zap', 0.6, 0.5), ('coin', 1.2, 0.6), ('coin', 1.5, 0.5), ('pop', 1.8, 0.5),
          ('pop', 4.6, 0.5), ('ding', 7.4, 0.4), ('ding', 8.8, 0.5), ('ding', 9.8, 0.5), ('ding', 11.6, 0.4), ('ding', 12.5, 0.4), ('pop', 14.3, 0.4),
          ('pop', 16.7, 0.5)]
    for a in [19.5, 20.4, 21.3, 22.2, 23.2, 24.1, 25.0, 26.0, 26.9, 30.6, 31.5, 32.5, 33.4, 34.3, 35.2, 36.1, 40.9, 41.7, 42.7, 43.5, 44.5, 45.3, 46.4, 47.2]:
        ev.append(('tick', a, 0.45))
    ev += [('screech', 24.1, 0.5), ('sparkle', 27.1, 0.6), ('pop', 28.0, 0.5), ('wind', 36.2, 0.6), ('pop', 37.2, 0.5), ('coin', 38.5, 0.6),
           ('coin', 47.4, 0.7), ('impact', 48.3, 0.8), ('glitch', 52.0, 0.4), ('boom', 56.0, 0.6), ('scratch', 58.7, 0.6), ('pop', 61.7, 0.5)]
    return 67.0, ev


def cfg_gtatipsen(m):
    m.epic(0.0, 5.5)
    m.happy(5.5, 57.6, prog=(60, 57, 53, 55))
    m.outro(57.6, 65.0)
    ev = [('zap', 0.0, 0.8), ('impact', 0.0, 0.7), ('screech', 0.7, 0.5), ('tick', 1.4, 0.4), ('tick', 1.7, 0.4), ('pop', 2.5, 0.5),
          ('pop', 5.5, 0.5), ('zap', 8.0, 0.6), ('ding', 10.6, 0.4), ('ding', 11.7, 0.4), ('coin', 13.0, 0.5), ('glitch', 14.2, 0.5),
          ('pop', 16.8, 0.5), ('rumble', 17.9, 0.5), ('pop', 22.1, 0.4), ('pop', 23.2, 0.4), ('pop', 24.2, 0.4), ('pop', 25.1, 0.4),
          ('sparkle', 26.4, 0.5), ('glass', 29.9, 0.7), ('pop', 32.3, 0.5), ('boom', 36.9, 0.9), ('ding', 39.3, 0.5), ('pop', 40.9, 0.5),
          ('tick', 42.0, 0.3), ('tick', 42.5, 0.3), ('tick', 43.0, 0.3), ('sparkle', 46.2, 0.5), ('pop', 48.8, 0.5), ('whoosh', 52.2, 0.8),
          ('chime', 53.9, 0.5), ('pop', 57.6, 0.5)]
    return 65.0, ev


def cfg_gtareal(m):
    m.epic(0.0, 7.1)
    m.tense(7.1, 42.8)
    m.epic(42.8, 54.6)
    m.happy(54.6, 62.6, prog=(60, 57, 53, 55))
    m.outro(62.6, 68.0)
    ev = [('wind', 0.0, 0.8), ('impact', 0.0, 0.7), ('crack', 0.6, 0.9), ('boom', 0.7, 0.7), ('whoosh', 1.2, 0.6), ('thud', 2.1, 0.8),
          ('screech', 1.8, 0.5), ('rise', 4.3, 0.5), ('pop', 7.1, 0.5), ('pop', 10.4, 0.5), ('whoosh', 11.6, 0.6), ('thud', 12.4, 0.8),
          ('whoosh', 16.8, 0.5), ('thud', 18.6, 0.9), ('pop', 19.2, 0.5), ('screech', 20.4, 0.5), ('crack', 21.6, 1.0), ('boom', 21.6, 0.8),
          ('whoosh', 25.0, 0.5), ('thud', 25.6, 0.9), ('heartbeat', 26.4, 0.6), ('heartbeat', 27.4, 0.6), ('impact', 30.9, 0.8),
          ('pop', 32.6, 0.5), ('wind', 34.0, 0.8), ('rise', 36.7, 0.7), ('wind', 38.5, 0.7), ('glitch', 41.8, 0.4), ('pop', 42.8, 0.5),
          ('ding', 44.9, 0.4), ('wind', 47.0, 0.6), ('sparkle', 51.5, 0.7), ('chime', 52.9, 0.6), ('pop', 54.6, 0.5), ('coin', 56.4, 0.6),
          ('scratch', 57.6, 0.5), ('tick', 60.2, 0.3), ('tick', 60.7, 0.3), ('impact', 61.5, 0.6), ('pop', 62.6, 0.5)]
    return 68.0, ev


def cfg_venus(m):
    m.tense(0.0, 3.4)
    m.calm(3.4, 22.4)
    m.tense(22.4, 46.2, roots=(44, 44, 45, 43))
    m.epic(46.2, 56.0)
    m.outro(56.0, 66.0)
    ev = [('boom', 0.0, 0.9), ('rumble', 0.0, 0.7), ('whoosh', 0.6, 0.6), ('zap', 1.2, 0.5), ('pop', 1.8, 0.5),
          ('sparkle', 3.4, 0.5), ('ding', 7.2, 0.4), ('chime', 12.2, 0.4), ('pop', 13.3, 0.5), ('rise', 17.5, 0.6), ('sparkle', 19.0, 0.6),
          ('chime', 20.5, 0.4), ('glitch', 22.4, 0.5), ('wind', 23.0, 0.7), ('static', 25.7, 0.6), ('rumble', 27.8, 0.6), ('boom', 30.9, 0.9),
          ('impact', 32.0, 0.7), ('rumble', 37.0, 0.6), ('impact', 38.5, 0.7), ('heartbeat', 39.2, 0.6), ('heartbeat', 40.2, 0.6),
          ('whoosh', 41.5, 0.5), ('heartbeat', 44.2, 0.7), ('ding', 46.2, 0.4), ('tick', 48.9, 0.3), ('tick', 49.4, 0.3), ('tick', 49.9, 0.3),
          ('chime', 51.7, 0.6), ('pop', 52.8, 0.5), ('sparkle', 55.0, 0.5), ('pop', 56.0, 0.5), ('whoosh', 58.3, 0.6), ('ding', 60.0, 0.5)]
    return 66.0, ev


def cfg_gtatrucos2(m):
    m.epic(0.0, 3.8)
    m.happy(3.8, 62.4, prog=(60, 57, 53, 55))
    m.outro(62.4, 69.0)
    ev = [('boom', 0.0, 0.8), ('zap', 0.0, 0.5), ('sparkle', 0.6, 0.6), ('ding', 1.2, 0.5), ('pop', 1.8, 0.5),
          ('pop', 3.8, 0.5), ('ding', 5.0, 0.4), ('ding', 6.3, 0.5), ('ding', 7.3, 0.5), ('ding', 9.1, 0.4), ('ding', 10.0, 0.4),
          ('pop', 13.8, 0.5), ('sparkle', 15.4, 0.6)]
    for a in [16.6, 17.4, 18.1, 18.9, 19.7, 20.6, 21.4, 22.2, 23.0, 23.8, 28.0, 28.7, 29.5, 30.3, 31.2, 32.1, 33.0, 33.7, 34.6, 35.5,
              42.9, 43.7, 44.4, 45.3, 46.1, 46.9, 47.7, 48.5, 49.3, 50.2]:
        ev.append(('tick', a, 0.45))
    ev += [('pop', 25.0, 0.5), ('coin', 26.8, 0.6), ('glitch', 36.6, 0.5), ('impact', 38.6, 0.7), ('pop', 40.1, 0.5), ('sparkle', 50.8, 0.7),
           ('impact', 51.4, 0.8), ('ding', 54.0, 0.4), ('coin', 56.3, 0.5), ('chime', 58.4, 0.5), ('coin', 60.8, 0.5), ('chime', 61.5, 0.5), ('pop', 62.4, 0.5)]
    return 69.0, ev


def cfg_jupiter(m):
    m.tense(0.0, 3.0)
    m.tense(3.0, 41.5, roots=(44, 44, 45, 43))
    m.epic(41.5, 56.4)
    m.outro(56.4, 66.0)
    ev = [('wind', 0.0, 0.8), ('impact', 0.0, 0.7), ('whoosh', 0.6, 0.6), ('rumble', 1.2, 0.7), ('pop', 2.0, 0.5),
          ('pop', 3.0, 0.5), ('glitch', 4.8, 0.5), ('wind', 5.8, 0.8), ('whoosh', 8.8, 0.6), ('pop', 11.0, 0.5), ('ding', 14.5, 0.4),
          ('impact', 16.3, 0.8), ('pop', 17.9, 0.5), ('wind', 18.8, 0.9), ('whoosh', 19.9, 0.7), ('rumble', 21.8, 0.7), ('chime', 24.4, 0.4),
          ('rumble', 28.0, 0.6), ('heartbeat', 29.3, 0.5), ('heartbeat', 30.3, 0.5), ('ding', 31.9, 0.4), ('whoosh', 34.7, 0.6),
          ('tick', 36.9, 0.3), ('tick', 37.4, 0.3), ('tick', 37.9, 0.3), ('crack', 39.6, 0.9), ('boom', 40.3, 0.8), ('pop', 41.5, 0.5),
          ('sparkle', 43.2, 0.6), ('whoosh', 46.9, 0.7), ('rise', 48.0, 0.5), ('boom', 52.5, 0.9), ('impact', 52.6, 0.7), ('chime', 55.4, 0.5),
          ('sparkle', 56.4, 0.5), ('whoosh', 58.6, 0.6), ('ding', 60.0, 0.5)]
    return 66.0, ev


def cfg_antartida(m):
    m.tense(0.0, 3.5)
    m.calm(3.5, 26.0)
    m.tense(26.0, 42.2, roots=(44, 44, 45, 43))
    m.epic(42.2, 52.9)
    m.outro(52.9, 63.0)
    ev = [('wind', 0.0, 0.9), ('freeze', 0.0, 0.7), ('crack', 0.6, 0.7), ('whoosh', 1.2, 0.6), ('freeze', 1.6, 0.5), ('pop', 2.0, 0.5),
          ('ding', 3.5, 0.4), ('freeze', 6.8, 0.8), ('chime', 8.9, 0.4), ('pop', 11.2, 0.5), ('whoosh', 12.8, 0.6), ('sparkle', 14.6, 0.7),
          ('pop', 17.3, 0.5), ('wind', 18.6, 0.8), ('freeze', 19.9, 0.7), ('wind', 22.1, 1.0), ('whoosh', 23.7, 0.7), ('pop', 26.0, 0.5),
          ('glitch', 29.4, 0.5), ('tick', 32.5, 0.3), ('tick', 33.0, 0.3), ('tick', 33.5, 0.3), ('pop', 34.4, 0.5), ('sparkle', 35.4, 0.5),
          ('rumble', 38.4, 0.6), ('rise', 40.3, 0.7), ('pop', 42.2, 0.5), ('rumble', 44.6, 0.6), ('sparkle', 47.5, 0.7), ('chime', 48.6, 0.6),
          ('tick', 51.0, 0.3), ('tick', 51.5, 0.3), ('heartbeat', 52.9, 0.6), ('heartbeat', 53.9, 0.6), ('whoosh', 54.9, 0.6), ('ding', 56.3, 0.5)]
    return 63.0, ev


def cfg_gtasecretos(m):
    m.tense(0.0, 4.0)
    m.happy(4.0, 51.3, prog=(57, 53, 55, 60))
    m.outro(51.3, 58.0)
    ev = [('boom', 0.0, 0.8), ('static', 0.0, 0.4), ('crack', 1.0, 0.5), ('whoosh', 1.2, 0.5), ('screech', 1.8, 0.5), ('rise', 2.5, 0.8),
          ('pop', 4.0, 0.5), ('tick', 7.5, 0.4), ('sparkle', 9.4, 0.7), ('whoosh', 12.3, 0.5), ('crack', 14.0, 0.6), ('chime', 15.6, 0.5),
          ('pop', 19.1, 0.5), ('whoosh', 20.4, 0.5), ('ding', 26.0, 0.5), ('pop', 28.7, 0.5), ('screech', 31.4, 0.5), ('impact', 36.2, 0.7),
          ('pop', 38.2, 0.5), ('thud', 38.9, 0.7), ('static', 40.2, 0.4), ('pop', 44.3, 0.5), ('rumble', 45.0, 0.6), ('glitch', 49.6, 0.5), ('pop', 51.3, 0.5)]
    return 58.0, ev


def cfg_gtasecretosen(m):
    m.tense(0.0, 4.0)
    m.happy(4.0, 56.7, prog=(57, 53, 55, 60))
    m.outro(56.7, 63.5)
    ev = [('boom', 0.0, 0.8), ('static', 0.0, 0.4), ('crack', 1.0, 0.5), ('whoosh', 1.2, 0.5), ('screech', 1.8, 0.5), ('rise', 2.5, 0.8),
          ('pop', 4.0, 0.5), ('tick', 7.8, 0.4), ('sparkle', 9.9, 0.7), ('whoosh', 14.0, 0.5), ('crack', 15.6, 0.6), ('chime', 17.7, 0.5),
          ('pop', 21.8, 0.5), ('whoosh', 23.2, 0.5), ('ding', 29.8, 0.5), ('pop', 33.1, 0.5), ('screech', 36.0, 0.5), ('impact', 41.0, 0.7),
          ('pop', 43.6, 0.5), ('thud', 44.5, 0.7), ('static', 45.6, 0.4), ('pop', 49.3, 0.5), ('rumble', 50.4, 0.6), ('glitch', 54.9, 0.5), ('pop', 56.7, 0.5)]
    return 63.5, ev


def cfg_gtarico(m):
    m.epic(0.0, 3.5)
    m.happy(3.5, 57.1, prog=(60, 57, 53, 55))
    m.outro(57.1, 63.5)
    ev = [('boom', 0.0, 0.8), ('coin', 0.1, 0.5), ('sparkle', 0.6, 0.6), ('screech', 1.2, 0.5), ('whoosh', 1.8, 0.5),
          ('pop', 3.5, 0.5), ('scratch', 5.0, 0.4), ('coin', 7.0, 0.5), ('pop', 9.6, 0.5), ('screech', 12.4, 0.5), ('coin', 15.8, 0.6),
          ('tick', 18.4, 0.4), ('tick', 18.7, 0.4), ('chime', 19.8, 0.4), ('sparkle', 21.2, 0.5), ('pop', 22.4, 0.5), ('glass', 25.0, 0.6),
          ('sparkle', 26.6, 0.6), ('coin', 28.6, 0.5), ('pop', 29.9, 0.5), ('whoosh', 31.3, 0.4), ('coin', 35.7, 0.6), ('coin', 36.4, 0.6),
          ('impact', 37.7, 0.8), ('crack', 39.6, 0.6), ('coin', 42.8, 0.5), ('rise', 43.6, 0.6), ('impact', 44.2, 0.7), ('coin', 48.0, 0.6)]
    for a in [50.3, 50.9, 51.7, 52.4, 53.4, 54.1, 55.0, 55.9]:
        ev.append(('ding', a, 0.45))
    ev += [('sparkle', 56.4, 0.6), ('pop', 57.1, 0.5)]
    return 63.5, ev


def cfg_gtatrucos3(m):
    m.epic(0.0, 3.2)
    m.happy(3.2, 66.8, prog=(60, 57, 53, 55))
    m.outro(66.8, 76.0)
    ev = [('boom', 0.0, 0.8), ('impact', 0.1, 0.7), ('boom', 0.95, 0.8), ('screech', 1.2, 0.5), ('static', 1.8, 0.4), ('chime', 2.4, 0.5),
          ('pop', 3.2, 0.5), ('ding', 4.5, 0.4), ('ding', 5.7, 0.4), ('ding', 6.6, 0.4), ('pop', 12.4, 0.5), ('impact', 15.8, 0.7), ('whoosh', 16.9, 0.5),
          ('pop', 26.0, 0.5), ('boom', 27.6, 0.7), ('sparkle', 31.0, 0.6), ('pop', 32.0, 0.5), ('rumble', 33.2, 0.6),
          ('screech', 43.4, 0.5), ('pop', 45.0, 0.5), ('static', 46.6, 0.4), ('impact', 55.3, 0.7), ('ding', 58.1, 0.5),
          ('rise', 59.6, 0.7), ('chime', 61.7, 0.5), ('sparkle', 64.3, 0.6), ('pop', 66.8, 0.5)]
    for a in [18.4, 19.1, 19.8, 20.7, 21.5, 22.4, 23.2, 24.0, 24.9, 34.2, 35.1, 35.9, 36.8, 37.7, 38.7, 39.6, 40.6, 48.2, 49.2, 50.2, 51.2, 52.2, 53.1, 54.2]:
        ev.append(('tick', a, 0.45))
    return 76.0, ev


def cfg_huracan(m):
    m.tense(0.0, 3.9)
    m.tense(3.9, 32.8, roots=(44, 44, 45, 43))
    m.epic(32.8, 41.2)
    m.calm(41.2, 51.2)
    m.tense(51.2, 58.7, roots=(44, 44, 45, 43))
    m.outro(58.7, 70.0)
    ev = [('wind', 0.0, 1.0), ('crack', 0.2, 0.7), ('whoosh', 0.6, 0.6), ('rumble', 1.2, 0.7), ('chime', 1.8, 0.4),
          ('wind', 3.9, 0.7), ('tick', 6.6, 0.3), ('ding', 8.9, 0.4), ('wind', 10.1, 0.8), ('impact', 14.2, 0.7), ('crack', 17.6, 0.7), ('whoosh', 18.3, 0.6),
          ('pop', 19.6, 0.5), ('rumble', 22.0, 0.7), ('rise', 25.2, 0.6), ('impact', 26.0, 0.6), ('pop', 27.2, 0.4), ('ding', 29.8, 0.5),
          ('pop', 32.8, 0.5), ('zap', 35.2, 0.6), ('zap', 37.2, 0.7), ('boom', 37.8, 0.6), ('sparkle', 43.5, 0.6), ('chime', 46.6, 0.6),
          ('heartbeat', 51.2, 0.6), ('heartbeat', 52.2, 0.6), ('wind', 53.1, 1.0), ('rumble', 53.8, 0.8), ('crack', 56.0, 0.7), ('whoosh', 56.2, 0.6)]
    return 70.0, ev


def cfg_everest(m):
    m.tense(0.0, 3.8)
    m.calm(3.8, 16.6)
    m.tense(16.6, 44.2, roots=(44, 44, 45, 43))
    m.tense(44.2, 52.2)
    m.epic(52.2, 62.6)
    m.outro(62.6, 74.0)
    ev = [('wind', 0.0, 1.0), ('impact', 0.0, 0.6), ('sparkle', 0.6, 0.5), ('heartbeat', 1.2, 0.6), ('glitch', 1.8, 0.5), ('whoosh', 2.4, 0.6),
          ('rise', 4.2, 0.6), ('ding', 6.0, 0.5), ('pop', 9.3, 0.5), ('heartbeat', 13.6, 0.5), ('heartbeat', 14.4, 0.5),
          ('tick', 19.9, 0.4), ('tick', 20.5, 0.4), ('tick', 21.1, 0.4), ('heartbeat', 21.7, 0.7), ('pop', 23.1, 0.5), ('glitch', 26.2, 0.6),
          ('heartbeat', 28.5, 0.6), ('heartbeat', 29.5, 0.6), ('rumble', 33.3, 0.5), ('pop', 34.8, 0.5), ('freeze', 38.9, 0.7), ('wind', 40.8, 1.0),
          ('impact', 44.5, 0.6), ('rumble', 48.0, 0.5), ('sparkle', 55.3, 0.8), ('whoosh', 59.5, 0.7), ('chime', 60.2, 0.6)]
    return 74.0, ev


def cfg_gtatrucos4(m):
    m.epic(0.0, 3.7)
    m.happy(3.7, 69.1, prog=(60, 57, 53, 55))
    m.outro(69.1, 78.0)
    ev = [('boom', 0.0, 0.9), ('impact', 0.1, 0.7), ('whoosh', 0.6, 0.7), ('pop', 1.2, 0.5), ('sparkle', 1.8, 0.5), ('boom', 2.9, 0.8),
          ('pop', 3.7, 0.5), ('pop', 11.6, 0.5), ('boom', 11.8, 0.6), ('boom', 13.2, 0.5), ('pop', 22.1, 0.5), ('whoosh', 23.3, 0.8),
          ('impact', 34.1, 0.7), ('pop', 39.0, 0.5), ('whoosh', 39.4, 0.6), ('thud', 41.0, 0.6), ('pop', 45.3, 0.5), ('sparkle', 46.3, 0.5),
          ('boom', 57.6, 0.8), ('pop', 59.1, 0.5), ('chime', 60.7, 0.6), ('pop', 69.1, 0.5)]
    for a in [14.2, 15.2, 16.0, 17.0, 17.9, 18.9, 20.0, 21.1, 25.9, 27.0, 27.9, 28.9, 29.9, 31.0, 32.0, 33.0, 41.63, 42.44, 44.23, 47.73, 48.44, 49.23, 50.13, 50.84, 51.63, 52.44, 53.34, 54.03, 56.13, 62.23, 63.13, 63.94, 64.73, 65.53, 66.44, 67.14, 68.03]:
        ev.append(('tick', a, 0.45))
    return 78.0, ev


def cfg_obby(m):
    m.epic(0.0, 3.0)
    m.happy(3.0, 38.4, prog=(60, 57, 53, 55))
    m.tense(38.4, 52.9)
    m.outro(52.9, 62.0)
    ev = [('whoosh', 0.0, 0.8), ('impact', 0.0, 0.6), ('thud', 0.6, 0.6), ('rise', 1.2, 0.6), ('pop', 1.8, 0.5), ('pop', 2.4, 0.5),
          ('pop', 9.8, 0.5), ('rise', 14.1, 0.5), ('pop', 15.9, 0.5), ('pop', 20.0, 0.5), ('thud', 23.9, 0.6), ('impact', 25.7, 0.7),
          ('pop', 27.6, 0.5), ('rise', 29.9, 0.7), ('pop', 34.1, 0.5), ('glitch', 41.4, 0.6), ('whoosh', 41.5, 0.8), ('static', 46.2, 0.4),
          ('whoosh', 50.2, 0.7), ('chime', 52.9, 0.5)]
    for a in [12.0, 13.6, 18.0, 21.8, 22.7, 29.0, 32.0]:
        ev.append(('pop', a, 0.35))
    return 62.0, ev


def cfg_sahara(m):
    m.tense(0.0, 3.9)
    m.calm(3.9, 9.6)
    m.tense(9.6, 31.0, roots=(44, 44, 45, 43))
    m.epic(31.0, 45.5)
    m.outro(45.5, 61.0)
    ev = [('wind', 0.0, 0.8), ('impact', 0.0, 0.6), ('chime', 0.6, 0.5), ('freeze', 1.2, 0.6), ('whoosh', 1.8, 0.6), ('pop', 2.4, 0.4),
          ('rise', 7.0, 0.6), ('pop', 9.6, 0.5), ('rise', 13.2, 0.6), ('impact', 15.3, 0.7), ('pop', 16.4, 0.4), ('heartbeat', 22.2, 0.6),
          ('heartbeat', 23.2, 0.6), ('pop', 25.0, 0.5), ('freeze', 28.0, 0.7), ('sparkle', 35.8, 0.8), ('chime', 37.9, 0.5), ('pop', 38.9, 0.4),
          ('wind', 41.4, 0.8), ('whoosh', 42.3, 0.6)]
    return 61.0, ev


def cfg_cumple(m):
    m.tense(0.0, 3.0)
    m.calm(3.0, 12.3)
    m.happy(12.3, 45.6, prog=(57, 53, 55, 60))
    m.tense(45.6, 54.8)
    m.outro(54.8, 66.0)
    ev = [('scratch', 0.0, 0.7), ('impact', 0.15, 0.6), ('whoosh', 0.6, 0.5), ('rise', 1.2, 0.5), ('crack', 1.8, 0.6), ('pop', 2.4, 0.4),
          ('scratch', 6.1, 0.5), ('tick', 9.7, 0.4), ('impact', 14.4, 0.8), ('scratch', 14.5, 0.5), ('pop', 16.3, 0.5), ('rise', 22.8, 0.7),
          ('ding', 26.0, 0.5), ('pop', 27.1, 0.5), ('pop', 35.7, 0.5), ('ding', 39.6, 0.5), ('sparkle', 42.8, 0.6), ('glitch', 46.0, 0.5),
          ('crack', 49.8, 0.8), ('static', 52.0, 0.5)]
    return 66.0, ev


def cfg_mini(m):
    m.epic(0.0, 2.9)
    m.happy(2.9, 30.3, prog=(60, 57, 53, 55))
    m.tense(30.3, 53.0, roots=(44, 44, 45, 43))
    m.epic(53.0, 59.9)
    m.outro(59.9, 70.0)
    ev = [('impact', 0.0, 0.6), ('pop', 0.6, 0.5), ('whoosh', 1.2, 0.6), ('glitch', 1.8, 0.5), ('sparkle', 2.4, 0.5),
          ('pop', 2.9, 0.5), ('thud', 6.7, 0.7), ('whoosh', 8.8, 0.6), ('ding', 10.4, 0.5), ('pop', 14.6, 0.5), ('pop', 19.5, 0.6),
          ('pop', 22.9, 0.5), ('pop', 30.3, 0.5), ('rumble', 34.2, 0.6), ('pop', 36.8, 0.5), ('glitch', 40.1, 0.5), ('pop', 45.1, 0.5),
          ('static', 52.0, 0.6), ('rise', 53.0, 0.6), ('impact', 56.9, 0.7)]
    return 70.0, ev


def cfg_gtasecretos2(m):
    m.tense(0.0, 4.3)
    m.happy(4.3, 51.4, prog=(57, 53, 55, 60))
    m.outro(51.4, 60.0)
    ev = [('impact', 0.0, 0.7), ('glitch', 0.6, 0.5), ('zap', 1.2, 0.5), ('pop', 1.8, 0.5), ('ding', 2.4, 0.5),
          ('pop', 4.3, 0.5), ('rise', 5.6, 0.7), ('zap', 9.4, 0.5), ('zap', 10.0, 0.4), ('zap', 10.6, 0.4), ('sparkle', 11.8, 0.7),
          ('pop', 15.8, 0.5), ('whoosh', 18.6, 0.5), ('coin', 20.1, 0.8), ('sparkle', 23.0, 0.6), ('pop', 25.5, 0.5), ('screech', 28.5, 0.4),
          ('impact', 33.9, 0.7), ('pop', 35.4, 0.5), ('pop', 41.1, 0.5), ('pop', 43.0, 0.5), ('heartbeat', 44.0, 0.6), ('glitch', 50.3, 0.6)]
    return 60.0, ev


def cfg_obbyen(m):
    m.epic(0.0, 3.0)
    m.happy(3.0, 41.1, prog=(60, 57, 53, 55))
    m.tense(41.1, 56.7)
    m.outro(56.7, 66.0)
    ev = [('whoosh', 0.0, 0.8), ('impact', 0.0, 0.6), ('thud', 0.6, 0.6), ('rise', 1.2, 0.6), ('pop', 1.8, 0.5), ('pop', 2.4, 0.5),
          ('pop', 11.4, 0.5), ('rise', 16.0, 0.5), ('pop', 18.0, 0.5), ('pop', 22.5, 0.5), ('thud', 26.8, 0.6), ('impact', 28.6, 0.7),
          ('pop', 30.4, 0.5), ('rise', 32.6, 0.7), ('pop', 36.4, 0.5), ('glitch', 44.6, 0.6), ('whoosh', 44.7, 0.8), ('static', 50.1, 0.4),
          ('whoosh', 54.2, 0.7), ('chime', 56.7, 0.5)]
    return 66.0, ev


def cfg_nevera(m):
    m.epic(0.0, 9.0)
    m.tense(9.0, 12.0)
    m.epic(12.0, 17.4)
    m.happy(17.4, 20.0, prog=(60, 57, 53, 55))
    ev = [('boom', 0.0, 1.0), ('impact', 0.3, 0.8), ('whoosh', 0.7, 0.6), ('glitch', 1.3, 0.4), ('whoosh', 2.0, 0.6), ('thud', 3.7, 0.8),
          ('pop', 4.1, 0.4), ('pop', 4.4, 0.4), ('pop', 4.7, 0.4), ('rise', 5.0, 0.5), ('impact', 5.6, 0.6), ('heartbeat', 9.2, 0.7),
          ('heartbeat', 10.2, 0.7), ('heartbeat', 11.2, 0.7), ('whoosh', 12.2, 0.6), ('impact', 14.0, 0.9), ('glass', 14.6, 0.6),
          ('whoosh', 16.0, 0.6), ('rumble', 16.8, 1.0), ('screech', 16.8, 0.6), ('sparkle', 17.4, 0.7), ('ding', 18.9, 0.6)]
    return 20.0, ev


def cfg_gatita(m):
    # cajita de musica triste en la calle, calidez al entrar en casa
    m.musicbox(0.0, 30.4, seq=(76, 74, 72, 71, 69, 71, 72, 74, 72, 69, 67, 69), step=0.62)
    m.calm(14.0, 30.4, notes=(57, 60, 64))
    m.calm(30.4, 42.0, notes=(60, 64, 67))
    m.musicbox(30.4, 55.5, seq=(72, 76, 79, 76, 74, 77, 81, 77, 72, 76, 79, 84), step=0.62)
    m.calm(42.0, 55.5, notes=(65, 69, 72))
    ev = [('impact', 0.0, 0.9), ('thud', 0.05, 0.8), ('whoosh', 0.55, 0.6), ('wind', 1.1, 0.6), ('wind', 6.0, 0.5),
          ('whoosh', 7.7, 0.4), ('wind', 11.0, 0.4), ('thud', 14.0, 0.9), ('whoosh', 15.78, 0.5), ('heartbeat', 26.6, 0.6),
          ('heartbeat', 27.6, 0.6), ('heartbeat', 28.6, 0.7), ('heartbeat', 29.5, 0.7), ('chime', 30.6, 0.6), ('sparkle', 41.4, 0.6),
          ('whoosh', 41.4, 0.4), ('sparkle', 52.6, 0.6), ('ding', 53.0, 0.5)]
    return 55.5, ev


def cfg_gatita1(m):
    m.musicbox(0.0, 30.4, seq=(76, 74, 72, 71, 69, 71, 72, 74, 72, 69, 67, 69), step=0.62)
    m.calm(14.0, 34.0, notes=(57, 60, 64))
    m.silence(30.4, 30.9)
    ev = [('impact', 0.0, 0.9), ('thud', 0.05, 0.8), ('whoosh', 0.55, 0.6), ('wind', 1.1, 0.6), ('wind', 6.0, 0.5),
          ('whoosh', 7.7, 0.4), ('wind', 11.0, 0.4), ('thud', 14.0, 0.9), ('whoosh', 15.78, 0.5), ('heartbeat', 26.6, 0.6),
          ('heartbeat', 27.6, 0.6), ('heartbeat', 28.6, 0.7), ('heartbeat', 29.5, 0.8), ('impact', 30.4, 0.9), ('rise', 31.0, 0.5), ('pop', 32.6, 0.5), ('wind', 31.5, 0.4)]
    return 34.0, ev


def _cfg_pueblo(m, name):
    ws = json.load(open(f'src/videos/{name}/words.json'))
    def at(pre, n=1):
        c = 0
        for w in ws:
            if w['text'].startswith(pre):
                c += 1
                if c == n:
                    return w['start_ms'] / 1000
        raise KeyError(pre)
    es = name == 'pueblo'
    dur = round(ws[-1]['end_ms'] / 1000 + 2.6, 1)
    T = {k: at(*v) for k, v in ({
        'kev': ('Kevin',), 'c1': ('3,12',) if es else ('$3.12',), 'm42': ('42',) if es else ('$42',), 'g11': ('11',) if es else ('$11',),
        'pr': ('cura',) if es else ('priest',), 'up': ('subió',) if es else ('up.',), 'ev': ('mundo',) if es else ('Everyone',),
        'worst': ('peor',) if es else ('worst',), 'walk': ('Entró',) if es else ('walked', 2), 'd900': ('900',) if es else ('$900',),
        'drop': ('bajar',) if es else ('dropping',), 'd400': ('400',) if es else ('$400',), 'd0': ('0.',) if es else ('$0',),
        'm40': ('Menos',) if es else ('-$40',), 'what': ('¿Qué',) if es else ('What',)}).items()}
    m.happy(0.0, T['ev'], prog=(60, 57, 53, 55))
    m.creepy(T['ev'], T['worst'], ticks=False)
    m.calm(T['worst'], T['walk'], notes=(57, 60, 64))
    m.tense(T['walk'], T['d900'])
    m.silence(T['d900'] - 0.05, T['d900'] + 0.9)
    m.epic(T['d900'] + 0.9, T['m40'])
    m.happy(T['m40'] + 0.6, dur, prog=(60, 57, 53, 55))
    ev = [('boom', 0.0, 0.9), ('coin', 0.05, 0.6), ('whoosh', 0.75, 0.5)]
    ev += [('pop', 0.9 + i * 0.12, 0.35) for i in range(12)]
    ev += [('whoosh', T['kev'], 0.4), ('coin', T['c1'], 0.6), ('whoosh', T['c1'] - 1.2, 0.3), ('ding', T['m42'], 0.7), ('coin', T['m42'] + 0.1, 0.6),
           ('pop', T['g11'], 0.6), ('whoosh', T['pr'], 0.4), ('coin', T['up'] - 0.3, 0.7), ('ding', T['up'], 0.6), ('glitch', T['ev'], 0.5),
           ('heartbeat', T['walk'] + 0.4, 0.6), ('heartbeat', T['walk'] + 1.3, 0.7), ('impact', T['d900'], 1.0), ('coin', T['d900'] + 0.05, 0.8),
           ('glitch', T['d400'], 0.6), ('thud', T['d400'] + 0.6, 0.6), ('thud', T['d0'], 0.9), ('rise', T['drop'] + 1.5, 0.5),
           ('screech', T['m40'], 0.6), ('impact', T['m40'], 0.7), ('pop', T['what'], 0.6), ('ding', T['what'] + 0.3, 0.5)]
    hu = at('HUSS')
    ev += [('whoosh', hu - 0.25, 0.5), ('impact', hu, 0.6)]
    return dur, ev


def cfg_pueblo(m):
    return _cfg_pueblo(m, 'pueblo')


def cfg_puebloen(m):
    return _cfg_pueblo(m, 'puebloen')


# ---------- musica alegre y saltarina (serie pueblo, estilo historias de bloques) ----------
def marimba(f, d=0.35):
    t = t_(d)
    s = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 40)
    return s * np.exp(-t * 9) * env(len(t), 0.002, 0.04)


def pizz(f, d=0.18):
    t = t_(d)
    s = np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2 * t) + 0.2 * np.sin(2 * np.pi * f * 3 * t)
    return s * np.exp(-t * 22) * env(len(t), 0.002, 0.02)


def clap(d=0.15):
    t = t_(d)
    n = noise(d)
    n = n - lowpass(n, 0.3)
    e = np.exp(-t * 35) + 0.6 * np.exp(-np.maximum(t - 0.012, 0) * 35) * (t > 0.012)
    return n * e * 0.8


def bouncy(m, s, e, minor=False):
    """bucle pegadizo: pizzicato en el bajo, marimba con melodia, palmas en 2 y 4"""
    B = m.beat
    prog = [(57, 'm'), (53, 'M'), (48, 'M'), (55, 'M')] if minor else [(48, 'M'), (57, 'm'), (53, 'M'), (55, 'M')]
    mel = [12, 16, 19, 16, 21, 19, 16, 14, 12, 16, 19, 24, 23, 19, 21, 19]

    def f(b, t):
        root, q = prog[(b // 4) % 4]
        third = 3 if q == 'm' else 4
        # bajo pizzicato: raiz - quinta
        add(m.b, pizz(note(root - 12)), t, 0.55)
        add(m.b, pizz(note(root - 5)), t + B / 2, 0.35)
        # acorde staccato en los contratiempos
        for k in (0, third, 7):
            add(m.b, pizz(note(root + 12 + k), 0.12), t + B / 2, 0.12)
        # palmas en 2 y 4, shaker en corcheas
        if b % 2:
            add(m.b, clap(), t, 0.35)
        add(m.b, hat(0.04), t, 0.08)
        add(m.b, hat(0.04), t + B / 2, 0.12)
        # melodia de marimba (cada corchea, con huecos)
        for k in range(2):
            i = (b * 2 + k) % 32
            if i % 8 in (5, 7) and (b // 8) % 2 == 0:
                continue
            iv = mel[i % 16] - (3 if (minor and mel[i % 16] % 12 == 4) else 0)
            add(m.b, marimba(note(root + iv - (12 if root > 52 else 0))), t + k * B / 2, 0.22)

    m.loop(s, e, f)


def cfg_saltar(m):
    ws = json.load(open('src/videos/saltar/words.json'))
    def at(pre, n=1):
        c = 0
        for w in ws:
            if w['text'].lower().startswith(pre.lower()):
                c += 1
                if c == n:
                    return w['start_ms'] / 1000
        raise KeyError(pre)
    dur = round(ws[-1]['end_ms'] / 1000 + 2.4, 1)
    m.beat = 60 / 118
    twist = at('wasn')
    bouncy(m, 0.0, twist - 0.3)
    bouncy(m, twist - 0.3 + 0.0, dur, minor=True)
    ev = [('poof', 0.05, 0.9), ('whoosh', 0.0, 0.5)]
    for i in range(1, 30):
        try:
            ev.append(('poof', at('poof', i) + 0.02, 0.8))
        except KeyError:
            break
    ev += [('pop', at('stairs'), 0.5), ('pop', at('rolling'), 0.4), ('ding', at('standing'), 0.5), ('pop', at('skateboard'), 0.5),
           ('pop', at('sneezed'), 0.6), ('thud', at('hat.'), 0.5), ('ding', at('Max'), 0.5), ('whoosh', at('family') - 0.2, 0.4),
           ('sparkle', at('shiny'), 0.6), ('pop', at('covered'), 0.4), ('whoosh', at('climbed'), 0.4), ('pop', at('sipped'), 0.4),
           ('sparkle', at('pizza'), 0.5), ('chime', at('fountain'), 0.5), ('thud', at('dropped'), 0.5),
           ('rise', at('checked') - 0.2, 0.5), ('whoosh', at('jumped.', 3), 0.6), ('sparkle', at('Everyone', 2), 0.6),
           ('heartbeat', twist, 0.6), ('ding', at('Would'), 0.5)]
    return dur, ev


def cfg_muralla(m):
    ws = json.load(open('src/videos/muralla/words.json'))
    def at(pre, n=1):
        c = 0
        for w in ws:
            if w['text'].startswith(pre):
                c += 1
                if c == n:
                    return w['start_ms'] / 1000
        raise KeyError(pre)
    dur = round(ws[-1]['end_ms'] / 1000 + 2.6, 1)
    m.beat = 60 / 118
    bouncy(m, 0.0, dur)
    ev = [('whoosh', 0.0, 0.5), ('impact', 0.75, 0.9), ('glass', 0.78, 0.5), ('rumble', at('giant'), 0.4), ('rise', at('50') - 0.3, 0.4),
          ('sparkle', at('rich'), 0.5), ('coin', at('rich') + 0.1, 0.4)]
    t0 = at('And', 1)
    for i in range(7):
        ev.append(('thud', t0 + 0.5 + i * 0.25, 0.35))
    ev += [('thud', at('old') + 0.25, 0.5), ('thud', at('old') + 0.45, 0.4), ('pop', at('half') + 0.3, 0.5), ('impact', at('a', 4) + 0.3, 0.7), ('glass', at('a', 4) + 0.32, 0.5),
           ('ding', at('dinner.'), 0.4), ('sparkle', at('crown'), 0.5), ('screech', at('ever.'), 0.25), ('heartbeat', at('starve.'), 0.6),
           ('whoosh', at('So'), 0.4), ('scratch', at('started'), 0.4), ('tick', at('Day', 1), 0.6), ('tick', at('Day', 2), 0.6), ('tick', at('Day', 3), 0.6),
           ('screech', at('fell.') - 0.1, 0.5), ('thud', at('fell.') + 0.3, 0.6), ('rise', at('On') - 0.2, 0.5), ('whoosh', at('looked'), 0.5),
           ('freeze', at('There'), 0.4), ('pop', at('Look,'), 0.6), ('heartbeat', at('They', 2), 0.5), ('whoosh', at('then'), 0.5),
           ('swell', at('And', 3), 0.7), ('chime', at('staircase'), 0.8), ('sparkle', at('gold'), 0.7), ('chime', at('Part'), 0.7)]
    return dur, ev


def cfg_gtatrucos6(m):
    import json
    ws = json.load(open('src/videos/gtatrucos6/words.json'))
    st = lambda w, n=1: [x['start_ms'] / 1000 for x in ws if x['text'].lower().strip('.,:¿?') == w][n - 1]
    END = st('cuál')
    m.epic(0.0, 3.0)
    m.happy(3.0, END, prog=(60, 57, 53, 55))
    m.outro(END, 74.0)
    ev = [('boom', 0.0, 0.9), ('impact', 0.1, 0.7), ('screech', 0.8, 0.6), ('thud', 1.6, 0.6), ('whoosh', 2.4, 0.6), ('pop', st('para'), 0.5)]
    for n in range(1, 5):
        ev.append(('pop', st('truco', n), 0.5))
    ev += [('boom', st('y', 3), 0.8), ('rise', st('y', 3) + 0.3, 0.5), ('sparkle', st('250.000$'), 0.6), ('boom', st('explota'), 0.7), ('pop', END, 0.5)]
    for x in ws:
        if x['text'].lower().strip('.,:') in ('abajo', 'arriba', 'izquierda', 'derecha'):
            ev.append(('tick', x['start_ms'] / 1000, 0.45))
    return 74.0, ev


def cfg_gtatrucos5(m):
    import json
    ws = json.load(open('src/videos/gtatrucos5/words.json'))
    st = lambda w, n=1: [x['start_ms'] / 1000 for x in ws if x['text'].lower().strip('.,:¿?') == w][n - 1]
    END = [x['start_ms'] / 1000 for x in ws if x['text'].startswith('¿Cuál')][0]
    m.epic(0.0, 3.0)
    m.happy(3.0, END, prog=(60, 57, 53, 55))
    m.outro(END, 80.0)
    ev = [('boom', 0.0, 0.9), ('impact', 0.1, 0.7), ('screech', 0.8, 0.6), ('thud', 1.2, 0.6), ('whoosh', 1.6, 0.6), ('pop', st('recuerda'), 0.5)]
    for n in range(1, 5):
        ev.append(('pop', st('truco', n), 0.5))
    y3 = [x['start_ms'] / 1000 for x in ws if x['text'] == 'Y'][0]
    ev += [('boom', y3, 0.8), ('rise', y3 + 0.3, 0.5), ('scratch', [x['start_ms'] / 1000 for x in ws if x['text'] == 'Y'][1], 0.5), ('pop', END, 0.5)]
    for x in ws:
        if x['text'].lower().strip('.,:') in ('abajo', 'arriba', 'izquierda', 'derecha'):
            ev.append(('tick', x['start_ms'] / 1000, 0.45))
    return 80.0, ev


def cfg_ascensor(m):
    m.epic(0.0, 5.1)
    m.calm(5.1, 7.3)
    m.tense(7.3, 19.7)
    m.calm(19.7, 27.6)
    m.tense(27.6, 36.2, roots=(44, 44, 45, 43))
    m.tense(36.2, 43.4)
    m.epic(43.4, 47.2)
    m.epic(47.2, 49.7)
    m.calm(49.7, 52.5)
    m.outro(52.5, 57.0)
    ev = [('boom', 0.0, 1.0), ('crack', 0.0, 0.9), ('rumble', 0.0, 0.7), ('glitch', 0.5, 0.7), ('pop', 1.3, 0.5), ('pop', 1.6, 0.5), ('pop', 1.9, 0.5), ('whoosh', 2.5, 0.7), ('chime', 3.0, 0.5), ('boom', 3.8, 0.7), ('pop', 5.1, 0.5),
          ('pop', 7.3, 0.6), ('pop', 8.2, 0.5), ('chime', 9.7, 0.6), ('crack', 10.5, 1.0), ('impact', 10.6, 0.8), ('sparkle', 11.2, 0.6), ('pop', 12.7, 0.6), ('whoosh', 13.6, 0.6), ('sparkle', 14.7, 0.6), ('whoosh', 15.5, 0.5), ('chime', 16.1, 0.6),
          ('rise', 17.0, 0.8), ('boom', 18.9, 0.9), ('glitch', 19.1, 0.6), ('chime', 19.8, 0.6), ('pop', 22.6, 0.5), ('tick', 23.4, 0.5), ('tick', 23.8, 0.5), ('tick', 24.2, 0.5), ('pop', 25.2, 0.6), ('rise', 26.4, 0.7), ('boom', 27.6, 1.0), ('crack', 27.6, 0.9),
          ('chime', 28.3, 0.8), ('chime', 28.6, 0.8), ('impact', 29.1, 0.7), ('whoosh', 29.7, 0.7), ('impact', 30.8, 1.0), ('pop', 31.9, 0.6), ('impact', 32.2, 0.6), ('pop', 32.7, 0.6), ('impact', 33.0, 0.6), ('pop', 33.5, 0.6), ('impact', 33.8, 0.6),
          ('whoosh', 34.5, 0.6), ('glitch', 36.2, 0.6), ('tick', 37.9, 0.5), ('tick', 38.3, 0.5), ('tick', 38.7, 0.5), ('tick', 39.1, 0.5), ('pop', 39.6, 0.6), ('heartbeat', 40.3, 0.7), ('glitch', 41.6, 0.6), ('chime', 42.4, 0.7),
          ('rise', 43.4, 0.6), ('boom', 44.2, 0.9), ('sparkle', 44.8, 0.9), ('pop', 45.6, 0.5), ('boom', 47.2, 1.0), ('impact', 47.9, 0.6), ('pop', 49.0, 0.7), ('pop', 49.8, 0.5), ('whoosh', 50.2, 0.5), ('pop', 50.9, 0.5), ('chime', 52.5, 0.5), ('pop', 54.1, 0.5)]
    return 57.0, ev


def cfg_hundido(m):
    m.epic(0.0, 4.8)
    m.calm(4.8, 6.6)
    m.tense(6.6, 23.2)
    m.tense(23.2, 32.2, roots=(44, 44, 45, 43))
    m.calm(32.2, 36.7)
    m.tense(36.7, 39.4)
    m.epic(39.4, 47.2)
    m.calm(47.2, 48.7)
    m.epic(48.7, 51.6)
    m.outro(51.6, 56.0)
    ev = [('boom', 0.0, 1.0), ('rumble', 0.0, 0.9), ('crack', 0.5, 0.8), ('impact', 0.9, 0.9), ('whoosh', 1.6, 0.9), ('rumble', 1.9, 0.8), ('impact', 3.2, 0.7), ('heartbeat', 3.8, 0.7), ('pop', 4.8, 0.5), ('pop', 6.6, 0.6), ('pop', 7.4, 0.5),
          ('boom', 8.2, 0.7), ('chime', 9.6, 0.5), ('pop', 10.2, 0.5), ('whoosh', 11.1, 0.8), ('boom', 12.1, 0.9), ('sparkle', 13.3, 0.6), ('pop', 14.7, 0.5), ('pop', 15.4, 0.6), ('heartbeat', 16.5, 0.6), ('whoosh', 18.1, 0.5), ('glitch', 19.0, 0.6),
          ('rise', 20.0, 0.6), ('tick', 21.2, 0.5), ('tick', 21.6, 0.5), ('tick', 21.9, 0.5), ('impact', 22.3, 0.9), ('pop', 23.2, 0.6), ('sparkle', 24.2, 0.5), ('whoosh', 25.0, 0.6), ('pop', 25.5, 0.6), ('chime', 27.1, 0.6), ('pop', 27.8, 0.5),
          ('pop', 29.0, 0.6), ('heartbeat', 29.9, 0.8), ('tick', 30.9, 0.5), ('tick', 31.2, 0.5), ('tick', 31.5, 0.5), ('impact', 31.8, 0.6), ('chime', 33.2, 0.8), ('sparkle', 33.5, 0.8), ('whoosh', 34.3, 0.6), ('impact', 35.9, 0.7),
          ('heartbeat', 36.8, 0.8), ('heartbeat', 37.7, 0.8), ('rise', 38.3, 0.8), ('boom', 39.75, 1.0), ('crack', 39.75, 0.8), ('sparkle', 40.6, 0.9), ('chime', 41.0, 0.8), ('impact', 42.1, 0.8), ('glitch', 43.0, 0.5), ('impact', 43.9, 0.8),
          ('whoosh', 44.6, 0.6), ('tick', 45.2, 0.5), ('tick', 45.5, 0.5), ('pop', 46.5, 0.5), ('rise', 47.3, 0.7), ('boom', 48.8, 0.8), ('sparkle', 48.9, 0.9), ('pop', 49.6, 0.5), ('whoosh', 50.1, 0.5), ('chime', 51.6, 0.5), ('pop', 53.2, 0.5)]
    return 56.0, ev


def cfg_isla(m):
    m.epic(0.0, 3.4)
    m.calm(3.4, 5.5)
    m.tense(5.5, 14.2)
    m.epic(14.2, 23.8)
    m.tense(23.8, 27.0)
    m.calm(27.0, 33.5)
    m.tense(33.5, 37.8, roots=(44, 44, 45, 43))
    m.epic(37.8, 47.6)
    m.calm(47.6, 50.7)
    m.outro(50.7, 57.0)
    ev = [('boom', 0.0, 1.0), ('wind', 0.0, 0.8), ('whoosh', 0.4, 0.8), ('impact', 1.0, 0.9), ('whoosh', 1.1, 0.7), ('impact', 2.5, 0.7), ('pop', 3.4, 0.5), ('pop', 5.5, 0.6), ('tick', 6.9, 0.6), ('tick', 7.7, 0.6), ('impact', 8.5, 0.8),
          ('pop', 9.4, 0.5), ('pop', 9.7, 0.5), ('pop', 10.0, 0.5), ('pop', 10.3, 0.5), ('glitch', 10.8, 0.8), ('whoosh', 11.0, 0.8), ('impact', 11.5, 0.7), ('pop', 12.5, 0.6), ('chime', 13.4, 0.5), ('boom', 14.3, 0.8), ('wind', 14.5, 0.5),
          ('chime', 16.6, 0.6), ('crack', 18.0, 0.7), ('impact', 18.5, 0.9), ('pop', 19.4, 0.5), ('whoosh', 20.7, 0.8), ('impact', 22.7, 1.0), ('heartbeat', 23.9, 0.6), ('glitch', 24.6, 0.6), ('impact', 25.0, 0.8), ('pop', 26.1, 0.5),
          ('sparkle', 27.0, 0.9), ('pop', 27.2, 0.5), ('pop', 27.4, 0.5), ('pop', 28.4, 0.6), ('crack', 30.5, 0.6), ('pop', 31.2, 0.5), ('tick', 31.6, 0.5), ('tick', 32.0, 0.5), ('chime', 32.9, 0.7), ('pop', 33.5, 0.6),
          ('rise', 35.4, 0.7), ('impact', 37.2, 0.7), ('chime', 37.8, 0.8), ('sparkle', 38.4, 0.7), ('glitch', 39.4, 0.5), ('pop', 40.6, 0.6), ('boom', 41.3, 1.0), ('crack', 41.5, 0.9), ('rumble', 41.4, 0.8), ('heartbeat', 42.8, 0.8),
          ('rise', 44.0, 0.6), ('sparkle', 44.9, 0.9), ('whoosh', 45.7, 0.6), ('chime', 46.8, 0.8), ('sparkle', 47.0, 0.7), ('chime', 48.9, 0.6), ('pop', 50.7, 0.6), ('pop', 51.9, 0.6), ('chime', 53.0, 0.5), ('pop', 54.6, 0.5)]
    return 57.0, ev


def cfg_mina(m):
    m.epic(0.0, 5.1)
    m.calm(5.1, 7.2)
    m.tense(7.2, 22.9)
    m.tense(22.9, 27.7, roots=(44, 44, 45, 43))
    m.epic(27.7, 39.1)
    m.calm(39.1, 42.5)
    m.epic(42.5, 46.6)
    m.outro(46.6, 54.0)
    ev = [('boom', 0.0, 1.0), ('crack', 0.0, 1.0), ('rumble', 0.1, 1.0), ('impact', 0.6, 0.9), ('whoosh', 1.3, 0.8), ('boom', 2.05, 1.0), ('crack', 2.1, 0.8), ('rise', 2.7, 0.6), ('impact', 3.75, 0.8),
          ('pop', 5.1, 0.5), ('heartbeat', 6.0, 0.7), ('glitch', 7.2, 0.7), ('pop', 7.2, 0.5), ('zap', 8.1, 0.5), ('chime', 8.9, 0.5), ('impact', 10.6, 0.7), ('whoosh', 11.6, 0.5), ('zap', 12.8, 0.8), ('sparkle', 13.0, 0.6),
          ('pop', 14.0, 0.5), ('chime', 15.6, 0.5), ('rise', 16.4, 0.6), ('impact', 17.3, 0.8), ('pop', 18.2, 0.6), ('pop', 18.5, 0.6), ('tick', 19.4, 0.6), ('tick', 19.8, 0.6), ('tick', 20.2, 0.6), ('tick', 20.6, 0.6),
          ('whoosh', 21.0, 0.5), ('impact', 21.9, 0.7), ('pop', 22.9, 0.5), ('rumble', 24.4, 0.7), ('impact', 25.4, 0.5), ('impact', 25.75, 0.5), ('impact', 26.1, 0.7), ('impact', 26.6, 0.5), ('rise', 27.7, 0.7),
          ('boom', 28.4, 1.0), ('crack', 28.45, 0.9), ('whoosh', 29.4, 0.6), ('chime', 30.2, 0.7), ('sparkle', 31.6, 0.8), ('impact', 31.6, 0.6), ('pop', 32.7, 0.5), ('whoosh', 34.4, 0.6), ('impact', 35.3, 0.7),
          ('rise', 36.9, 0.6), ('impact', 37.6, 0.8), ('sparkle', 38.1, 0.9), ('chime', 38.4, 0.7), ('pop', 39.1, 0.4), ('glitch', 40.1, 0.6), ('impact', 40.1, 0.6), ('pop', 41.3, 0.5), ('boom', 42.5, 1.0),
          ('whoosh', 42.9, 0.6), ('impact', 43.5, 0.7), ('heartbeat', 44.1, 0.8), ('pop', 45.3, 0.6), ('pop', 46.0, 0.6), ('chime', 46.6, 0.5), ('pop', 48.2, 0.5)]
    return 54.0, ev


def cfg_deriva(m):
    m.epic(0.0, 4.6)
    m.calm(4.6, 6.9)
    m.tense(6.9, 17.4)
    m.epic(17.4, 30.7)
    m.calm(30.7, 39.6)
    m.epic(39.6, 43.6)
    m.calm(43.6, 49.0)
    m.outro(49.0, 55.5)
    ev = [('boom', 0.0, 1.0), ('crack', 0.0, 0.9), ('rumble', 0.3, 0.8), ('wind', 0.6, 0.9), ('whoosh', 1.3, 0.9), ('zap', 1.9, 0.8), ('boom', 2.9, 0.7), ('tick', 3.4, 0.5), ('tick', 3.9, 0.5),
          ('rise', 4.6, 0.6), ('pop', 6.9, 0.5), ('wind', 8.6, 0.5), ('pop', 10.4, 0.5), ('impact', 11.2, 0.8), ('heartbeat', 11.7, 0.7), ('whoosh', 12.5, 0.5), ('impact', 13.9, 0.8),
          ('pop', 15.7, 0.5), ('chime', 17.5, 0.5), ('impact', 19.6, 0.7), ('glitch', 20.7, 0.5), ('whoosh', 21.6, 0.7), ('sparkle', 23.0, 0.7), ('pop', 24.4, 0.5), ('tick', 26.5, 0.5), ('tick', 26.8, 0.5),
          ('impact', 27.1, 0.7), ('rise', 27.7, 0.6), ('boom', 29.5, 0.8), ('pop', 30.7, 0.5), ('wind', 31.8, 0.6), ('boom', 33.4, 0.7), ('heartbeat', 34.0, 0.7), ('glitch', 34.9, 0.6),
          ('chime', 36.4, 0.5), ('sparkle', 38.4, 0.7), ('rise', 39.6, 0.8), ('tick', 40.0, 0.5), ('tick', 40.4, 0.5), ('impact', 40.9, 0.9), ('chime', 41.7, 0.8), ('sparkle', 42.8, 0.8),
          ('pop', 43.8, 0.4), ('boom', 44.7, 0.8), ('heartbeat', 45.4, 0.8), ('heartbeat', 46.6, 0.6), ('chime', 49.0, 0.5), ('pop', 51.0, 0.5)]
    return 55.5, ev


def cfg_selva(m):
    m.epic(0.0, 6.1)
    m.calm(6.1, 8.1)
    m.tense(8.1, 25.0)
    m.epic(25.0, 45.8)
    m.calm(45.8, 55.4)
    m.outro(55.4, 61.5)
    ev = [('zap', 0.0, 1.0), ('boom', 0.0, 0.9), ('crack', 0.5, 1.0), ('rumble', 0.4, 0.8), ('wind', 1.9, 0.9), ('whoosh', 1.9, 0.8), ('impact', 3.6, 1.0), ('sparkle', 3.9, 0.6), ('boom', 4.7, 0.7),
          ('rise', 6.1, 0.6), ('pop', 8.1, 0.5), ('whoosh', 9.9, 0.6), ('impact', 10.8, 0.7), ('wind', 12.3, 0.6), ('impact', 14.0, 0.7), ('pop', 14.5, 0.5), ('whoosh', 16.6, 0.5),
          ('glitch', 18.7, 0.5), ('rise', 19.8, 0.6), ('impact', 20.8, 0.7), ('boom', 24.1, 0.8), ('pop', 25.0, 0.5), ('heartbeat', 26.0, 0.6), ('chime', 26.8, 0.5), ('zap', 29.5, 0.8),
          ('boom', 29.7, 0.8), ('impact', 31.4, 0.6), ('pop', 32.8, 0.5), ('sparkle', 33.7, 0.6), ('pop', 34.5, 0.5), ('whoosh', 36.3, 0.5), ('sparkle', 36.9, 0.5), ('boom', 38.5, 0.9),
          ('heartbeat', 39.4, 0.8), ('glitch', 41.2, 0.6), ('pop', 41.4, 0.5), ('pop', 41.7, 0.5), ('pop', 42.0, 0.5), ('pop', 42.3, 0.5), ('rise', 42.8, 0.6), ('chime', 43.8, 0.7),
          ('sparkle', 44.6, 0.8), ('impact', 45.8, 0.5), ('chime', 47.0, 0.5), ('boom', 50.9, 0.8), ('sparkle', 52.8, 0.7), ('heartbeat', 53.6, 0.7), ('chime', 55.4, 0.5), ('pop', 57.0, 0.5)]
    return 61.5, ev


def cfg_oscuridad(m):
    m.tense(0.0, 6.3)
    m.calm(6.3, 8.2)
    m.tense(8.2, 26.9, roots=(44, 44, 45, 43))
    m.epic(26.9, 53.1)
    m.calm(53.1, 55.8)
    m.outro(55.8, 61.5)
    ev = [('zap', 0.0, 1.0), ('boom', 0.0, 0.8), ('crack', 0.5, 1.0), ('impact', 0.5, 0.9), ('whoosh', 1.1, 0.6), ('pop', 2.4, 0.5), ('heartbeat', 2.9, 0.7), ('rise', 4.0, 0.7),
          ('boom', 5.2, 0.8), ('glitch', 5.6, 0.6), ('rise', 6.3, 0.6), ('pop', 8.2, 0.5), ('whoosh', 10.6, 0.6), ('impact', 12.3, 0.7), ('heartbeat', 13.6, 0.7), ('pop', 14.9, 0.5),
          ('glitch', 15.8, 0.5), ('pop', 17.6, 0.4), ('impact', 18.5, 0.6), ('impact', 20.7, 0.8), ('sparkle', 21.9, 0.7), ('boom', 22.7, 0.9), ('chime', 23.5, 0.6), ('heartbeat', 24.9, 0.6),
          ('sparkle', 26.4, 0.7), ('pop', 26.9, 0.5), ('tick', 27.4, 0.6), ('tick', 27.9, 0.6), ('boom', 28.8, 0.7), ('wind', 31.3, 0.6), ('impact', 32.8, 0.6), ('impact', 33.6, 0.6),
          ('zap', 34.8, 0.6), ('tick', 35.6, 0.6), ('tick', 36.1, 0.6), ('tick', 36.6, 0.6), ('tick', 37.1, 0.6), ('impact', 37.6, 0.9), ('pop', 38.2, 0.5), ('rise', 41.2, 0.6),
          ('impact', 42.3, 0.7), ('chime', 44.6, 0.7), ('chime', 45.2, 0.7), ('whoosh', 46.0, 0.6), ('pop', 47.6, 0.6), ('boom', 49.2, 1.0), ('glitch', 51.4, 0.6), ('impact', 52.0, 0.7),
          ('heartbeat', 53.3, 0.8), ('heartbeat', 54.5, 0.7), ('chime', 55.8, 0.5), ('pop', 57.4, 0.5)]
    return 61.5, ev


def cfg_lago(m):
    m.tense(0.0, 5.4)
    m.calm(5.4, 11.2)
    m.tense(11.2, 35.3, roots=(44, 44, 45, 43))
    m.epic(35.3, 53.3)
    m.calm(53.3, 55.7)
    m.outro(55.7, 61.5)
    ev = [('boom', 0.0, 1.0), ('crack', 0.0, 1.0), ('crack', 0.5, 0.9), ('impact', 0.6, 0.9), ('whoosh', 1.7, 0.9), ('rumble', 1.9, 0.6), ('freeze', 2.6, 0.7), ('impact', 4.2, 0.8),
          ('rise', 5.4, 0.6), ('pop', 7.8, 0.4), ('impact', 9.2, 0.6), ('impact', 9.9, 0.7), ('impact', 10.7, 0.8), ('pop', 11.2, 0.5), ('heartbeat', 12.4, 0.7), ('wind', 13.7, 0.7),
          ('rumble', 16.6, 0.6), ('boom', 17.2, 0.8), ('glitch', 18.4, 0.6), ('chime', 19.1, 0.5), ('wind', 19.6, 0.4), ('pop', 21.3, 0.5), ('heartbeat', 23.2, 0.7), ('freeze', 24.0, 0.6),
          ('tick', 26.4, 0.6), ('tick', 26.9, 0.6), ('tick', 27.4, 0.6), ('whoosh', 27.9, 0.5), ('chime', 29.9, 0.5), ('whoosh', 31.2, 0.7), ('whoosh', 32.4, 0.6), ('crack', 33.8, 0.7),
          ('boom', 34.3, 1.0), ('crack', 34.35, 0.9), ('pop', 35.3, 0.5), ('heartbeat', 37.2, 0.7), ('heartbeat', 38.4, 0.5), ('rise', 39.1, 0.5), ('boom', 41.1, 0.7), ('freeze', 44.0, 0.6),
          ('impact', 45.1, 0.7), ('heartbeat', 46.2, 0.9), ('boom', 46.9, 0.9), ('freeze', 48.0, 0.6), ('impact', 50.1, 0.9), ('sparkle', 50.2, 0.6), ('chime', 52.2, 0.5),
          ('heartbeat', 54.2, 0.7), ('chime', 55.7, 0.5), ('pop', 57.3, 0.5)]
    return 61.5, ev


def cfg_meteorito(m):
    m.tense(0.0, 5.5)
    m.calm(5.5, 7.4)
    m.tense(7.4, 24.7, roots=(44, 44, 45, 43))
    m.epic(24.7, 53.9)
    m.calm(53.9, 55.4)
    m.outro(55.4, 61.5)
    ev = [('boom', 0.0, 1.0), ('whoosh', 0.0, 0.9), ('rumble', 0.3, 0.8), ('rise', 2.6, 0.6), ('impact', 4.0, 1.0), ('crack', 4.05, 0.9), ('sparkle', 4.2, 0.5),
          ('rise', 5.5, 0.6), ('pop', 7.4, 0.5), ('whoosh', 8.9, 0.7), ('impact', 10.9, 0.7), ('zap', 13.0, 0.6), ('boom', 15.85, 0.8), ('pop', 17.3, 0.5),
          ('boom', 18.95, 1.0), ('tick', 21.2, 0.6), ('tick', 21.7, 0.6), ('tick', 22.2, 0.6), ('whoosh', 23.1, 0.5), ('boom', 24.1, 0.9), ('pop', 24.8, 0.5),
          ('rise', 28.3, 0.6), ('impact', 29.4, 1.0), ('crack', 29.45, 0.9), ('crack', 29.8, 0.6), ('impact', 31.3, 0.6), ('heartbeat', 33.0, 0.6), ('freeze', 35.4, 0.6),
          ('whoosh', 36.4, 0.6), ('crack', 37.7, 0.7), ('pop', 38.5, 0.5), ('rumble', 40.5, 0.8), ('impact', 42.8, 0.6), ('boom', 43.4, 1.0), ('rumble', 43.5, 0.9),
          ('impact', 44.7, 0.6), ('impact', 44.9, 0.5), ('impact', 45.1, 0.5), ('heartbeat', 46.7, 0.7), ('chime', 49.1, 0.5), ('whoosh', 51.2, 0.6), ('glitch', 52.9, 0.6),
          ('heartbeat', 54.0, 0.7), ('chime', 55.4, 0.5), ('pop', 57.0, 0.5)]
    return 61.5, ev


def cfg_terremoto(m):
    m.tense(0.0, 2.6)
    m.calm(2.6, 4.2)
    m.tense(4.2, 24.5, roots=(44, 44, 45, 43))
    m.epic(24.5, 50.3)
    m.calm(50.3, 56.3)
    m.outro(56.3, 61.5)
    ev = [('boom', 0.0, 1.0), ('rumble', 0.0, 1.0), ('crack', 0.4, 0.7), ('rumble', 1.0, 0.9), ('crack', 2.1, 0.7), ('glitch', 2.2, 0.4),
          ('rise', 2.6, 0.6), ('pop', 4.2, 0.5), ('whoosh', 5.6, 0.6), ('whoosh', 9.0, 0.5), ('rumble', 12.0, 0.9), ('impact', 13.6, 0.8),
          ('tick', 15.0, 0.6), ('heartbeat', 16.5, 0.6), ('pop', 17.7, 0.5), ('rise', 19.2, 0.6), ('impact', 20.6, 0.7), ('boom', 23.0, 0.8),
          ('pop', 24.5, 0.5), ('crack', 27.0, 0.7), ('impact', 27.5, 0.6), ('freeze', 28.6, 0.5), ('chime', 30.2, 0.5), ('rumble', 32.5, 0.8),
          ('impact', 34.1, 0.7), ('pop', 35.3, 0.5), ('wind', 37.1, 0.6), ('glitch', 39.1, 0.5), ('crack', 42.5, 0.7), ('boom', 43.5, 0.7),
          ('whoosh', 46.6, 0.6), ('impact', 48.8, 0.6), ('heartbeat', 50.3, 0.7), ('rumble', 51.8, 0.9), ('tick', 53.5, 0.6), ('freeze', 54.5, 0.5),
          ('chime', 56.3, 0.5), ('pop', 58.0, 0.5)]
    return 61.5, ev


def cfg_incendio(m):
    m.tense(0.0, 4.4)
    m.calm(4.4, 6.4)
    m.tense(6.4, 28.2, roots=(44, 44, 45, 43))
    m.epic(28.2, 50.6)
    m.calm(50.6, 56.3)
    m.outro(56.3, 61.5)
    ev = [('boom', 0.0, 1.0), ('rumble', 0.0, 0.9), ('wind', 0.0, 0.6), ('whoosh', 1.2, 0.6), ('boom', 2.7, 0.8), ('crack', 3.0, 0.6), ('crack', 3.3, 0.5),
          ('rise', 4.4, 0.6), ('pop', 6.4, 0.5), ('whoosh', 8.0, 0.6), ('impact', 9.6, 0.7), ('rise', 12.0, 0.6), ('impact', 14.0, 0.7), ('pop', 14.6, 0.5),
          ('wind', 16.0, 0.7), ('sparkle', 17.8, 0.5), ('boom', 19.5, 0.8), ('heartbeat', 20.2, 0.6), ('pop', 21.8, 0.5), ('impact', 23.5, 0.7),
          ('heartbeat', 25.0, 0.6), ('freeze', 26.7, 0.6), ('pop', 28.2, 0.5), ('whoosh', 31.2, 0.6), ('chime', 34.5, 0.5), ('sparkle', 36.0, 0.4),
          ('rise', 37.5, 0.6), ('impact', 41.5, 0.7), ('rumble', 43.5, 0.8), ('boom', 46.6, 0.8), ('heartbeat', 48.5, 0.7), ('chime', 50.6, 0.5),
          ('glitch', 52.9, 0.6), ('impact', 54.5, 0.7), ('freeze', 55.2, 0.5), ('chime', 56.3, 0.5), ('pop', 58.0, 0.5)]
    return 61.5, ev


def cfg_tsunami(m):
    m.tense(0.0, 5.6)
    m.calm(5.6, 7.1)
    m.tense(7.1, 30.0, roots=(44, 44, 45, 43))
    m.epic(30.0, 54.9)
    m.calm(54.9, 55.9)
    m.outro(55.9, 61.5)
    ev = [('boom', 0.0, 1.0), ('rumble', 0.0, 0.9), ('wind', 0.0, 0.6), ('whoosh', 0.8, 0.6), ('sparkle', 2.2, 0.4), ('impact', 4.0, 0.8), ('rumble', 4.0, 0.7),
          ('tick', 4.6, 0.6), ('heartbeat', 5.0, 0.6), ('rise', 5.6, 0.6), ('pop', 7.1, 0.5), ('whoosh', 10.4, 0.6), ('whoosh', 12.2, 0.5), ('pop', 15.2, 0.5),
          ('rise', 16.6, 0.6), ('impact', 18.7, 0.8), ('wind', 20.6, 0.6), ('freeze', 22.4, 0.5), ('pop', 23.0, 0.5), ('rumble', 24.7, 0.9), ('boom', 27.0, 0.9),
          ('impact', 29.5, 0.7), ('pop', 30.0, 0.5), ('whoosh', 33.1, 0.6), ('chime', 35.4, 0.4), ('boom', 36.1, 0.8), ('heartbeat', 39.9, 0.7),
          ('sparkle', 43.9, 0.5), ('chime', 47.1, 0.5), ('whoosh', 48.0, 0.6), ('sparkle', 50.5, 0.6), ('heartbeat', 52.5, 0.7), ('freeze', 54.1, 0.5),
          ('chime', 55.9, 0.5), ('pop', 57.5, 0.5)]
    return 61.5, ev


def cfg_arenas(m):
    m.tense(0.0, 5.5)
    m.calm(5.5, 7.6)
    m.tense(7.6, 29.6, roots=(44, 44, 45, 43))
    m.calm(29.6, 42.0)
    m.epic(42.0, 53.8)
    m.calm(53.8, 56.2)
    m.outro(56.2, 61.5)
    ev = [('boom', 0.0, 0.9), ('rumble', 0.0, 0.8), ('whoosh', 0.6, 0.6), ('heartbeat', 2.0, 0.6), ('impact', 3.3, 0.5), ('wind', 4.6, 0.6),
          ('rise', 5.5, 0.6), ('pop', 7.6, 0.5), ('sparkle', 9.0, 0.4), ('rumble', 12.4, 0.7), ('glitch', 13.1, 0.5), ('pop', 15.0, 0.5),
          ('freeze', 17.9, 0.6), ('crack', 19.8, 0.6), ('pop', 20.4, 0.5), ('chime', 21.9, 0.4), ('tick', 26.7, 0.5), ('impact', 29.0, 0.8),
          ('chime', 29.6, 0.5), ('sparkle', 31.5, 0.5), ('pop', 35.7, 0.5), ('sparkle', 41.3, 0.6), ('boom', 42.2, 0.8), ('wind', 44.3, 0.6),
          ('heartbeat', 45.4, 0.7), ('rumble', 48.1, 0.8), ('heartbeat', 50.5, 0.7), ('wind', 52.0, 0.7), ('chime', 56.2, 0.5), ('pop', 57.6, 0.5)]
    return 61.5, ev


def cfg_avalancha(m):
    m.tense(0.0, 4.8)
    m.calm(4.8, 9.2)
    m.tense(9.2, 32.7, roots=(44, 44, 45, 43))
    m.epic(32.7, 54.3)
    m.calm(54.3, 55.8)
    m.outro(55.8, 61.5)
    ev = [('rumble', 0.0, 1.0), ('boom', 0.0, 0.9), ('wind', 0.0, 0.7), ('whoosh', 0.6, 0.6), ('impact', 1.7, 0.6), ('tick', 3.8, 0.6), ('heartbeat', 4.1, 0.6),
          ('rise', 4.8, 0.6), ('whoosh', 7.7, 0.6), ('pop', 9.2, 0.5), ('rumble', 9.9, 0.7), ('wind', 13.2, 0.6), ('pop', 17.0, 0.5), ('impact', 17.9, 0.9),
          ('rumble', 18.6, 0.8), ('whoosh', 19.4, 0.6), ('pop', 22.4, 0.5), ('freeze', 25.9, 0.7), ('crack', 26.0, 0.5), ('pop', 28.8, 0.5),
          ('heartbeat', 30.6, 0.6), ('heartbeat', 31.6, 0.7), ('rise', 32.7, 0.6), ('chime', 36.1, 0.5), ('tick', 37.0, 0.6), ('rumble', 42.4, 0.9),
          ('boom', 45.5, 0.9), ('sparkle', 48.6, 0.5), ('crack', 49.4, 0.8), ('impact', 50.8, 0.7), ('freeze', 53.0, 0.5), ('chime', 55.8, 0.5), ('pop', 57.6, 0.5)]
    return 61.5, ev


def cfg_rayo(m):
    m.tense(0.0, 3.7)
    m.calm(3.7, 9.6)
    m.tense(9.6, 37.1, roots=(44, 44, 45, 43))
    m.epic(37.1, 53.9)
    m.calm(53.9, 55.6)
    m.outro(55.6, 62.0)
    ev = [('zap', 0.0, 0.9), ('boom', 0.0, 1.0), ('crack', 0.05, 0.7), ('glitch', 0.6, 0.5), ('rumble', 0.8, 0.6), ('zap', 1.3, 0.6), ('whoosh', 2.3, 0.5),
          ('heartbeat', 3.0, 0.6), ('rise', 3.7, 0.6), ('zap', 6.2, 0.5), ('zap', 6.5, 0.4), ('zap', 6.8, 0.4), ('impact', 9.0, 0.7), ('pop', 9.6, 0.5),
          ('sparkle', 11.7, 0.5), ('freeze', 14.7, 0.5), ('pop', 17.6, 0.5), ('zap', 19.2, 0.8), ('zap', 20.7, 0.7), ('heartbeat', 22.6, 0.7),
          ('heartbeat', 23.3, 0.6), ('pop', 24.6, 0.5), ('boom', 27.7, 1.0), ('rumble', 28.6, 0.8), ('whoosh', 29.5, 0.6), ('pop', 31.1, 0.5),
          ('sparkle', 33.5, 0.6), ('chime', 36.2, 0.4), ('rise', 37.1, 0.6), ('zap', 44.1, 0.5), ('zap', 45.5, 0.5), ('zap', 47.0, 0.5),
          ('sparkle', 47.9, 0.6), ('rumble', 49.2, 0.7), ('zap', 50.6, 0.8), ('boom', 50.7, 0.9), ('freeze', 52.6, 0.5), ('chime', 55.6, 0.5), ('pop', 57.5, 0.5)]
    return 62.0, ev


def cfg_tornado(m):
    m.tense(0.0, 3.5)
    m.calm(3.5, 9.5)
    m.tense(9.5, 34.5, roots=(44, 44, 45, 43))
    m.epic(34.5, 51.7)
    m.calm(51.7, 53.4)
    m.outro(53.4, 61.0)
    ev = [('whoosh', 0.0, 0.8), ('impact', 0.0, 0.6), ('wind', 0.0, 0.6), ('glitch', 0.6, 0.5), ('crack', 0.8, 0.5), ('whoosh', 1.4, 0.6), ('impact', 2.4, 0.5),
          ('rise', 3.5, 0.6), ('whoosh', 5.1, 0.5), ('wind', 8.4, 0.6), ('pop', 9.5, 0.5), ('freeze', 10.9, 0.6), ('heartbeat', 13.7, 0.5),
          ('pop', 15.8, 0.5), ('wind', 16.5, 0.6), ('rise', 19.0, 0.5), ('impact', 20.2, 0.8), ('pop', 23.6, 0.5), ('whoosh', 26.0, 0.6),
          ('crack', 27.5, 0.9), ('impact', 27.6, 0.6), ('wind', 29.0, 0.5), ('pop', 30.3, 0.5), ('whoosh', 32.5, 0.6), ('impact', 34.2, 0.7),
          ('rise', 36.6, 0.6), ('sparkle', 41.1, 0.6), ('heartbeat', 43.3, 0.5), ('heartbeat', 44.3, 0.5), ('rumble', 47.3, 0.6),
          ('freeze', 49.1, 0.6), ('chime', 53.4, 0.5), ('pop', 55.0, 0.5)]
    return 61.0, ev


def cfg_neutrones(m):
    m.tense(0.0, 4.0)
    m.calm(4.0, 13.8)
    m.tense(13.8, 34.7, roots=(44, 44, 45, 43))
    m.epic(34.7, 51.2)
    m.outro(51.2, 60.0)
    ev = [('whoosh', 0.0, 0.8), ('impact', 0.0, 0.6), ('glitch', 0.6, 0.5), ('impact', 1.9, 0.6), ('whoosh', 4.0, 0.6), ('impact', 7.9, 0.8),
          ('pop', 13.8, 0.5), ('glitch', 18.3, 0.5), ('freeze', 20.0, 0.6), ('pop', 21.15, 0.5), ('rise', 23.0, 0.6), ('pop', 26.1, 0.5),
          ('impact', 28.1, 0.6), ('impact', 32.1, 0.9), ('pop', 34.7, 0.5), ('rise', 40.0, 0.6), ('impact', 43.9, 0.9), ('sparkle', 45.0, 0.6),
          ('sparkle', 47.0, 0.6), ('heartbeat', 49.0, 0.5), ('chime', 52.5, 0.5), ('pop', 54.0, 0.5)]
    return 60.0, ev


def cfg_dentrosol(m):
    m.tense(0.0, 3.0)
    m.calm(3.0, 8.1)
    m.tense(8.1, 27.5, roots=(44, 44, 45, 43))
    m.epic(27.5, 44.2)
    m.calm(44.2, 51.6)
    m.outro(51.6, 61.0)
    ev = [('whoosh', 0.0, 0.8), ('impact', 0.0, 0.6), ('glitch', 0.6, 0.5), ('freeze', 1.2, 0.6), ('whoosh', 1.8, 0.6), ('rise', 4.6, 0.6),
          ('pop', 8.1, 0.5), ('impact', 15.3, 0.6), ('scratch', 17.0, 0.5), ('pop', 18.8, 0.5), ('sparkle', 20.0, 0.6), ('rise', 23.0, 0.6),
          ('pop', 27.5, 0.5), ('impact', 35.0, 0.8), ('pop', 36.1, 0.5), ('impact', 37.4, 0.6), ('rise', 42.0, 0.6), ('heartbeat', 44.3, 0.5),
          ('heartbeat', 45.3, 0.5), ('freeze', 48.5, 0.7), ('chime', 51.6, 0.5), ('pop', 53.0, 0.5)]
    return 61.0, ev


def cfg_negro(m):
    m.tense(0.0, 3.5)
    m.calm(3.5, 15.0)
    m.tense(15.0, 32.6, roots=(44, 44, 45, 43))
    m.epic(32.6, 45.5)
    m.outro(45.5, 55.0)
    ev = [('whoosh', 0.0, 0.8), ('impact', 0.0, 0.6), ('glitch', 0.6, 0.5), ('freeze', 1.2, 0.6), ('whoosh', 1.8, 0.6), ('rise', 6.4, 0.6),
          ('pop', 8.4, 0.5), ('heartbeat', 12.2, 0.5), ('heartbeat', 13.2, 0.5), ('pop', 14.9, 0.5), ('rise', 18.3, 0.6), ('impact', 20.1, 0.7),
          ('pop', 21.2, 0.5), ('rise', 24.0, 0.6), ('scratch', 27.8, 0.5), ('impact', 30.5, 0.8), ('sparkle', 36.1, 0.6), ('freeze', 41.6, 0.7),
          ('chime', 45.6, 0.5), ('pop', 47.1, 0.5)]
    return 55.0, ev


def cfg_muralla2(m):
    ws = json.load(open('src/videos/muralla2/words.json'))
    def ex(word, n=1):
        c = 0
        for w in ws:
            if w['text'] == word:
                c += 1
                if c == n:
                    return w['start_ms'] / 1000
        raise KeyError(word)
    dur = round(ws[-1]['end_ms'] / 1000 + 2.4, 1)
    m.beat = 60 / 118
    bouncy(m, 0.0, dur)
    w = ex('And', 1)
    ev = [('whoosh', 0.0, 0.5), ('swell', 0.05, 0.6), ('chime', ex('staircase'), 0.7), ('sparkle', ex('gold.'), 0.6),
          ('tick', ex('one', 1), 0.5), ('tick', ex('ten'), 0.5), ('rise', ex('a', 3), 0.5), ('whoosh', ex('Above'), 0.5), ('sparkle', ex('telescope'), 0.4),
          ('thud', ex('Thud.', 1), 0.9), ('whoosh', ex('A', 1), 0.4), ('thud', ex('A', 1) + 0.5, 0.6), ('thud', ex('Thud.', 2), 0.9), ('whoosh', ex('A', 2), 0.4), ('thud', ex('A', 2) + 0.45, 0.6),
          ('screech', ex("I'm"), 0.3), ('freeze', ex('wall.'), 0.5), ('scratch', ex('50'), 0.5), ('rumble', ex('started'), 0.4), ('coin', ex('rich,'), 0.5),
          ('pop', ex('photo.'), 0.4), ('ding', ex('Rosa.'), 0.6), ('wind', ex('The', 1), 0.4), ('heartbeat', ex('Every'), 0.4), ('heartbeat', ex('Because'), 0.5),
          ('whoosh', ex('ran'), 0.5), ('tick', ex('Day', 1), 0.6), ('pop', ex('Nobody'), 0.5), ('tick', ex('Day', 2), 0.6), ('crack', ex('broke.'), 0.8),
          ('tick', ex('Day', 3), 0.6), ('rumble', ex('pushed.'), 0.5), ('freeze', ex('Nothing.'), 0.4),
          ('thud', ex('Thud.', 3), 1.0), ('thud', ex('Thud.', 4), 1.0), ('thud', ex('Thud.', 5), 1.0),
          ('crack', w + 0.3, 0.9), ('rumble', w + 0.35, 1.0), ('boom', w + 0.45, 0.9), ('impact', w + 0.8, 0.7),
          ('swell', ex('But'), 0.6), ('sparkle', ex('golden'), 0.6), ('chime', ex('blanket.', 2), 0.5), ('glass', ex('dropped') + 0.35, 0.5),
          ('swell', ex('In', 2), 0.6), ('chime', ex('Not'), 0.8)]
    return dur, ev


def whistle():
    # silbato de tren de vapor: dos pitidos (chu, chu)
    out = np.zeros(int(SR * 1.3))
    for a, d in ((0.0, 0.28), (0.36, 0.75)):
        t = t_(d)
        s = sum(np.sin(2 * np.pi * f * (1 - 0.04 * np.exp(-t * 18)) * t + i) for i, f in enumerate((587, 740, 880))) / 3
        s = s + lowpass(noise(d), 0.5) * 0.25
        add(out, s * env(len(t), 0.03, 0.15), a, 0.8)
    return out


def chug():
    # vapor: chu-chu-chu-chu
    out = np.zeros(int(SR * 1.6))
    for i in range(8):
        d = 0.14
        t = t_(d)
        add(out, lowpass(noise(d), 0.35) * np.exp(-t * 22) * (1.0 if i % 2 == 0 else 0.6), i * 0.17, 1.2)
    return out


SFX['whistle'] = whistle
SFX['chug'] = chug


def cfg_hachiko(m):
    ws = json.load(open('src/videos/hachiko/words.json'))
    def at(x, n=1):
        c = 0
        for w in ws:
            if ''.join(ch for ch in w['text'].lower() if ch.isalnum()) == x:
                c += 1
                if c == n:
                    return w['start_ms'] / 1000
        raise KeyError(x)
    dur = np.ceil((ws[-1]['end_ms'] / 1000 + 2.8) * 10) / 10
    m.beat = 60 / 118
    sad = (76, 74, 72, 71, 69, 71, 72, 74, 72, 69, 67, 69)
    warm = (72, 76, 79, 76, 74, 77, 81, 77, 72, 76, 79, 84)
    menos, le4, noche, hoy, fin = at('menos'), at('le', 4), at('una', 5), at('hoy'), at('chuchú', 5)
    bouncy(m, 0.0, at('tokio') - 0.2, minor=True)
    bouncy(m, at('tokio') - 0.2, menos - 0.1)
    m.musicbox(menos + 0.2, at('1'), seq=sad, step=0.55)
    m.calm(menos + 0.2, at('1'), notes=(57, 60, 64))
    bouncy(m, at('1'), at('y', 6), minor=True)
    bouncy(m, at('y', 6), noche - 0.2)
    m.musicbox(noche, hoy, seq=sad, step=0.6)
    m.calm(noche, hoy, notes=(57, 60, 64))
    m.musicbox(hoy, fin, seq=warm, step=0.5)
    m.calm(hoy, fin, notes=(60, 64, 67))
    bouncy(m, fin, dur)
    ev = [('whistle', 0.0, 0.7), ('impact', 0.0, 0.6), ('chug', 0.1, 0.6), ('wind', 1.6, 0.3), ('pop', at('casi'), 0.5), ('thud', at('10'), 0.6), ('thud', at('es'), 0.6)]
    for n in range(1, 6):
        ev += [('whistle', at('chuchú', n), 0.75), ('chug', at('chuchú', n), 0.7)]
    ev += [('chime', at('tokio'), 0.4), ('pop', at('cachorro'), 0.7), ('sparkle', at('meses'), 0.4), ('chime', at('hachi'), 0.5), ('bark', at('igual'), 0.5), ('bark', at('estaba') + 0.1, 0.5),
           ('heartbeat', at('21'), 0.6), ('impact', menos, 0.6), ('wind', menos + 0.2, 0.4), ('heartbeat', at('muerto', 2), 0.6), ('whoosh', at('y', 4), 0.5),
           ('thud', at('patadas'), 0.6), ('swell', at('tiraban') - 0.9, 0.4), ('scratch', at('pintaban'), 0.4), ('whoosh', at('hasta', 3), 0.6), ('sparkle', at('famoso'), 0.6),
           ('pop', at('traían'), 0.5), ('chime', at('hicieron'), 0.5), ('wind', noche, 0.4), ('wind', at('recorrió'), 0.3), ('thud', at('10', 2), 0.5), ('chime', at('15'), 0.5),
           ('sparkle', hoy, 0.4), ('whoosh', at('hizo', 2), 0.6), ('chime', at('estatua', 3), 0.5), ('bark', at('sí') + 0.1, 0.7), ('sparkle', at('sí') + 0.2, 0.7), ('ding', at('él', 5) + 0.7, 0.5)]
    return dur, ev


def cfg_togo(m):
    ws = json.load(open('src/videos/togo/words.json'))
    def at(x, n=1):
        c = 0
        for w in ws:
            if ''.join(ch for ch in w['text'].lower() if ch.isalnum()) == x:
                c += 1
                if c == n:
                    return w['start_ms'] / 1000
        raise KeyError(x)
    dur = np.ceil((ws[-1]['end_ms'] / 1000 + 2.8) * 10) / 10
    m.beat = 60 / 122
    bouncy(m, 0.0, at('alaska'), minor=True)
    bouncy(m, at('alaska'), at('enero'))
    bouncy(m, at('enero'), at('el', 6), minor=True)
    bouncy(m, at('el', 6), at('y', 10))
    m.musicbox(at('y', 10), at('en', 7), seq=(76, 74, 72, 71, 69, 71, 72, 74, 72, 69, 67, 69), step=0.5)
    m.calm(at('y', 10), at('en', 7), notes=(57, 60, 64))
    bouncy(m, at('en', 7), dur)
    ev = [('impact', 0.0, 0.7), ('bark', 0.1, 0.6), ('wind', 0.0, 0.5), ('pop', at('pueblo'), 0.5), ('thud', at('otro'), 0.5)]
    for n in range(1, 5):
        ev += [('bark', at('guauguau', n) + 0.05, 0.55)]
    ev += [('chime', at('alaska'), 0.4), ('wind', at('alaska'), 0.25), ('heartbeat', at('enfermo'), 0.4), ('thud', at('regaló'), 0.5), ('glass', at('atravesó') - 0.25, 0.9), ('impact', at('atravesó') - 0.25, 0.5), ('whoosh', at('volvió'), 0.5),
           ('whoosh', at('escapó'), 0.6), ('pop', at('arnés'), 0.6), ('sparkle', at('primero'), 0.5), ('wind', at('enero'), 0.5), ('heartbeat', at('morir'), 0.6),
           ('thud', at('no', 2), 0.6), ('thud', at('no', 3), 0.6), ('thud', at('los', 2), 0.6), ('swell', at('solo', 2), 0.4), ('chime', at('perros'), 0.4), ('pop', at('20'), 0.5), ('whoosh', at('carrera'), 0.5),
           ('pop', at('50'), 0.5), ('swell', at('420') - 0.2, 0.5), ('sparkle', at('420') + 0.9, 0.6), ('ding', at('abuelo'), 0.5), ('wind', at('para', 3), 0.5), ('wind', at('34'), 0.6), ('crack', at('hielo'), 0.7), ('crack', at('romperse'), 0.9),
           ('wind', at('su', 3), 0.7), ('sparkle', at('sacó'), 0.5), ('chime', at('balto'), 0.5), ('scratch', at('periódicos'), 0.4), ('chime', at('estatua', 2), 0.4), ('wind', at('casi'), 0.3),
           ('sparkle', at('mejor'), 0.4), ('whoosh', at('pasar'), 0.4), ('whoosh', at('puso', 2), 0.6), ('sparkle', at('estatua', 3), 0.6), ('chime', at('togo', 6), 0.5), ('whoosh', at('el', 9), 0.4), ('sparkle', at('casa', 2), 0.7), ('ding', at('casa', 2) + 0.7, 0.5)]
    return dur, ev


CFG = {
    'ascensor': cfg_ascensor, 'hundido': cfg_hundido, 'isla': cfg_isla, 'togo': cfg_togo, 'hachiko': cfg_hachiko,'mina': cfg_mina, 'deriva': cfg_deriva, 'selva': cfg_selva, 'oscuridad': cfg_oscuridad, 'lago': cfg_lago, 'meteorito': cfg_meteorito, 'terremoto': cfg_terremoto, 'incendio': cfg_incendio, 'tsunami': cfg_tsunami, 'arenas': cfg_arenas, 'avalancha': cfg_avalancha, 'rayo': cfg_rayo, 'tornado': cfg_tornado, 'murallaes2': cfg_muralla2, 'muralla2': cfg_muralla2, 'neutrones': cfg_neutrones, 'gtatrucos6': cfg_gtatrucos6, 'dentrosol': cfg_dentrosol, 'negro': cfg_negro, 'gtatrucos5': cfg_gtatrucos5, 'murallaes': cfg_muralla, 'muralla': cfg_muralla, 'saltar': cfg_saltar, 'pueblo': cfg_pueblo, 'puebloen': cfg_puebloen, 'gatita1': cfg_gatita1, 'gatita': cfg_gatita, 'nevera': cfg_nevera, 'obbyen': cfg_obbyen, 'gtasecretos2': cfg_gtasecretos2, 'mini': cfg_mini, 'cumple': cfg_cumple, 'sahara': cfg_sahara, 'obby': cfg_obby, 'gtatrucos4': cfg_gtatrucos4, 'everest': cfg_everest, 'huracan': cfg_huracan, 'gtatrucos3': cfg_gtatrucos3, 'gtasecretos': cfg_gtasecretos, 'gtasecretosen': cfg_gtasecretosen, 'gtarico': cfg_gtarico, 'antartida': cfg_antartida, 'jupiter': cfg_jupiter, 'gtatrucos2': cfg_gtatrucos2, 'venus': cfg_venus, 'gtareal': cfg_gtareal, 'gtatrucos': cfg_gtatrucos, 'gtatipsen': cfg_gtatipsen, 'gtaleaken': cfg_gtaleaken, 'gtahoyen': cfg_gtahoyen, 'gtaflorida': cfg_gtaflorida, 'gtaeggs': cfg_gtaeggs, 'gtaleak': cfg_gtaleak, 'gtahoy': cfg_gtahoy, 'congela': cfg_congela, 'avion': cfg_avion, 'rueda': cfg_rueda, 'inventa': cfg_inventa, 'gta19': cfg_gta19, 'anios': cfg_anios, 'volcan': cfg_volcan, 'marte': cfg_marte, 'salto': cfg_salto, 'mar': cfg_mar, 'rapido': cfg_rapido, 'limites': cfg_limites, 'agua': cfg_agua, 'espacio': cfg_espacio, 'tiempo': cfg_tiempo, 'insomnio': cfg_insomnio, 'presente': cfg_presente, 'oceanos': cfg_oceanos, 'nombre': cfg_nombre, 'nivel0largo': cfg_nivel0largo, 'doble': cfg_doble, 'luna': cfg_luna, 'fuerte': cfg_fuerte, 'nivel0': cfg_nivel0, 'futuro': cfg_futuro, 'gta6': cfg_gta6, 'agujero': cfg_agujero, 'parpadeo': cfg_parpadeo, 'sol': cfg_sol, 'duplicar': cfg_duplicar, 'largo1': cfg_largo1, 'mentiras': cfg_mentiras, 'reflejo': cfg_reflejo, 'mentes': cfg_mentes, 'tierra': cfg_tierra}


def read_wav(p):
    with wave.open(p) as w:
        a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768
        if w.getnchannels() == 2:
            a = a.reshape(-1, 2).mean(1)
    return a


def main(name):
    raw = f'assets/{name}/voz_raw.wav' if name != 'mentiras' else 'assets/mentiras_voz_raw.wav'
    tmp = f'/tmp/voz_{name}_48k.wav'
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', raw, '-ar', str(SR), '-ac', '1', '-af',
                    'highpass=f=70,acompressor=threshold=-18dB:ratio=3:attack=5:release=80', tmp], check=True)
    # duracion primero (la configuracion la devuelve)
    m = Music(int(SR * 900))
    dur, events = CFG[name](m)
    N = int(SR * dur)
    music = m.b[:N]
    sfx = np.zeros(N)
    for nm, at, g in events:
        add(sfx, SFX[nm](), at, g)

    voice = np.zeros(N)
    add(voice, read_wav(tmp), 0.0)
    words = json.load(open(f'src/videos/{name}/words.json'))
    duck = np.ones(N)
    for w in words:
        duck[int(w['start_ms'] / 1000 * SR): int((w['end_ms'] / 1000 + 0.15) * SR)] = 0.45
    duck = lowpass(duck, 0.0008)

    nz = lambda x: x / (np.max(np.abs(x)) + 1e-9)
    mg, dk = {'saltar': (0.42, 0.62), 'hachiko': (0.5, 0.6), 'togo': (0.5, 0.6), 'muralla2': (0.8, 0.85), 'murallaes2': (0.8, 0.85)}.get(name, (0.32, 0.45))
    nomus = bool(os.environ.get('NOMUSIC'))  # version sin musica (para poner la musica en la app de YouTube)
    if nomus:
        mg = 0.0
    duck = 1 - (1 - duck) * (1 - dk) / 0.55
    mix = nz(voice) * 0.95 + nz(music) * mg * duck + nz(sfx) * 0.45
    mix /= np.max(np.abs(mix)) / 0.95
    pre = f'/tmp/mezcla_{name}.wav'
    with wave.open(pre, 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((mix * 32767).astype(np.int16).tobytes())
    os.makedirs(f'public/{name}', exist_ok=True)
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', pre, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', str(SR),
                    f'public/{name}/mezcla_sinmusica.wav' if nomus else f'public/{name}/mezcla.wav'], check=True)
    print(name, 'ok', dur, 's')


if __name__ == '__main__':
    main(sys.argv[1])
