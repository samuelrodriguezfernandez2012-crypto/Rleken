"""Cuadra una narracion traducida con los tiempos de la version original (mismo video, otra voz).
Cada segmento de la voz nueva se coloca en el hueco del segmento original (pausas comprimidas + atempo)."""
import json, subprocess, sys, os, wave
import numpy as np
SR = 48000
src_wav, words_txt, en_json, out_wav, out_json = sys.argv[1:6]
anchors = json.loads(sys.argv[6])  # [[palabra_es, n, palabra_en, n], ...]
es = []
for ln in open(words_txt):
    p = ln.split()
    if p: es.append({'text': p[0], 's': int(p[1]) / 1000, 'e': int(p[2]) / 1000})
en = json.load(open(en_json))
def find(ws, key, n, f):
    c = 0
    for i, w in enumerate(ws):
        if f(w).startswith(key):
            c += 1
            if c == n: return i
    raise KeyError(key)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src_wav, '-ac', '1', '-ar', str(SR), '/tmp/es_src.wav'], check=True)
with wave.open('/tmp/es_src.wav') as w:
    A = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
segs = []
for k, (ke, ne, kn, nn) in enumerate(anchors):
    i0 = find(es, ke, ne, lambda w: w['text'].strip('¡¿"'))
    t0 = en[find(en, kn, nn, lambda w: w['text'])]['start_ms'] / 1000
    segs.append((i0, t0))
END_T = en[-1]['end_ms'] / 1000 + 0.3
out = np.zeros(int(SR * (END_T + 3)), np.float32)
words = []
RMIN, RMAX = float(os.environ.get('RMIN', 1.2)), float(os.environ.get('RMAX', 1.75))
prev_end = -1.0
for k, (i0, t0) in enumerate(segs):
    i1 = segs[k + 1][0] if k + 1 < len(segs) else len(es)
    t1 = segs[k + 1][1] if k + 1 < len(segs) else END_T
    ws = es[i0:i1]
    # trozos de palabras con pausas internas comprimidas a 0.10 s
    pieces, times, cur = [], [], 0.0
    a = max(0.0, ws[0]['s'] - 0.03)
    for j, w in enumerate(ws):
        nxt = ws[j + 1]['s'] if j + 1 < len(ws) else None
        b = w['e'] + 0.04
        if nxt is not None and nxt - w['e'] <= 0.16:
            continue  # sigue el mismo trozo
        pieces.append(A[int(a * SR):int(b * SR)])
        times.append(a)
        if nxt is not None:
            pieces.append(np.zeros(int(0.10 * SR), np.float32))
            times.append(None)
            a = nxt - 0.03
    # mapa de tiempos original -> comprimido
    seg = np.concatenate(pieces)
    def cmap(t):
        pos = 0.0
        for p, st in zip(pieces, times):
            L = len(p) / SR
            if st is not None and st <= t <= st + L: return pos + (t - st)
            pos += L
        return pos
    t0 = max(t0, prev_end + 0.06)  # si el anterior se alargo, este empieza un poco despues
    slot = t1 - t0 - 0.1
    L = len(seg) / SR
    r = min(RMAX, max(RMIN, L / max(slot, 0.1)))
    if r != 1.0:
        tmpi, tmpo = '/tmp/es_seg_in.wav', '/tmp/es_seg_out.wav'
        with wave.open(tmpi, 'wb') as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(seg, -1, 1) * 32767).astype(np.int16).tobytes())
        filt = f'atempo={min(r,2.0):.4f}' + (f',atempo={r/2.0:.4f}' if r > 2.0 else '')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmpi, '-af', filt, tmpo], check=True)
        with wave.open(tmpo) as w:
            seg2 = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
    else:
        seg2 = seg
    st = int(t0 * SR)
    out[st:st + len(seg2)] += seg2[:len(out) - st]
    prev_end = t0 + len(seg2) / SR
    for w in ws:
        words.append({'text': w['text'], 'start_ms': round((t0 + cmap(w['s']) / r) * 1000), 'end_ms': round((t0 + cmap(w['e']) / r) * 1000)})
    print(f"{k:2d} {t0:6.2f}-{t1:6.2f} slot {slot:5.2f} voz {L:5.2f} x{r:4.2f}  {' '.join(w['text'] for w in ws)[:60]}")
n = int(SR * (END_T + 0.4))
with wave.open(out_wav, 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(out[:n], -1, 1) * 32767).astype(np.int16).tobytes())
json.dump(words, open(out_json, 'w'), ensure_ascii=False, indent=0)
