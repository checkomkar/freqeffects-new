"""Cuts the brand film. python edit.py WORK_DIR w|t [--stills 1.5,7,12]
WORK_DIR holds clip/*.mp4 (live action), f3/out/* (3D frames from ../plug/film.py), f3/logo_w|t/* (from logo3d.py), aud/mix.wav, logo.png, head.ttf, big.ttf"""
import sys, os, subprocess, functools
import numpy as np, imageio_ffmpeg
from PIL import Image, ImageDraw, ImageFilter, ImageFont
D, shape = sys.argv[1], sys.argv[2]; tall = shape == 't'; W, H = (1080, 1920) if tall else (1920, 1080); FPS = 24; FF = imageio_ffmpeg.get_ffmpeg_exe()
HERE = os.path.dirname(os.path.abspath(__file__)); PHOTOS = os.path.join(HERE, '../../public/images/cables')
GAP = 86 / 24   # the studio shots, added later: everything from the stage on moves by this much
TURN = 51 / 24   # extra time for the closing logo to be traced, filled and spun
END = 35 + GAP + TURN
# start, kind, source, in-point (s), title, title delay
CUTS = [
    (0.0, 'clip', 'guitar', 0.0, 'You chose | the guitar', .8), (3.1, 'clip', 'amp', .3, 'You chose | the amp', .45),
    (6.0, '3d', 'reveal', 0, 'One cable | carries | it all', 1.5),
    (13.3, 'clip', 'solder', .2, 'Made by hand | in India', .1), (15.3, '3d', 'explode', 0, 'Neutrik | at both | ends', .3),
    (18.1, 'clip', 'cut', .7, 'Cut to | your length', .2), (19.8, '3d', 'joint', 0, 'Soldered | joint by joint', .15),
    (21.98, 'photo', 'mogami-2524-instrument-cable-ss', 0, 'Mogami', 0), (22.98, 'photo', 'klotz-my206-xlr-cable', 0, 'Klotz', 0),
    (23.98, 'photo', 'belden-instrument-cable-sr', 0, 'Belden', 0), (24.98, 'photo', 'spectra-instrument-cable', 0, 'Spectra', 0),
    (26.0, 'clip', 'home', .2, 'Your home | studio', .05), (26 + GAP / 2, 'clip', 'pro', .2, 'The pro | studio', .05),
    (26.0 + GAP, 'clip', 'stage', 1.1, 'So all you hear | is you', .5), (28.8 + GAP, 'end', None, 0, None, 0), (END, None, None, 0, None, 0)]

