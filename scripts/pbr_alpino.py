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
# NIEVE: ondas del viento, costra y grano de cristales
soft = u(fbm(2.4, 1, 60)); rip = u(warp(fbm(2.2, 6, 60, 1, 3.2), (fbm(3, 1, 8), fbm(3, 1, 8)), 22)); grain = fbm(0.2, 60, 380); crust = u(fbm(1.4, 5, 200))
h = soft * 0.45 + rip ** 1.5 * 0.3 + crust * 0.16 + grain * 0.022
spark = R.random((N, N)) > 0.9965
a = save('nieve', np.stack([0.93 + 0.05 * u(h) + grain * 0.012, 0.95 + 0.04 * u(h) + grain * 0.012, 0.985 + 0.015 * u(h) + grain * 0.01], -1), h, np.where(spark, 0.12, 0.62 + 0.16 * crust + 0.03 * grain), 14, 0.9)
# ROCA: placas, grietas, estratos, liquen y polvo de nieve en huecos
d = (fbm(2.6, 2, 60), fbm(2.6, 2, 60)); f1, f2, c = worley(26); e1 = warp(f2 - f1, d, 16); c1 = warp(c, d, 16); g1, g2, cc = worley(170); e2 = warp(g2 - g1, d, 9); c2 = warp(cc, d, 9)
st = u(warp(fbm(2, 4, 90, 0.35, 3), d, 10)); fine = fbm(1.5, 8, 420)
h = c1 * 0.34 + c2 * 0.13 + st * 0.26 + fine * 0.035 + 0.3 * np.clip(e1 / 0.03, 0, 1) + 0.1 * np.clip(e2 / 0.012, 0, 1)
lich = np.clip((fbm(1.9, 3, 200) - 1.0) * 2, 0, 1)[..., None]; tone = (0.33 + 0.16 * st + 0.10 * c2 + 0.035 * fine + 0.12 * (u(h) - 0.5))[..., None] * np.array([1.04, 1.0, 0.95])
tone = tone * (1 - 0.55 * np.exp(-e1 / 0.008))[..., None]; tone = tone * (1 - lich * 0.55) + lich * 0.55 * np.array([0.50, 0.52, 0.40])
b = save('roca', tone, h, 0.78 + 0.1 * st - 0.12 * c2 + 0.03 * fine, 22, 0.9)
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
Image.fromarray(np.concatenate([np.concatenate([row('nieve'), row('roca')], 1), np.concatenate([row('agujas'), row('tela')], 1)], 0)).save('/tmp/claude-0/s/681642888876/scratchpad/pbr.png')
