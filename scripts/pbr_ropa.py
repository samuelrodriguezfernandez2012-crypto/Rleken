"""Texturas PBR de la ropa: nailon ripstop arrugado, guante de punto grueso y cuero con poro y pliegues (usa las funciones de pbr_alpino.py)."""
exec(open('scripts/pbr_alpino.py').read().split('# NIEVE:')[0])
ridge = lambda a, w: np.clip(1 - np.abs(a) / w, 0, 1)
# TELA: hilo cruzado + cuadricula ripstop en relieve + arrugas marcadas de chaqueta usada
T = 128; wa = np.abs(np.sin(np.pi * X * T)); wb = np.abs(np.sin(np.pi * Y * T)); ch = (np.floor(X * T) + np.floor(Y * T)) % 2; hilo = np.where(ch > 0, wa, wb)
ln = lambda q: np.clip(1 - np.abs(((q * 16) % 1) - .5) * 14, 0, 1); rs = np.maximum(ln(X), ln(Y)); d = (fbm(2.6, 1, 30), fbm(2.6, 1, 30))
arr = blur(ridge(warp(fbm(2.6, 2, 26, 1, 2.2), d, 26), .30) ** 1.5, 5) + .6 * blur(ridge(warp(fbm(2.2, 5, 50, 1.6, 1), d, 16), .22) ** 1.5, 3); bul = u(fbm(2.8, 1, 14))
uso = u(fbm(1.4, 4, 300)); h = hilo * .055 + rs * .075 + arr * .75 + bul * .7
save('tela', .43 + .10 * hilo + .13 * rs + .12 * u(arr) + .10 * (uso - .5) + .06 * bul, h, .50 + .14 * (1 - hilo) - .10 * rs - .10 * u(arr) + .12 * (uso - .5), 11, .55)
# GUANTE: punto grueso (columnas de V) con pelusa
C = 26; U = (X * C) % 1; col = np.abs(U - .5) * 2; V = (Y * C * 1.15 // 1); per = round(C * 1.15); Vv = (Y * per + col * .55) % 1
v = np.sqrt(np.clip(1 - ((Vv - .5) / .52) ** 2, 0, 1)) * np.sqrt(np.clip(1 - ((col - .52) / .56) ** 2, 0, 1)); fib = fbm(.4, 60, 480); pel = np.clip(fbm(1.0, 40, 400, .5, 2) - 1.2, 0, 1); hb = np.abs(np.sin((X * C * 3 + Y * C * 2) * 2 * np.pi)) * v
h = v * .42 + hb * .06 + fib * .012 + pel * .05 + u(fbm(2.6, 1, 14)) * .35
save('guante', .22 + .40 * v + .05 * hb + .03 * fib + .16 * pel + .08 * u(fbm(1.8, 2, 40)), h, .90 - .10 * v + .03 * fib, 13, 1.)
# CUERO: celdillas de grano, poros, pliegues y roce brillante
g1, g2, c = worley(2600); w = (fbm(1.6, 8, 160), fbm(1.6, 8, 160)); e = warp(g2 - g1, w, 4); cel = np.clip(e / .008, 0, 1) ** .6; pl = blur(ridge(warp(fbm(2., 4, 50), (fbm(2.4, 2, 30), fbm(2.4, 2, 30)), 14), .12), 1.6); us = u(fbm(2.2, 1, 40)); po = np.clip(fbm(.8, 60, 220) - 1.7, 0, 1)
h = cel * .17 - pl * .34 - po * .12 + us * .4; save('cuero', .42 + .12 * cel + .16 * us - .14 * pl - .1 * po, h, .52 - .16 * us + .14 * (1 - cel) + .14 * pl, 13, 1.)
row = lambda n: np.concatenate([np.array(Image.open(f'{OUT}/{n}_{k}.png').resize((330, 330))) for k in ('albedo', 'normal', 'orm')], 1)
Image.fromarray(np.concatenate([row('tela'), row('guante'), row('cuero')], 0)).save('/tmp/claude-0/s/681642888876/scratchpad/ropa.png')
