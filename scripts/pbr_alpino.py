"""Hornea texturas PBR repetibles (sin costuras) para el alpinismo: albedo, normal y ORM (oclusion, rugosidad, altura)."""
import numpy as np, os
from PIL import Image
N = 1024; OUT = 'public/alpino/pbr'; os.makedirs(OUT, exist_ok=True); R = np.random.default_rng(12)
fx = np.fft.fftfreq(N) * N; KX, KY = np.meshgrid(fx, fx); K = np.hypot(KX, KY); K[0, 0] = 1
Y, X = np.mgrid[0:N, 0:N] / N
def z(a): return (a - a.mean()) / a.std()
def u(a): lo, hi = np.percentile(a, [0.5, 99.5]); return np.clip((a - lo) / (hi - lo), 0, 1)
def filt(F): return z(np.fft.ifft2(np.fft.fft2(R.standard_normal((N, N))) * F).real)
def fbm(b=1.8, lo=1, hi=400, sx=1, sy=1):
    k = np.hypot(KX * sx, KY * sy); k[0, 0] = 1; F = k ** (-b / 2 - 0.5) * (k >= lo) * np.exp(-(k / hi) ** 2); F[0, 0] = 0; return filt(F)
def blur(a, s): return np.fft.ifft2(np.fft.fft2(a) * np.exp(-2 * (np.pi * K * s / N) ** 2)).real
def warp(a, d, amt):
    i = (np.arange(N)[:, None] + d[0] * amt).astype(int) % N; j = (np.arange(N)[None] + d[1] * amt).astype(int) % N; return a[i, j]
def worley(n):
    p = R.random((n, 2)); f1 = np.full((N, N), 9.0); f2 = f1.copy(); c = np.zeros((N, N))
    for i, (a, b) in enumerate(p):
        dx = np.abs(X - a); dy = np.abs(Y - b); d = np.hypot(np.minimum(dx, 1 - dx), np.minimum(dy, 1 - dy)); m = d < f1
        f2 = np.where(m, f1, np.minimum(f2, d)); f1 = np.where(m, d, f1); c[m] = R.random()
    return f1, f2, c
def save(name, alb, h, rough, st, ao_s=0.5):
    gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * st; gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * st
    n = np.stack([-gx, gy, np.ones_like(h)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True)
    ao = np.ones_like(h)
    for s in (3, 9, 24): ao -= ao_s * np.clip(blur(h, s) - h, 0, None) * 1.6
    if alb.ndim == 2: alb = np.repeat(alb[..., None], 3, -1)
    alb = alb / alb.mean() * 0.5  # lineal, media 0.5: el material lo multiplica por 2
    f = lambda a: Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))
    f(alb).save(f'{OUT}/{name}_albedo.png'); f(n * 0.5 + 0.5).save(f'{OUT}/{name}_normal.png'); f(np.stack([np.clip(ao, 0.15, 1), np.clip(rough, 0.04, 1), u(h)], -1)).save(f'{OUT}/{name}_orm.png')
    return alb, n, ao
# NIEVE: costra partida por el viento, grumos sueltos, hoyuelos y grano de cristales (isotropa: nada de 'moqueta')
def grumos(n, r0, r1):
    o = np.zeros((N, N)); P = R.random((n, 2)) * N; rr = r0 + (r1 - r0) * R.random(n) ** 3
    for (cx, cy), r in zip(P, rr):
        k = int(r * 1.6) + 2; j = np.arange(int(cy) - k, int(cy) + k + 1); i = np.arange(int(cx) - k, int(cx) + k + 1); a, b, t = R.random() * .8 + .7, R.random() * .8 + .7, R.random() * 3.14
        dx, dy = i[None] - cx, j[:, None] - cy; q = np.hypot((dx * np.cos(t) + dy * np.sin(t)) * a, (dy * np.cos(t) - dx * np.sin(t)) * b) / r; v = np.sqrt(np.clip(1 - q * q, 0, 1)) * r / r1
        o[np.ix_(j % N, i % N)] = np.maximum(o[np.ix_(j % N, i % N)], v)
    return o
soft = u(fbm(2.6, 1, 60)); lump = u(fbm(1.7, 9, 120)); grain = fbm(0.1, 110, 500); d = (fbm(2.4, 2, 50), fbm(2.4, 2, 50)); f1, f2, c = worley(60); pl = warp(c, d, 26); ed = warp(f2 - f1, d, 26)
crust = np.clip((soft - .52) * 5, 0, 1) * (0.55 + 0.45 * pl) * np.clip(ed / .012, .35, 1); cr = grumos(2600, 2, 15) * np.clip(1.5 - crust * 1.6, .15, 1); pit = np.clip(-fbm(1.6, 14, 90) - 1.1, 0, 1)
h = soft * .42 + blur(crust, 1.2) * .16 + lump * .13 + blur(cr, .7) * .13 - pit * .05 + grain * .009
spark = R.random((N, N)) > 0.9965
a = save('nieve', np.stack([0.90 + 0.07 * u(h) + grain * 0.014, 0.93 + 0.05 * u(h) + grain * 0.013, 0.975 + 0.02 * u(h) + grain * 0.01], -1), h, np.where(spark, 0.12, 0.58 + 0.2 * (1 - crust) + 0.04 * grain), 17, 1.0)
# ROCA: granito fracturado en facetas inclinadas, diaclasas en dos direcciones, grano de cristales y chorreones
def facetas(n, tilt, sx=1., sy=1.):
    p = R.random((n, 2)); g = R.standard_normal((n, 2)) * tilt; o0 = R.random(n); best = np.full((N, N), 9.); sec = best.copy(); h = np.zeros((N, N))
    for (a, b), t, o in zip(p, g, o0):
        dx = (X - a + .5) % 1 - .5; dy = (Y - b + .5) % 1 - .5; q = np.hypot(dx * sx, dy * sy); m = q < best; sec = np.where(m, best, np.minimum(sec, q)); best = np.where(m, q, best); h = np.where(m, o + dx * t[0] + dy * t[1], h)
    return h, sec - best
