"""Mano humana con esqueleto (25 huesos, generic-hand de @webxr-input-profiles/assets, licencia MIT) -> guante fino para el alpinismo.
Suaviza la malla (Loop), calcula el agarre del baston (angulo de cada falange) y guarda malla + pesos + pose."""
import json, struct, numpy as np, scipy.sparse as sp
from scipy.optimize import minimize
D = open('assets/alpino/mano_right.glb', 'rb').read(); n = struct.unpack('<I', D[12:16])[0]; J = json.loads(D[20:20 + n]); B = D[28 + n:]
def acc(i):
    a = J['accessors'][i]; b = J['bufferViews'][a['bufferView']]; t = {5126: '<f4', 5123: '<u2', 5121: 'u1', 5125: '<u4'}[a['componentType']]; k = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}[a['type']]
    return np.frombuffer(B, t, a['count'] * k, b.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, k)
pr = J['meshes'][0]['primitives'][0]; at = pr['attributes']; v = acc(at['POSITION']).astype(float); jt = acc(at['JOINTS_0']); wt = acc(at['WEIGHTS_0']).astype(float); f = acc(pr['indices']).reshape(-1, 3).astype(int)
sk = J['skins'][0]['joints']; NM = [J['nodes'][i]['name'] for i in sk]; R = np.array([J['nodes'][i]['translation'] for i in sk]); nb = len(NM)
W = np.zeros((len(v), nb)); [np.add.at(W, (np.arange(len(v)), jt[:, k]), wt[:, k]) for k in range(4)]; W /= W.sum(1, keepdims=True)
_, first, inv = np.unique(np.round(v, 6), axis=0, return_index=True, return_inverse=True); inv = inv.ravel(); v = v[first]; W = W[first]; f = inv[f]; f = f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2])]
def loop(f, N):
    e = np.sort(np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]), 1); op = np.concatenate([f[:, 2], f[:, 0], f[:, 1]]); E, ei, cnt = np.unique(e, axis=0, return_inverse=True, return_counts=True); ei = ei.ravel(); M = len(E)
    O = sp.coo_matrix((np.ones(len(op)), (ei, op)), (M, N)).tocsr(); In = cnt == 2; Ends = sp.coo_matrix((np.ones(2 * M), (np.repeat(np.arange(M), 2), E.ravel())), (M, N)).tocsr()
    Od = sp.diags(np.where(In, 3 / 8, 1 / 2)) @ Ends + sp.diags(np.where(In, 1 / 8, 0)) @ O
    A = sp.coo_matrix((np.ones(2 * M), (np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 0]])), (N, N)).tocsr(); val = np.asarray(A.sum(1)).ravel(); be = E[~In]; Ab = sp.coo_matrix((np.ones(2 * len(be)), (np.r_[be[:, 0], be[:, 1]], np.r_[be[:, 1], be[:, 0]])), (N, N)).tocsr(); isb = np.asarray(Ab.sum(1)).ravel() > 0
    be_ = np.where(val == 3, 3 / 16, 3 / (8 * np.maximum(val, 1))); Ev = sp.diags(np.where(isb, 3 / 4, 1 - val * be_)) + sp.diags(np.where(isb, 0, be_)) @ A + sp.diags(np.where(isb, 1 / 8, 0)) @ Ab
    m = len(f); a, b, c = ei[:m] + N, ei[m:2 * m] + N, ei[2 * m:] + N; F = np.concatenate([np.stack([f[:, 0], a, c], 1), np.stack([a, f[:, 1], b], 1), np.stack([c, b, f[:, 2]], 1), np.stack([a, b, c], 1)]); return sp.vstack([Ev, Od]).tocsr(), F
