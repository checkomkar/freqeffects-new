"""Joins the recorded shots with the brand film's gold logo and voice sign-off. python cut.py w|t OUT.mp4"""
import sys, subprocess, json, re, numpy as np, imageio_ffmpeg
FF = imageio_ffmpeg.get_ffmpeg_exe(); f, out = sys.argv[1:3]; SR = 48000; A = '../aud/'
SHOTS = [('film', 9.5), ('choice', 2.8), ('pull', 2.6), ('product', 2.55), ('build', 2.35), ('custom', 2.4)]
BODY = sum(round(t * 60) for _, t in SHOTS) / 60; FROM, TAIL = 32.383, 8.327          # logo start in the brand film, and how long it runs
RAW = 26.687 - BODY                                                                   # the score then reaches the logo exactly where the film has it
load = lambda p, *a: np.frombuffer(subprocess.run([FF, '-v', 'error', *a, '-i', p, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).reshape(-1, 2).copy()
m = load(A + 'm2.mp3')[round(RAW * SR):][:round((BODY + .1) * SR)]; film = load(A + 'mix.wav')[round((FROM - .1) * SR):]
hit = 10.99 - RAW; t = np.arange(len(m)) / SR
m *= np.interp(t, [0, .25, hit - 1, hit - .05, hit, BODY], [0, 5, 7, 5, 1, 1])[:, None]                         # the quiet bars before the first hit are lifted
r = lambda x: np.sqrt((x ** 2).mean()); n = round(.2 * SR); k = np.linspace(0, 1, n)[:, None]
m[round((hit) * SR):] *= .19 / r(m[round(hit * SR):])
m = np.tanh(m * 1.0); a = np.concatenate([m[:-n], m[-n:] * np.sqrt(1 - k) + film[:n] * np.sqrt(k), film[n:]])
N = round((BODY + TAIL) * SR); a = np.pad(a, ((0, max(0, N - len(a))), (0, 0)))[:N].astype(np.float32); raw = a.tobytes(); IN = ['-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-']
print('hit at', round(hit, 2), 'quiet', r(a[:int(hit * SR)]), 'loud', r(a[int(hit * SR):int(BODY * SR)]), 'logo', r(a[int(BODY * SR):]))
ln = 'loudnorm=I=-14:TP=-1.5:LRA=11'; j = json.loads(re.search(r'\{[^{}]*\}', subprocess.run([FF, '-hide_banner', *IN, '-af', ln + ':print_format=json', '-f', 'null', '-'], input=raw, capture_output=True).stderr.decode())[0]); print(j['input_i'], j['input_tp'])
subprocess.run([FF, '-v', 'error', '-y', *IN, '-af', f"{ln}:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true", '-ar', '48000', f'a_{f}.wav'], input=raw, check=True)
name = {'w': '16x9', 't': '9x16'}[f]; src = f'D:/Projects/freqeffects/brand/video/final/freqeffects-film-{name}.mp4'; W, H = (1920, 1080) if f == 'w' else (1080, 1920)
import os
for s, t in SHOTS: assert len(os.listdir(f'frames/{f}_{s}')) == round(t * 60), s
inp = sum([['-framerate', '60', '-i', f'frames/{f}_{s}/%05d.jpg'] for s, _ in SHOTS], []); q = len(SHOTS)
fc = ''.join(f'[{i}:v]scale={W}:{H}:in_range=pc:in_color_matrix=bt601:out_range=tv:out_color_matrix=bt709:flags=lanczos,format=yuv420p,setsar=1,settb=1/60[v{i}];' for i in range(q)) + f'[{q}:v]fps=60,format=yuv420p,setsar=1,settb=1/60[v{q}];' + ''.join(f'[v{i}]' for i in range(q + 1)) + f'concat=n={q + 1}:v=1[v]'
subprocess.run([FF, '-v', 'error', '-y', *inp, '-ss', str(FROM), '-i', src, '-i', f'a_{f}.wav', '-filter_complex', fc, '-map', '[v]', '-map', f'{q + 1}:a', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-threads', '5', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', '-t', f'{BODY + TAIL:.3f}', out], check=True)
