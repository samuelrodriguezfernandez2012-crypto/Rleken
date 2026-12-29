"""Modela un guante de montaña (mano derecha cerrada sobre el baston) con campos de distancia y lo guarda como malla.
Ejes locales: y = baston hacia arriba, x = hacia fuera (dorso), z = hacia el cuerpo. Unidades: metros."""
import numpy as np, sys
from skimage.measure import marching_cubes
V = 0.00115; lo = np.array([-.052, -.066, -.062]); hi = np.array([.078, .074, .138])
ax = [np.arange(lo[i], hi[i], V, dtype=np.float32) for i in range(3)]; X, Y, Z = np.meshgrid(*ax, indexing='ij'); P = np.stack([X, Y, Z], -1)
A = lambda *a: np.array(a, np.float32)
def cap(a, b, ra, rb, sc=(1, 1, 1)):
    sc = A(*sc); p = P / sc; a = a / sc; b = b / sc; d = b - a; t = np.clip(((p - a) @ d) / (d @ d), 0, 1); return (np.linalg.norm(p - a - t[..., None] * d, axis=-1) - (ra + (rb - ra) * t)) * sc.min(), t
def su(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)
r0 = np.random.default_rng(3); g = r0.standard_normal((24, 24, 32)).astype(np.float32)
from scipy.ndimage import map_coordinates
def noise(f, o=0.): return map_coordinates(g, [(X * f + o) % 23, (Y * f + o * 2) % 23, (Z * f + o * 3) % 31], order=1, mode='wrap').astype(np.float32)
W = A(.021, -.004, .100)
# dedos: MCP, PIP, DIP, punta (x,z) y altura; radios de un guante fino
F = [(.0265, .0122, 1.0, .0305), (.0045, .0126, 1.06, .0325), (-.0172, .0120, 1.0, .0312), (-.0372, .0108, .86, .0285)]
fing = np.full(X.shape, 9., np.float32); which = np.zeros(X.shape, np.int8); crease = np.zeros(X.shape, np.float32); seam = np.full(X.shape, 9., np.float32); mcps = []
for i, (y, r, s, mx) in enumerate(F):
    m = A(mx + .004, y + .003, -.004 + .004 * (i == 3) + .002 * (i == 0)); p = A(.0095, y + .001, -.0345 * (.93 + .07 * s)); d = A(-.0205, y - .0015, -.0215); t = A(-.0275 + .001 * i, y - .003, .0035 - .004 * (i == 3)); mcps.append(m)
    a, ta = cap(m, p, r * 1.14, r * 1.02); b, tb = cap(p, d, r * 1.02, r * .95); c, tc = cap(d, t, r * .95, r * .84)
    f = su(su(a, b, .0035), c, .003)
    kn, _ = cap(p + A(.001, 0, -.0012), p + A(.0008, 0, -.001), r * 1.0, r * 1.0); f = su(f, kn, .003)  # nudillo
    for J, nrm in ((p, .0055), (d, .0045)):  # arrugas de flexion
        q = np.linalg.norm(P - J, axis=-1); ang = np.arctan2(Z - J[2], X - J[0]); crease = np.maximum(crease, np.exp(-(q / .0135) ** 4) * (.5 + .5 * np.cos(ang * 13 + i)))
    seam = np.where(f < fing, np.minimum(np.abs(Y - (y - r * .1 + .0045)), np.abs(Y - (y - r * .1 - .0045))), seam)
    which = np.where(f < fing, i + 1, which); fing = su(fing, f, .0016)  # los dedos se tocan pero se distinguen
# palma y dorso
palm = np.full(X.shape, 9., np.float32)
for i, m in enumerate(mcps):
    a, _ = cap(W + A(.004, [.013, .005, -.004, -.013][i], -.004), m + A(.001, 0, .004), .0155, .0136 - .001 * (i == 3)); palm = su(palm, a, .010)
