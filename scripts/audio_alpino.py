"""Sonido de la prueba de alpinismo: viento, pisadas, bastones que se clavan y respiracion (todo por codigo)."""
import numpy as np, subprocess, wave
SR, D, PER, STOP = 48000, 11.0, 0.92, 5.5
N = int(SR * D); r = np.random.default_rng(4); t = np.arange(N) / SR
def band(x, lo, hi):
    F = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(F * np.exp(-np.maximum(0, lo - f) / (lo * 0.3)) * np.exp(-np.maximum(0, f - hi) / (hi * 0.3)), len(x))
def nz(x): return x / np.abs(x).max()
gust = 0.6 + 0.25 * np.sin(t * 0.9 + 1) + 0.15 * np.sin(t * 2.3); rise = 1 + 0.7 * np.clip((t - 5.8) / 2, 0, 1)
out = nz(band(r.standard_normal(N), 90, 500)) * 0.3 * gust * rise + nz(band(r.standard_normal(N), 600, 1300)) * 0.09 * gust ** 2 * rise
def put(x, a, g):
    i = int(a * SR)
    if i < 0: x = x[-i:]; i = 0
    x = x[: N - i]; out[i:i + len(x)] += x * g
def crunch(d, lo, hi):
    n = int(SR * d); q = np.arange(n) / n; g = np.repeat(r.random(n // 160 + 1) ** 3, 160)[:n]; return nz(band(r.standard_normal(n) * g, lo, hi)) * np.sin(np.pi * np.minimum(1, q * 1.02)) ** 0.6 * np.exp(-q * 2)
for k in range(7): # pisada: golpe sordo del talon + nieve que se comprime + bota que empuja al salir
    if k * PER > STOP + 0.2: break
    v = 0.85 + 0.3 * r.random(); put(crunch(0.42, 300 + 80 * (k % 2), 3400), k * PER - 0.03, 0.46 * v); put(crunch(0.22, 700, 5200), (k + 0.62) * PER, 0.13)
    n = int(SR * 0.16); z = np.arange(n) / SR; put(np.sin(2 * np.pi * (70 - 90 * z) * z) * np.exp(-z * 26), k * PER, 0.42 * v)
for sd in (0, 1):
    for i in range(9):
        a = (i * 2 + sd - 0.07) * PER
        if -0.1 < a < STOP + 0.2: put(crunch(0.13, 1200, 7500), a, 0.6); n = int(SR * 0.1); q = np.arange(n) / SR; put(np.sin(2 * np.pi * 140 * q) * np.exp(-q * 45), a, 0.35)
put(crunch(0.13, 1200, 7500), 0.02, 0.6)
for a in np.arange(0.5, D - 1, 1.3): n = int(SR * 0.75); q = np.arange(n) / n; put(nz(band(r.standard_normal(n), 500, 2200)) * np.sin(np.pi * q) ** 2, a, 0.1)
out *= np.minimum(1, (D - t) / 0.4); out = out / np.abs(out).max() * 0.9
with wave.open('/tmp/alp.wav', 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype(np.int16).tobytes())
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', '/tmp/alp.wav', '-af', 'loudnorm=I=-16:TP=-1.5', '-ar', '48000', 'public/alpino/sonido.wav'], check=True)
