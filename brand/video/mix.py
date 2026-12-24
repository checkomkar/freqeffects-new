"""Places the narration against the cuts, ducks the score under it and masters to -14 LUFS. python mix.py WORK_DIR"""
import sys, subprocess, json, re, numpy as np, imageio_ffmpeg
D = sys.argv[1] + '/aud/'; FF = imageio_ffmpeg.get_ffmpeg_exe(); SR = 48000; GAP, TURN = 86 / 24, 51 / 24; N = round((35 + GAP + TURN) * SR)   # GAP: the two studio shots at 26 s, TURN: the logo being traced and spun
def load(f, af='anull', ch=2): return np.frombuffer(subprocess.run([FF, '-v', 'error', '-i', D + f, '-af', af, '-ac', str(ch), '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).reshape(-1, ch).copy()
CHAIN = 'highpass=f=75,equalizer=f=250:t=q:w=1:g=-1.5,equalizer=f=4200:t=q:w=1:g=1.5,acompressor=threshold=-22dB:ratio=3:attack=8:release=140:makeup=4dB'
vo = load('callum.mp3', CHAIN, 1)[:, 0]; T0 = len(vo) / SR; e1 = load('e1.mp3', CHAIN, 1)[:, 0]; T1 = T0 + len(e1) / SR; st = load('st.mp3', CHAIN, 1)[:, 0]; T2 = T1 + len(st) / SR; vo = np.concatenate([vo, e1, st, load('ca.mp3', CHAIN, 1)[:, 0]])   # the closing words are a second take
# (from, to) in the take, start in the film
a = vo[int(13.6 * SR):int(14.2 * SR)]; e = np.convolve(a ** 2, np.ones(1200) / 1200, 'same'); split = 13.6 + e.argmin() / SR; print('klotz/belden split', round(split, 2))
LINES = [(.0, 1.4, .9), (1.72, 2.95, 3.6), (T2 + 6.12, T2 + 8.25, 7.6), (5.8, 9.1, 11.95), (9.45, 11.9, 15.5), (16.1, 17.75, 18.25), (18.03, 20.35, 19.85),
    (12.16, 13.0, 22.12), (13.15, split, 23.12), (split, 14.78, 24.12), (14.84, 15.7, 25.1), (T1 + .02, T1 + 1.5, 26.12), (T1 + 2.18, T1 + 3.5, 27.98), (20.6, 21.85, 26.45 + GAP), (22.05, 22.8, 27.8 + GAP), *((T0 + a, T0 + b, at + GAP + TURN) for a, b, at in [(3.2, 4.4, 29.75), (4.68, 5.5, 30.75), (5.88, 6.95, 31.6), (7.2, 8.45, 32.55)])]
v = np.zeros(N, np.float32)
for s, t, at in LINES:
    c = vo[int(s * SR):int(t * SR)].copy(); f = int(.02 * SR); c[:f] *= np.linspace(0, 1, f); c[-f:] *= np.linspace(1, 0, f); c *= np.clip(.2 / np.sqrt((c[np.abs(c) > .02] ** 2).mean()), .5, 3.2); i = int(at * SR); v[i:i + len(c)] += c
v *= .2 / np.sqrt((v[np.abs(v) > .02] ** 2).mean())
m = load('m2.mp3'); x = int(.03 * SR); k = np.linspace(0, 1, 2 * x)[:, None]
for cut, back in ((25.9, 3.588), (28.35 + 3.588, 2.108)):   # play a few bars again under the studio shots, then under the logo
    c, b = int(cut * SR), int(back * SR); m = np.concatenate([m[:c - x], m[c - x:c + x] * np.sqrt(1 - k) + m[c - b - x:c - b + x] * np.sqrt(k), m[c - b + x:]])
m = m[:N]; m = np.pad(m, ((0, N - len(m)), (0, 0)))
env = np.sqrt(np.convolve(v[::48] ** 2, np.ones(120) / 120, 'same')); duck = np.convolve(np.clip(env / .05, 0, 1), np.hanning(260) / np.hanning(260).sum(), 'same')
t = np.arange(len(duck)) / 1000; lift = np.interp(t, [0, 7, 8.5, 11, 11.2, 31.5 + GAP + TURN, 33 + GAP + TURN, 35 + GAP + TURN], [.62, 1, 1.9, 1.9, 1, 1, 2.5, 7])   # quiet bars before the hit stay audible
g = np.interp(np.arange(N) / 48, np.arange(len(duck)), .72 * lift * (1 - .68 * duck))
mix = m * g[:, None] + v[:, None]; mix[-int(.5 * SR):] *= np.linspace(1, 0, int(.5 * SR))[:, None]
raw = (mix / max(1, np.abs(mix).max())).astype(np.float32).tobytes(); IN = ['-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-']
ln = 'loudnorm=I=-14:TP=-1.5:LRA=11'
j = json.loads(re.search(r'\{[^{}]*\}', subprocess.run([FF, '-hide_banner', *IN, '-af', ln + ':print_format=json', '-f', 'null', '-'], input=raw, capture_output=True).stderr.decode())[0]); print(j)
subprocess.run([FF, '-v', 'error', '-y', *IN, '-af', f"{ln}:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true", '-ar', '48000', D + 'mix.wav'], input=raw, check=True)
r = lambda x: round(20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9), 1)
for s, tt, at in LINES: i, k = int(at * SR), int((at + tt - s) * SR); print(at, 'voice', r(v[i:k]), 'music', r((m * g[:, None])[i:k]))