ease = lambda t: 1 - (1 - np.clip(t, 0, 1)) ** 4
@functools.lru_cache(2)
def clip(name):
    p = subprocess.run([FF, '-v', 'error', '-i', f'{D}/clip/{name}-{shape}.mp4', '-vf', f'scale={W}:{H}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
    return np.frombuffer(p, np.uint8).reshape(-1, H, W, 3)
def wrap(text, font, width):
    if tall and '|' in text: return [q.strip() for q in text.split('|')]
    lines = ['']
    for w in text.replace('|', '').split():
        q = (lines[-1] + ' ' + w).strip()
        if font.getlength(q) > width and lines[-1]: lines.append(w)
        else: lines[-1] = q
    return lines
def type_(im, text, font, x, y, t, color, lead=1.06, track=-.03):
    """Lines rise out of a mask, one after the other."""
    size = font.size; lh = round(size * lead)
    for i, line in enumerate(wrap(text, font, W * .84)):
        k = ease((t - .07 * i) / .55)
        if k <= 0: continue
        m = Image.new('L', (W, round(size * 1.3)), 0); d = ImageDraw.Draw(m); cx = 4.
        for a, b in zip(line, line[1:] + ' '):
            d.text((cx, (1 - k) * size * 1.15), a, font=font, fill=255); cx += font.getlength(a + b) - font.getlength(b) + track * size
        im.paste(Image.new('RGB', m.size, color), (round(x), round(y + i * lh)), m)
HEAD = ImageFont.truetype(f'{D}/head.ttf', 104 if tall else 92); BIG = ImageFont.truetype(f'{D}/big.ttf', 212 if tall else 148)
MX, TY = (84, 1290) if tall else (120, None)
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
SHADE = 1 - .62 * np.clip((yy / H - .45) / .4, 0, 1)[..., None] * (1 if tall else np.clip(1.25 - xx / W, 0, 1)[..., None])
# upright cut: slide the plug clear of the title, or let it sink into black above it
UPRIGHT = {'joint': (0, -230), 'explode': (225, 0), 'reveal': (260, 0)}
FLOOR = np.clip((1300 - yy) / 260, 0, 1)[..., None] ** 1.5
logo = Image.open(f'{D}/logo.png'); lw = 860 if tall else 820; logo = logo.resize((lw, round(lw * logo.height / logo.width)), Image.LANCZOS)
WORDS = [(0, 466, 2.0 + TURN), (466, 885, 2.85 + TURN), (885, 1400, 3.8 + TURN)]   # tagline word: left, right in the 1400 px logo, second it is spoken
def tagline(size, t):
    a = np.ones(size[::-1], np.float32); q = size[0] / 1400
    for x0, x1, s in WORDS: a[round(505 * q):, round(x0 * q):round(x1 * q)] = np.clip((t - s) / .3, 0, 1)
    a[round(390 * q):round(490 * q)] = np.clip((t - 2.95 - .6 * np.arange(size[0]) / size[0]) / .3, 0, 1)   # the name is wiped in as it is spoken
    return a
step_ = lambda x: float(np.clip(x, 0, 1) ** 2 * (3 - 2 * np.clip(x, 0, 1)))
def ending(t, dur):
    """Traced in light, filled with gold, one fast turn, then the flat white artwork."""
    z = 1 + .03 * max(0, (t - 3.3) / (dur - 3.3)) ** 1.6; L = logo.resize((round(lw * z), round(logo.height * z)), Image.LANCZOS); k = float(np.clip((t - 3.0) / .2, 0, 1)); q = L.width / 1400
    A = np.asarray(L.getchannel('A')) * tagline(L.size, t); y0, y1 = round(390 * q), round(490 * q); slide = round(34 * q * (1 - ease((t - 2.95) / 1.0))); A[y0:y1] = np.roll(A[y0:y1], slide, 1); A[:y0] *= k
    flat = np.zeros((H, W), np.float32); x, y = (W - L.width) // 2, (H - L.height) // 2; flat[y:y + L.height, x:x + L.width] = A
    if t > 3.6: return Image.fromarray(np.repeat(flat[..., None], 3, 2).astype(np.uint8))
    p = np.asarray(Image.open(f'{D}/f3/logo_{shape}/{min(77, round(t * FPS)):03d}.png'), np.float32) / 255; a = p[..., 3:] * (k < 1); src = p[..., :3] * a   # stays fully lit until the flat mark has covered it
    u = np.clip((t - 1.85) / 1.3, 0, 1); spin = float(np.exp(-((u - .42) / .16) ** 2)); d = round(9 * spin * W / 1920 * (1.6 if tall else 1))
    if d: src = np.stack([np.roll(src[..., 0], d, 1), src[..., 1], np.roll(src[..., 2], -d, 1)], 2)   # colours part for a moment in the fast turn
    glow = 1 - step_((t - 2.6) / .55); small = Image.fromarray((np.clip(src - .25, 0, 1) * 255).astype(np.uint8)).resize((W // 4, H // 4), Image.BILINEAR); b = 0
    for rad, amt in ((3, .5), (11, .55), (34, .7)): b = b + amt * np.asarray(small.filter(ImageFilter.GaussianBlur(rad)).resize((W, H), Image.BILINEAR), np.float32) / 255
    f = step_((t - .1) / 1.5) * (1 - step_((t - 2.35) / .8)); gx, gy = W * (.92 - .25 * min(t / 3, 1)), H * (.95 - .3 * min(t / 3, 1)); m = max(W, H)
    back = f * (np.exp(-(((xx - gx) ** 2 + (yy - gy) ** 2) / (2 * (.30 * m) ** 2)))[..., None] * BACK[0] + np.exp(-(((xx - W * .1) ** 2 + (yy - H * .12) ** 2) / (2 * (.22 * m) ** 2)))[..., None] * BACK[1])
    out = back * (1 - a) + src; out = 1 - (1 - np.clip(out, 0, 1)) * (1 - np.clip(b * glow * .8, 0, 1)); out = np.maximum(out, flat[..., None] / 255)
    return Image.fromarray((np.clip(out + RNG.normal(0, .004, (H, W, 1)) * (out > .003), 0, 1) * 255).astype(np.uint8))
RNG = np.random.default_rng(1); BACK = np.array({'red': ((.42, .02, .035), (.10, .004, .01)), 'warm': ((.36, .27, .15), (.10, .085, .06))}[os.environ.get('BACK', 'red')], np.float32)
@functools.lru_cache(1)
def photo(name):
    im = Image.open(f'{PHOTOS}/{name}.jpg').convert('RGB'); a = np.asarray(im, np.float32); bg = np.median(np.concatenate([a[:40].reshape(-1, 3), a[-40:].reshape(-1, 3)]), 0); return im, bg
def frame(n):
    s = n / FPS; i = max(j for j, c in enumerate(CUTS) if c[0] <= s + 1e-6); t0, kind, src, inp, title, delay = CUTS[i]; t = s - t0; dur = CUTS[i + 1][0] - t0; shade = False
    if kind == 'clip':
        c = clip(src); a = c[min(len(c) - 1, round((inp + t) * FPS))]; im = Image.fromarray((a * SHADE).astype(np.uint8))
        if n < 12: im = Image.blend(Image.new('RGB', im.size), im, n / 12)
    elif kind == '3d':
        fs = sorted(os.listdir(f'{D}/f3/out/{src}')); p = Image.open(f'{D}/f3/out/{src}/{fs[min(len(fs) - 1, round(t * FPS))]}').convert('RGBA')
        if tall: p = p.transpose(Image.ROTATE_90)
        im = Image.new('RGB', (W, H)); im.paste(p, UPRIGHT.get(src, (0, 0)) if tall else (0, 0), p)
        if tall and src == 'joint': im = Image.fromarray((np.asarray(im) * FLOOR).astype(np.uint8))
        if src == 'reveal':   # up from black, then to full light on the first hit of the music
            im = Image.blend(Image.new('RGB', im.size), im, float(.82 * np.clip(t / 1.3, 0, 1) + .18 * np.clip((t - 5.25) / .12, 0, 1)))
            if t > 5.25: title = None
    elif kind == 'photo':
        ph, bg = photo(src); z = 1.0 + .05 * ease(t / dur) ; pw = round((1230 if tall else 1440) * z); q = ph.resize((pw, pw * 3 // 4), Image.LANCZOS)
        cx, cy = (W / 2, 1120) if tall else (1265, H / 2); a = np.minimum.reduce(np.meshgrid(np.minimum(np.arange(pw), np.arange(pw)[::-1]), np.minimum(np.arange(q.height), np.arange(q.height)[::-1])))
        m = Image.fromarray((np.clip(a / 130, 0, 1) * 255).astype(np.uint8)); im = Image.new('RGB', (W, H), tuple(int(v) for v in bg)); im.paste(q, (round(cx - pw / 2), round(cy - q.height / 2)), m)
        type_(im, title, BIG, *((MX, 360) if tall else (MX - 10, 96)), t + .12, (0, 0, 0), track=-.04); title = None
    else:
        im = ending(t, dur)
    if title:
        rows = len(wrap(title, HEAD, W * .84))
        type_(im, title, HEAD, MX, TY if tall else H - 110 - rows * HEAD.size * 1.06, t - delay, (255, 255, 255))
    return im
if '--stills' in sys.argv:
    for s in sys.argv[sys.argv.index('--stills') + 1].split(','): frame(round(float(s) * FPS)).save(f'{D}/st_{shape}_{float(s):05.2f}.jpg')
    sys.exit()
out = subprocess.Popen([FF, '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-i', f'{D}/aud/mix.wav', '-vf', 'noise=alls=3:allf=t', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p',
    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', '-t', str(END), f'{D}/film-{shape}.mp4'], stdin=subprocess.PIPE)
for n in range(round(END * FPS)): out.stdin.write(frame(n).tobytes())
out.stdin.close(); sys.exit(out.wait())