for _ in range(3): S, f = loop(f, len(v)); v = S @ v; W = S @ W
def normals(v): g = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); n = np.zeros_like(v); [np.add.at(n, f[:, k], g) for k in range(3)]; return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)
nr = normals(v); print('vertices', len(v), 'caras', len(f))
ix = NM.index; P = lambda s: R[ix(s)]
# ---- pose ----
def rot(a, t): a = a / np.linalg.norm(a); K = np.array([[0, -a[2], a[1]], [a[2], 0, -a[0]], [-a[1], a[0], 0]]); return np.eye(3) + np.sin(t) * K + (1 - np.cos(t)) * K @ K
FN = ['index', 'middle', 'ring', 'pinky']; SEG = ['phalanx-proximal', 'phalanx-intermediate', 'phalanx-distal', 'tip']; palmN = np.array([-1., 0, 0]); RP = .0150
AX = np.array([.0050, -.0215]); TILT = np.array([.10, .16])  # eje del baston en el plano (x,y) a z=0, y su inclinacion
def axd(p): q = p[..., :2] - (AX + TILT * p[..., 2:3]); return q
ch = {}
for k, F in enumerate(FN):
    j = [ix(f'{F}-finger-{s}') for s in SEG]; d = R[j[3]] - R[j[0]]; d /= np.linalg.norm(d); ch[F] = (j, np.cross(d, palmN) / np.linalg.norm(np.cross(d, palmN)))
def fk(j, axs, th):
    p = [R[j[0]]]; M = np.eye(3)
    for k in range(3): M = M @ rot(axs[k], th[k]); p.append(p[-1] + M @ (R[j[k + 1]] - R[j[k]]))
    return np.array(p), M
pose = {}
for F in FN:
    j, a = ch[F]; hr = RP + (.0088 if F != 'pinky' else .0078)
    def cost(t):
        p, _ = fk(j, [a] * 3, t); s = np.concatenate([p[0] + (p[1] - p[0]) * np.linspace(.35, 1, 4)[:, None], p[1] + (p[2] - p[1]) * np.linspace(0, 1, 4)[:, None], p[2] + (p[3] - p[2]) * np.linspace(0, 1, 4)[:, None]])
        d = np.linalg.norm(axd(s), axis=1) - hr; return (np.where(d < 0, 9, 1) * d ** 2).sum() * 1e4 + .04 * ((t - np.radians([62, 82, 48])) ** 2).sum()
    t = minimize(cost, np.radians([60, 80, 45]), bounds=[(0, 1.6), (0, 1.9), (0, 1.35)]).x; pose[F] = t; print(F, np.degrees(t).round())
tj = [ix('thumb-' + s) for s in ('metacarpal', 'phalanx-proximal', 'phalanx-distal', 'tip')]; td = R[tj[3]] - R[tj[1]]; td /= np.linalg.norm(td)
ip, _ = fk(ch['index'][0], [ch['index'][1]] * 3, pose['index']); goal = np.array([ip[2][0] + .001, ip[2][1] + .002, ip[2][2] - .0195]); bend = np.cross(td, np.array([-.55, -.75, .25])); bend /= np.linalg.norm(bend)
def tfk(x):
    M = rot(np.array([1., 0, 0]), x[0]) @ rot(np.array([0, 1., 0]), x[1]) @ rot(np.array([0, 0, 1.]), x[2]); p = [R[tj[0]]]; p.append(p[0] + M @ (R[tj[1]] - R[tj[0]])); M2 = M @ rot(bend, x[3]); p.append(p[1] + M2 @ (R[tj[2]] - R[tj[1]])); M3 = M2 @ rot(bend, x[4]); p.append(p[2] + M3 @ (R[tj[3]] - R[tj[2]])); return np.array(p), M
def tc(x):
    p, _ = tfk(x); s = np.concatenate([p[0] + (p[1] - p[0]) * np.linspace(.5, 1, 3)[:, None], p[1] + (p[2] - p[1]) * np.linspace(0, 1, 4)[:, None], p[2] + (p[3] - p[2]) * np.linspace(0, 1, 4)[:, None]]); d = np.linalg.norm(axd(s), axis=1) - (RP + .0100)
    return 1e4 * ((np.where(d < 0, 9, .5) * d ** 2).sum() + 5 * ((p[3] - goal) ** 2).sum()) + .5 * (x[:3] ** 2).sum() + .15 * ((x[3:] - .45) ** 2).sum()