d = (fbm(2.2, 2, 120), fbm(2.2, 2, 120)); F1, E1 = facetas(34, 3.2, 1, 2.1); F2, E2 = facetas(210, 7, 1.8, 1); F3, E3 = facetas(700, 12); F1, E1 = warp(F1, d, 20), warp(E1, d, 20); F2, E2 = warp(F2, d, 11), warp(E2, d, 11); F3 = warp(F3, d, 6)
rug = fbm(1.9, 4, 420); fine = fbm(.7, 60, 480); grano = warp(worley(3500)[2], (fine, np.roll(fine, 9, 1)), 1.5); veta = np.exp(-(np.abs(warp(fbm(2.8, 1, 24), d, 14)) / .035) ** 2)
h = F1 * .34 + F2 * .15 + F3 * .055 + rug * .05 + fine * .010 - .05 * np.exp(-E1 / .004) - .02 * np.exp(-E2 / .003); h = blur(h, .8)
lich = np.clip((fbm(1.6, 5, 300) - 1.35) * 2.2, 0, 1)[..., None]; cho = u(warp(fbm(2., 2, 200, 1, .14), d, 6))
tone = .30 + .085 * F2 + .06 * F1 + .045 * rug + .10 * (u(h) - .5) + .12 * (grano > .80) - .15 * (grano < .14) + .02 * fine - .10 * np.clip(cho - .55, 0, 1) * 2; tone = np.clip(tone + .13 * veta * (E1 > .01), .06, 1)
tone = tone[..., None] * (np.array([1.03, 1.0, .965]) + (u(fbm(2.4, 1, 30)) - .5)[..., None] * np.array([.16, .02, -.14])); tone = tone * (1 - .5 * np.exp(-E1 / .003))[..., None]; tone = tone * (1 - lich * .5) + lich * .5 * np.array([.42, .41, .34])
b = save('roca', tone, h, .80 + .05 * rug - .30 * (grano > .93) - .10 * np.clip(cho - .6, 0, 1), 26, .9)
# CORCHO: granulos prensados con poros oscuros
g1, g2, c = worley(900); w = (fbm(1.5, 10, 200), fbm(1.5, 10, 200)); e = warp(g2 - g1, w, 5); c = warp(c, w, 5); po = np.clip(fbm(1.2, 25, 160) - 1.5, 0, 1); h = c * .16 + np.clip(e / .010, 0, 1) * .22 + .03 * fbm(1, 30, 400) - po * .5
save('corcho', (.40 + .20 * c + .10 * np.clip(e / .010, 0, 1) + .02 * fbm(1, 40, 400) - .32 * po)[..., None] * np.array([1.05, 1., .93]), h, .82 + .1 * (1 - c), 12, 1.)
# AGUJAS: manojos finos alargados
s1 = u(warp(fbm(0.7, 20, 330, 5, 0.6), (fbm(2.4, 2, 30), fbm(2.4, 2, 30)), 14)); s2 = u(fbm(0.7, 16, 300, 0.7, 4)); m = u(fbm(2, 3, 30)); h = np.maximum(s1 * (0.5 + m * 0.5), s2 * (1 - m * 0.5))
save('agujas', np.stack([0.18 + 0.55 * h ** 2, 0.22 + 0.62 * h ** 2, 0.2 + 0.5 * h ** 2], -1), h, 0.62 + 0.25 * (1 - h), 7, 1.0)
# TELA tecnica: ripstop con hilos cruzados
T = 128; wa = np.abs(np.sin(np.pi * X * T)); wb = np.abs(np.sin(np.pi * Y * T)); ch = ((np.floor(X * T) + np.floor(Y * T)) % 2)
rs = np.maximum(np.clip(1 - np.abs(((X * 16) % 1) - 0.5) * 18, 0, 1), np.clip(1 - np.abs(((Y * 16) % 1) - 0.5) * 18, 0, 1)); h = np.where(ch > 0, wa, wb) * 0.3 + rs * 0.35 + u(fbm(2.4, 2, 30)) * 0.8
c = save('tela', 0.45 + 0.12 * np.where(ch > 0, wa, wb) + 0.06 * u(fbm(2, 2, 60)) + 0.04 * rs, h, 0.72 + 0.12 * (1 - np.where(ch > 0, wa, wb)), 5, 0.5)
# CUERO: poro fino con pliegues
q = fbm(0.6, 40, 170); cr = np.abs(warp(fbm(1.8, 5, 60), (fbm(2.4, 2, 30), fbm(2.4, 2, 30)), 10)); po = np.clip(1 - np.abs(q) * 2.2, 0, 1); lin = np.clip(1 - cr / 0.07, 0, 1); us = u(fbm(2.2, 1, 40))
h = 0.5 - po * 0.10 - lin * 0.22 + us * 0.5; save('cuero', (0.5 + 0.16 * us - 0.10 * po - 0.16 * lin + 0.02 * fine), h, 0.5 + 0.16 * us + 0.18 * po + 0.1 * lin, 13, 1.0)
row = lambda n: np.concatenate([np.array(Image.open(f'{OUT}/{n}_{k}.png').resize((300, 300))) for k in ('albedo', 'normal', 'orm')], 1)
Image.fromarray(np.concatenate([np.concatenate([row('nieve'), row('roca')], 1), np.concatenate([row('corcho'), row('tela')], 1)], 0)).save('/tmp/claude-0/s/681642888876/scratchpad/pbr.png')
