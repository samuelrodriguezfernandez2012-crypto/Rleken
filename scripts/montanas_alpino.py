"""Montañas del alpinismo con EROSION real: alturas base (las mismas que farH), erosion por gotas de agua a 3 escalas,
derrumbes, estratos en la roca y horneado de normales, sombra proyectada, oclusion, roca y canales.
Salida: public/alpino/mont.bin (alturas int16 1024x862) + mont_n.png (nx, nz, sombra) + mont_m.png (oclusion, roca, canales)."""
import numpy as np, sys, time
from numba import njit, prange
from PIL import Image
from scipy.ndimage import gaussian_filter as G, zoom, map_coordinates
X0, X1, S0, S1 = -4200., 1500., -2000., 2800.; W, H = 2048, 1724
fr = lambda x: x - np.floor(x); h2 = lambda x, y: fr(np.sin(x * 127.1 + y * 311.7) * 43758.5453)
def sm(a, b, x): k = np.clip((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k)
def vn(x, y): i = np.floor(x); j = np.floor(y); u = sm(0, 1, x - i); v = sm(0, 1, y - j); return (h2(i, j) * (1 - u) + h2(i + 1, j) * u) * (1 - v) + (h2(i, j + 1) * (1 - u) + h2(i + 1, j + 1) * u) * v
def fbm(x, y, o=4):
    s = 0; a = .5
    for _ in range(o): s = s + a * vn(x, y); x, y = x * 1.6 - y * 1.2 + 17, x * 1.2 + y * 1.6 + 9; a *= .5
    return s
def ridged(x, y, o=7):
    s = 0; a = .55; p = 1
    for _ in range(o): n = (1 - np.abs(vn(x, y) * 2 - 1)) ** 2; s = s + a * n * p; p = np.minimum(1, n * 1.3); x, y = x * 1.6 - y * 1.2 + 31, x * 1.2 + y * 1.6 + 5; a *= .5
    return s
def base(x, s, o):
    d = np.hypot(x, s); wx = x + (fbm(x / 260, s / 260, 3) - .5) * 150; ws = s + (fbm(x / 260 + 9, s / 260 + 4, 3) - .5) * 150
    n = ridged(wx / 1250 + 4.3, ws / 1250 + 1.7, o); b = fbm(x / 1700 + 8, s / 1700 + 2, 3)
    y = -640 + n * 1120 * (.45 + b * 1.05); y = y * sm(260, 1250, d) - 430 * (1 - sm(260, 1250, d))
    y = y + 520 * np.exp(-((x - 70) / 210) ** 2 - ((s - 420) / 200) ** 2) * (.75 + .5 * n)
    return y + (150 + 130 * fbm(x / 110, s / 110, 3)) * np.exp(-((x + 470) / 210) ** 2 - ((s - 40) / 420) ** 2)
@njit(fastmath=True)
def gotas(h, n, seed, cap, er, dep, evap, life, rad):
    np.random.seed(seed); H, W = h.shape; flow = np.zeros_like(h); R = int(np.ceil(rad)); bw = np.zeros((2 * R + 1, 2 * R + 1)); t = 0.
    for a in range(-R, R + 1):
        for b in range(-R, R + 1): bw[a + R, b + R] = max(0., rad + .3 - np.hypot(a, b)); t += bw[a + R, b + R]
    bw /= t
    for _ in range(n):
        x = np.random.random() * (W - 8) + 4; y = np.random.random() * (H - 8) + 4; dx = dy = 0.; v = 1.; w = 1.; sed = 0.
        for _ in range(life):
            i = int(x); j = int(y); u = x - i; q = y - j; a = h[j, i]; b = h[j, i + 1]; c = h[j + 1, i]; d = h[j + 1, i + 1]
            gx = (b - a) * (1 - q) + (d - c) * q; gy = (c - a) * (1 - u) + (d - b) * u; h0 = a * (1 - u) * (1 - q) + b * u * (1 - q) + c * (1 - u) * q + d * u * q
            dx = dx * .12 - gx * .88; dy = dy * .12 - gy * .88; l = np.hypot(dx, dy)
            if l < 1e-6: break
            dx /= l; dy /= l; x += dx; y += dy
            if x < R + 2 or y < R + 2 or x > W - R - 3 or y > H - R - 3: break
            i2 = int(x); j2 = int(y); u2 = x - i2; q2 = y - j2; h1 = h[j2, i2] * (1 - u2) * (1 - q2) + h[j2, i2 + 1] * u2 * (1 - q2) + h[j2 + 1, i2] * (1 - u2) * q2 + h[j2 + 1, i2 + 1] * u2 * q2
            dh = h1 - h0; flow[j, i] += w; C = max(-dh, .02) * v * w * cap
            if sed > C or dh > 0:
                am = min(dh, sed) if dh > 0 else (sed - C) * dep; sed -= am
                h[j, i] += am * (1 - u) * (1 - q); h[j, i + 1] += am * u * (1 - q); h[j + 1, i] += am * (1 - u) * q; h[j + 1, i + 1] += am * u * q
            else:
                am = min(min((C - sed) * er, -.16 * dh), .09); sed += am
                for a2 in range(-R, R + 1):
                    for b2 in range(-R, R + 1): h[j + a2, i + b2] -= am * bw[a2 + R, b2 + R]
            v = np.sqrt(max(.01, v * v - dh * .35)); v = min(v, 4.); w *= 1 - evap
    return flow
@njit(parallel=True, fastmath=True)
def sombra(h, cell, lx, ly, tan):
    H, W = h.shape; o = np.ones_like(h)
    for j in prange(H):
        for i in range(W):
            m = 1.; t = 1.5
            while t < 420:
                x = i + lx * t; y = j + ly * t
                if x < 0 or y < 0 or x >= W - 1 or y >= H - 1: break
                a = int(x); b = int(y); u = x - a; q = y - b; hh = (h[b, a] * (1 - u) + h[b, a + 1] * u) * (1 - q) + (h[b + 1, a] * (1 - u) + h[b + 1, a + 1] * u) * q
                k = (h[j, i] + tan * t * cell - hh) / (t * cell) * 11 + .5
                if k < m:
                    m = k
                    if m <= 0: break
                t += 1 + t * .03
            o[j, i] = max(m, 0.)
    return o
@njit(parallel=True, fastmath=True)
def oclus(h, cell):
    H, W = h.shape; o = np.zeros_like(h)
    for j in prange(H):
        for i in range(W):
            s = 0.
            for d in range(10):
                a = d * .628318; ca = np.cos(a); sa = np.sin(a); mx = 0.; t = 1.5
                while t < 90:
                    x = int(i + ca * t); y = int(j + sa * t)
                    if x < 0 or y < 0 or x >= W or y >= H: break
                    mx = max(mx, (h[y, x] - h[j, i]) / (t * cell)); t *= 1.45
                s += 1 - mx / np.sqrt(1 + mx * mx)
            o[j, i] = s / 10
    return o
t0 = time.time(); h = None
for k, (dv, n, cap, er, rad) in enumerate([(4, 230000, 1.6, .16, 1.5), (2, 700000, 1.6, .14, 1.4), (1, 1900000, 1.5, .12, 1.2)]):
    w, q = W // dv, H // dv; X, S = np.meshgrid(np.linspace(X0, X1, w), np.linspace(S0, S1, q)); cell = (X1 - X0) / w; D = np.hypot(X, S)
    if h is None: h = base(X, S, 6)
    else:
        jj, ii = np.meshgrid(np.linspace(0, h.shape[0] - 1, q), np.linspace(0, h.shape[1] - 1, w), indexing='ij'); h = map_coordinates(h, [jj, ii], order=3, mode='nearest')
        h += (fbm(X / (26 * dv), S / (26 * dv), 4) - .47) * 11 * dv ** .8 + (ridged(X / (60 * dv) + 3, S / (60 * dv), 4) - .5) * 9 * dv ** .7
    keep = h.copy(); g = h / cell; fl = gotas(g, n, 7 + k, cap, er, .12, .013, 90, rad); h = g * cell
    m = sm(140, 330, D); h = keep * (1 - m) + h * m; print('erosion', dv, round(time.time() - t0, 1), flush=True)
    # derrumbe: ninguna pared imposible
    for _ in range(12):
        for ax, sh in ((0, 1), (0, -1), (1, 1), (1, -1)): dd = np.roll(h, sh, ax) - h; h += .22 * np.clip(dd - 1.9 * cell, 0, None); 
cell = (X1 - X0) / (W - 1); gy, gx = np.gradient(G(h, 1.6), cell); sl = np.hypot(gx, gy)
# estratos y diedros solo en las paredes
wall = sm(.85, 1.5, sl); b = h + 26 * fbm(X / 210, S / 210, 3) + .10 * X; h += wall * (3.2 * (np.abs(fr(b / 21.) * 2 - 1) - .5) + 1.6 * (np.abs(fr(b / 8.3 + fbm(X / 40, S / 40, 2)) * 2 - 1) - .5) + 5 * (ridged(X / 24, S / 24, 4) - .5))
gy, gx = np.gradient(h, cell); ny = 1 / np.sqrt(1 + gx ** 2 + gy ** 2); nx = -gx * ny; ns = -gy * ny
L = np.array([-.05, .50, .86]); L /= np.linalg.norm(L); hz = np.hypot(L[0], L[2]); sha = G(sombra(h, cell, L[0] / hz, L[2] / hz, L[1] / hz), .7); ao = oclus(h, cell)
cur = G(h, 5) - h; cur2 = G(h, 14) - h; lf = np.log1p(G(fl, .8)); lf /= np.percentile(lf, 99.7)
rug = fbm(X / 33, S / 33, 4) - .47; fino = fbm(X / 9, S / 9, 3) - .44; rock = sm(1.18, 1.72, np.hypot(*np.gradient(G(h, 1.0), cell)) - .11 * np.clip(cur, -4, 4) - .022 * np.clip(cur2, -14, 14) + 1.1 * rug + .7 * fino - .35 * np.clip(lf, 0, 1))
f = lambda a: (np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)
Image.fromarray(np.stack([f(nx * .5 + .5), f(-ns * .5 + .5), f(sha)], -1)).save('public/alpino/mont_n.png'); Image.fromarray(np.stack([f(ao), f(rock), f(lf)], -1)).save('public/alpino/mont_m.png')
jj, ii = np.meshgrid(np.linspace(0, H - 1, 862), np.linspace(0, W - 1, 1024), indexing='ij'); (map_coordinates(h, [jj, ii], order=1) * 16).round().clip(-32767, 32767).astype('<i2').tofile('public/alpino/mont.bin')
dif = np.clip(nx * L[0] + ny * L[1] + ns * L[2], 0, 1) * sha; alb = .9 * (1 - rock) + .22 * rock; Image.fromarray(f((alb * (dif * .85 + ao * .28)) ** .75)[::-1]).resize((1024, 862)).save('/tmp/claude-0/s/681642888876/scratchpad/mont.png'); print('listo', round(time.time() - t0, 1), h.min(), h.max(), rock.mean())
