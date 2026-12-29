"""Voz de las historias 3D: junta trozos, comprime pausas, sube tono y acelera.
uso: voz_3d.py <nombre> <ratio> "<inicio transcripcion 0>" "<inicio 1>" ...   (SEMI=6 por defecto; extra en assets/<n>/extra.json: [[trozo, texto, ini_ms, fin_ms], ...])"""
import json, os, subprocess, sys, wave
import numpy as np
SR = 48000
name, ratio, starts = sys.argv[1], float(sys.argv[2]), sys.argv[3:]
SEMI = float(os.environ.get('SEMI', 6))
LOG = '/root/.claude/projects/-home-user-Rleken/d8d1172b-20df-526c-8b34-e6e60a572ee6.jsonl'
trs = {}
def walk(o):
    if isinstance(o, str):
        if '"words"' in o and '"start_ms"' in o:
            try: walk(json.loads(o))
            except Exception: pass
    elif isinstance(o, dict):
        if 'words' in o and 'text' in o and isinstance(o['words'], list): trs[o['text']] = o['words']
        for v in o.values(): walk(v)
    elif isinstance(o, list):
        for v in o: walk(v)
def load(st, i):
    f = f'assets/{name}/cap{i:02d}.json'
    if os.path.exists(f): return json.load(open(f))
    if not trs:
        for ln in open(LOG):
            if 'start_ms' in ln: walk(json.loads(ln))
    w = [v for k, v in trs.items() if k.startswith(st)][-1]
    json.dump(w, open(f, 'w'), ensure_ascii=False); return w
extra = json.load(open(f'assets/{name}/extra.json')) if os.path.exists(f'assets/{name}/extra.json') else []
out, words, pos = [], [], 0.0
for i, st in enumerate(starts):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'assets/{name}/cap{i:02d}.wav', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    A = np.frombuffer(raw, np.float32)
    ws = [dict(w) for w in load(st, i)] + [{'text': x[1], 'start_ms': x[2], 'end_ms': x[3]} for x in extra if x[0] == i]
    ws.sort(key=lambda w: w['start_ms'])
    # silencios reales por energia
    H = int(SR * 0.01); e = np.sqrt(np.convolve(np.add.reduceat(A ** 2, np.arange(0, len(A), H)) / H, np.ones(3) / 3, 'same'))
    quiet = e < 0.012
    keep, m, j = [], [], 0
    while j < len(quiet):
        k = j
        while k < len(quiet) and quiet[k] == quiet[j]: k += 1
        L = (k - j) * 0.01
        if quiet[j] and L > 0.16:
            t_mid = (j + k) / 2 * 10
            mx = 0.34 if L > 0.6 else 0.22   # pausas largas (fin de frase) respiran un poco mas
            h = int(mx / 2 / 0.01)
            keep += [(j, j + h), (k - h, k)]
        else: keep.append((j, k))
        j = k
    tot = 0
    for a, b in keep:
        out.append(A[a * H:b * H]); m.append((a * 10, b * 10, pos + tot)); tot += (b - a) * 0.01
    def mp(ms):
        r = m[0][2]
        for a, b, p in m:
            if ms >= a: r = p + (min(ms, b) - a) / 1000
        return r
    words += [{'text': w['text'], 's': mp(w['start_ms']), 'e': mp(w['end_ms'])} for w in ws]
    pos += tot
    out.append(np.zeros(int(SR * 0.12), np.float32)); pos += 0.12
Y = np.concatenate(out)
f = 2 ** (SEMI / 12)
r = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', f'asetrate={int(SR * f)},aresample={SR},atempo={ratio / f:.5f}', '-f', 'wav', '-y', f'assets/{name}/voz_raw.wav'], input=Y.astype(np.float32).tobytes(), check=True)
for w in words: w['start_ms'] = round(w.pop('s') / ratio * 1000); w['end_ms'] = round(w.pop('e') / ratio * 1000)
json.dump(words, open(f'src/videos/{name}/words.json', 'w'), ensure_ascii=False)
print('dur', round(len(Y) / SR / ratio, 2), 'palabras/s', round(len(words) / (len(Y) / SR / ratio), 2))
c = {}
for w in words:
    k = ''.join(ch for ch in w['text'].lower() if ch.isalnum()); c[k] = c.get(k, 0) + 1
    print(f"{k}#{c[k]}@{w['start_ms'] / 1000:.1f}", end=' ')
