"""Color grading del alpinismo: LUT 3D (.cube) con sombras azul acero, luces calidas, curva de cine y rojos protegidos."""
import numpy as np
n = 33; g = np.linspace(0, 1, n); B, G, R = np.meshgrid(g, g, g, indexing='ij'); c = np.stack([R, G, B], -1).reshape(-1, 3)
sm = lambda a, b, x: (lambda k: k * k * (3 - 2 * k))(np.clip((x - a) / (b - a), 0, 1))
L = c @ [.2126, .7152, .0722]; mx, mn = c.max(1), c.min(1); sat = (mx - mn) / np.maximum(mx, 1e-4); warm = np.clip((c[:, 0] - c[:, 2]) * 2.5, 0, 1) * sat
lo, hi = 1 / (1 + np.exp(5.2 * .53)), 1 / (1 + np.exp(-5.2 * .47)); S = lambda x: (1 / (1 + np.exp(-5.2 * (x - .53))) - lo) / (hi - lo)
o = c * .42 + S(c) * .58                                    # curva en S
sh = (1 - sm(.05, .55, L))[:, None]; md = (sm(.2, .5, L) * (1 - sm(.6, .85, L)))[:, None]; hl = sm(.62, .95, L)[:, None]; pr = (1 - .85 * np.clip(warm, 0, 1))[:, None]
o += (sh * [-.020, .006, .034] + md * [-.026, -.002, .026]) * pr + hl * [.016, .006, -.016]   # dominantes
l2 = (o @ [.2126, .7152, .0722])[:, None]; o = l2 + (o - l2) * (1.06 + .16 * warm[:, None])
o = .012 + o * (.985 - .012)
with open('assets/alpino/cine_nieve.cube', 'w') as f: f.write('TITLE "cine nieve"\nLUT_3D_SIZE 33\n' + '\n'.join('%.6f %.6f %.6f' % tuple(x) for x in np.clip(o, 0, 1)) + '\n')