tx = minimize(tc, [0, 0, 0, .4, .4], bounds=[(-.9, .9)] * 3 + [(0, 1.0), (0, 1.1)]).x; print('pulgar', np.degrees(tx).round(), 'error', np.linalg.norm(tfk(tx)[0][3] - goal).round(4))
# ---- guante: tela fina, cuero en palma y yemas, costuras, puño ----
finger = {F: W[:, [ix(f'{F}-finger-{s}') for s in SEG[:3]]].sum(1) for F in FN}; thumb = W[:, tj[1:]].sum(1)
rng = np.random.default_rng(5); ph = rng.random((14, 4)); nz = sum(np.sin(v @ (rng.normal(size=3) * 260) + p[0] * 6.28) for p in ph) / 14
palm = 1 / (1 + np.exp((nr[:, 0] + .12) / .07)); off = np.full(len(v), .0009) + .00022 * nz
col = np.tile([.150, .168, .200], (len(v), 1)); lea = np.array([.050, .048, .050]); gry = np.array([.16, .17, .185]); ora = np.array([.62, .15, .02])
def mix(c, w): global col; w = np.clip(w, 0, 1)[:, None]; col = col * (1 - w) + np.array(c) * w
mix(lea, palm * .92)
for F in FN:
    j, a = ch[F]; p0, p3 = R[j[0]], R[j[3]]; ln = np.linalg.norm(p3 - p0); s = (v - p0) @ ((p3 - p0) / ln) / ln; w = np.clip(finger[F] * 1.6 - .3, 0, 1)
    mix(lea, w * (s > .84)); sm = np.exp(-((palm - .5) / .16) ** 2) * w; off -= .00035 * sm; mix(lea * .5, sm * .8)
    for q, wd in ((R[j[1]], .0062), (R[j[2]], .0050)):  # nudillos acanalados
        u = (v - q) @ ((p3 - p0) / ln); g = np.exp(-(u / wd) ** 4) * (1 - palm) * w; off += .00016 * g * np.cos(u * 2 * np.pi / .0036); mix(lea, g * .25)
    q = R[j[0]] + np.array([0, .004, 0]); r2 = ((v[:, 1] - q[1]) / .0115) ** 4 + ((v[:, 2] - q[2]) / .0082) ** 4; g = np.exp(-r2) * (1 - palm); off += .0014 * g; mix(gry * .75, g * .8)
s = (v - R[tj[1]]) @ td / np.linalg.norm(R[tj[3]] - R[tj[1]]); mix(lea, thumb * (s > .72))
mix(ora, np.exp(-((v[:, 1] - .0385) / .0011) ** 4) * (1 - palm)); v = v + nr * off[:, None]
# puño elastico pegado a la muñeca
ring = v[:, 1] > .060; c0 = v[ring].mean(0); hx = np.abs(v[ring] - c0).max(0); A, H = 96, 60; an = np.arange(A) / A * 2 * np.pi; cv, cc = [], []
for i in range(H):
    h = i / (H - 1); y = .047 + h * .070; rb = .0006 * np.cos(an * 48) ; gr = .0017 + .0045 * h + (.0014 if i in (0, 1, 2) or i > H - 4 else 0) + rb; cv.append(np.stack([c0[0] + (hx[0] + gr) * np.cos(an), np.full(A, y), c0[2] + (hx[2] + gr) * np.sin(an)], 1)); cc.append(np.tile(lea if .30 < h < .52 else np.array([.125, .14, .165]), (A, 1)))