hyp, _ = cap(W + A(-.002, -.018, -.012), A(.021, -.034, .018), .0165, .0140); palm = su(palm, hyp, .011)
for m in mcps: k, _ = cap(m + A(.003, 0, -.0005), m + A(.0032, 0, .001), .0108, .0108); palm = su(palm, k, .006)
# pulgar
T = [W + A(-.006, .014, -.022), A(-.0135, .0325, .0420), A(-.0270, .0425, .0140), A(-.0240, .0445, -.0135)]
t1, _ = cap(T[0], T[1], .0185, .0160); t2, _ = cap(T[1], T[2], .0148, .0134); t3, tt = cap(T[2], T[3], .0134, .0112, (1, .95, 1)); th = su(su(t1, t2, .007), t3, .004)
web, _ = cap(A(.010, .024, .030), A(.022, .026, .008), .0125, .0110); th1 = su(th, web, .012)
q = np.linalg.norm(P - T[2], axis=-1); crease = np.maximum(crease, np.exp(-(q / .015) ** 4) * (.5 + .5 * np.sin((Z - T[2][2]) * 1500)))
hand = su(palm, fing, .0045); hand = np.where(th1 < 9, su(hand, th1, .0042), hand)
# muñeca, ajuste elastico, velcro y puño
wr, tw = cap(W + A(0, 0, -.012), W + A(.001, -.003, .034), .0265, .0290, (.86, 1.06, 1)); hand = su(hand, wr, .016)
zz = Z - W[2]; hand += .0022 * np.exp(-((zz - .002) / .007) ** 2)
strap = np.maximum(wr - .0030, np.abs(zz - .0035) - .0105); hand = np.minimum(hand, su(hand, strap, .0008))
cuff = np.maximum(np.abs(wr - .0052 - .05 * np.clip(zz - .015, 0, 1)) - .0016, np.abs(zz - .027) - .0125); hand = np.minimum(hand, cuff)
# refuerzo acolchado del dorso + pespuntes + arrugas
back = X - .0365 - .06 * (Z - .03); pad = (np.exp(-((Z - .008) / .017) ** 6)) * (np.exp(-((Y + .005) / .040) ** 8)) * (X > .034); padr = 1 / (1 + np.exp(-(X - .0345) / .0012)) * np.exp(-((Z - .034) / .0225) ** 8) * np.exp(-((Y + .003) / .0275) ** 8)
ribs = .5 + .5 * np.cos((Z - .034) * 2 * np.pi / .0112)
hand -= .0021 * padr * (.45 + .55 * ribs ** .6)
hand -= .0009 * np.exp(-(seam / .00075) ** 2) * (which > 0) * (fing < palm) * (fing < th)
hand += .0008 * crease - .0003 * noise(210) - .0007 * noise(95, 3) * (hand < .01)
fold = np.sin((zz * .8 + Y * .25 + .004 * noise(70, 5)) * 620) * np.exp(-((zz + .022) / .016) ** 2) ; hand += .0009 * fold
hole = .0158 - np.hypot(X, Z); hand = np.maximum(hand, hole)  # hueco del baston
v, f, n, _ = marching_cubes(hand, 0, spacing=(V,) * 3); v = v + lo
def at(a): return map_coordinates(a, ((v - lo) / V).T, order=1)
G = np.gradient(hand, V); n = np.stack([at(q) for q in G], -1); n /= np.linalg.norm(n, axis=1, keepdims=True)
# oclusion horneada desde el propio campo
ao = np.zeros(len(v))
for k, d in enumerate((.002, .005, .010, .018)): s = map_coordinates(hand, ((v + n * d - lo) / V).T, order=1, mode='nearest'); ao += np.clip((d - s) / d, 0, 1) * (.36, .28, .2, .16)[k]
ao = np.clip(1 - 1.15 * ao, .12, 1)
base = np.tile(A(.105, .112, .125), (len(v), 1)); lea = A(.050, .050, .054); ora = A(.80, .205, .02); tan = A(.155, .098, .055)
def mixc(c, w): global base; w = np.clip(w, 0, 1)[:, None]; base = base * (1 - w) + c * w
fg = at((fing < palm - .001).astype(np.float32)); tm = at((th < np.minimum(fing, palm) - .0005).astype(np.float32))
inner = 1 / (1 + np.exp((v[:, 0] - .006) / .0012)); mixc(tan, fg * inner * .95); mixc(tan, tm * (1 / (1 + np.exp((v[:, 0] + .0215) / .001))) * 0 + tm * at((np.linalg.norm(P - T[3], axis=-1) < .017).astype(np.float32)))
mixc(lea, at(pad.astype(np.float32)) * .8); mixc(ora, at(padr.astype(np.float32)) ** 2 * (.35 + .65 * at(ribs.astype(np.float32))))
mixc(ora, at((np.abs(zz - .0365) < .0022).astype(np.float32)) * at((cuff < .001).astype(np.float32))); mixc(lea * .8, at((strap < .0006).astype(np.float32)))
mixc(tan * 1.5, at((np.exp(-(seam / .0005) ** 2) * (np.sin(np.arctan2(Z, X) * 70) > 0)).astype(np.float32)) * fg * .55)
col = np.clip(base * ao[:, None] ** .5, 0, 1)
N = len(v); print(N, len(f), v.min(0), v.max(0))
if N > 65535 * 4: sys.exit('demasiado grande')
with open('public/alpino/guante.bin', 'wb') as h:
    np.array([N, len(f)], np.uint32).tofile(h); v.astype(np.float32).tofile(h); n.astype(np.float32).tofile(h); col.astype(np.float32).tofile(h); ao.astype(np.float32).tofile(h); f.astype(np.uint32).tofile(h)