cv = np.concatenate(cv); cc = np.concatenate(cc); I = np.arange((H - 1) * A).reshape(H - 1, A); q = np.roll(I, -1, 1); cf = np.concatenate([np.stack([I, I + A, q], -1).reshape(-1, 3), np.stack([q, I + A, q + A], -1).reshape(-1, 3)]) 
cw = np.zeros((len(cv), nb)); cw[:, ix('wrist')] = 1; f = np.concatenate([f, cf + len(v)]); v = np.concatenate([v, cv]); W = np.concatenate([W, cw]); col = np.concatenate([col, cc]); nr = normals(v)
o = np.argsort(-W, 1)[:, :4]; w4 = np.take_along_axis(W, o, 1); w4 /= w4.sum(1, keepdims=True)
par = [-1] * nb
for F in FN: j = ch[F][0]; [par.__setitem__(j[k], j[k - 1]) for k in (1, 2, 3)]
for k in (1, 2, 3): par[tj[k]] = tj[k - 1]
rig = dict(names=NM, rest=R.tolist(), parent=par, pole=AX.tolist(), tilt=TILT.tolist(), fingers={F: dict(j=ch[F][0][:3], axis=ch[F][1].tolist(), th=pose[F].tolist()) for F in FN}, thumb=dict(j=tj[:3], euler=tx[:3].tolist(), axis=bend.tolist(), th=tx[3:].tolist()))
json.dump(rig, open('src/videos/alpino/mano.json', 'w'))
with open('public/alpino/mano.bin', 'wb') as h:
    np.array([len(v), len(f)], np.uint32).tofile(h); [a.astype(np.float32).tofile(h) for a in (v, nr, col, w4)]; o.astype(np.uint32).tofile(h); f.astype(np.uint32).tofile(h)
# ---- vista previa con la piel ya posada ----
T = {i: (np.eye(3), R[i]) for i in range(nb)}
for F in FN:
    j, a = ch[F]; p = R[j[0]]; M = np.eye(3)
    for k in range(3): M = M @ rot(a, pose[F][k]); T[j[k]] = (M, p); p = p + M @ (R[j[k + 1]] - R[j[k]])
    T[j[3]] = (M, p)
p, M = tfk(tx); T[tj[0]] = (M, p[0]); M2 = M @ rot(bend, tx[3]); T[tj[1]] = (M2, p[1]); M3 = M2 @ rot(bend, tx[4]); T[tj[2]] = (M3, p[2]); T[tj[3]] = (M3, p[3])
sv = sum(W[:, [i]] * ((v - R[i]) @ T[i][0].T + T[i][1]) for i in range(nb)); sn = sum(W[:, [i]] * (nr @ T[i][0].T) for i in range(nb)); sn /= np.linalg.norm(sn, axis=1, keepdims=True)
from PIL import Image
b = np.array([[1, 1, 1], [4, 1, 1], [1, 4, 1], [1, 1, 4]], float); b /= b.sum(1, keepdims=True); ein = lambda a: np.einsum('kj,mji->kmi', b, a[f]).reshape(-1, a.shape[1]); Pp, Nn, Cc = ein(sv), ein(sn), ein(col)
u, zz = rng.random(500000) * 6.283, rng.random(500000) * .2 - .10; Pp = np.concatenate([Pp, np.stack([AX[0] + TILT[0] * zz + RP * np.cos(u), AX[1] + TILT[1] * zz + RP * np.sin(u), zz], 1)]); Nn = np.concatenate([Nn, np.stack([np.cos(u), np.sin(u), 0 * u], 1)]); Cc = np.concatenate([Cc, np.full((len(u), 3), .015)])
Y = np.stack([Pp[:, 0], -Pp[:, 2], Pp[:, 1]], 1); Nn = np.stack([Nn[:, 0], -Nn[:, 2], Nn[:, 1]], 1); out = []
for look in ([-.3, .75, .6], [-1, .25, .1], [.8, .5, .35], [0, .3, -1]):
    w = np.array(look, float); w /= np.linalg.norm(w); r = np.cross([0, 1, 0], w); r /= np.linalg.norm(r); up = np.cross(w, r); S = 560; q = Y - np.array([.012, .0, .012]); x = ((q @ r) / .2 * S + S / 2).astype(int); y = (S / 2 - (q @ up) / .2 * S).astype(int); z = q @ w; k = np.where((x >= 0) & (x < S) & (y >= 0) & (y < S))[0]; k = k[np.argsort(z[k])]
    im = np.full((S, S, 3), .6); l = np.array([-.5, .8, .3]); l /= np.linalg.norm(l); im[y[k], x[k]] = np.clip(Cc[k] * (np.clip(Nn[k] @ l, 0, 1) * 2.4 + 1.0 + .5 * Nn[k][:, 1])[:, None], 0, 1) ** .4545; out.append(im)
Image.fromarray((np.concatenate(out, 1) * 255).astype(np.uint8)).save('/tmp/claude-0/s/681642888876/scratchpad/hand.png')
