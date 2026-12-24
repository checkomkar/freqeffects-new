"""Neutrik NP2X-B style plug, modelled from the maker's photos, plus the scroll animation.
blender -b --factory-startup -P plug.py -- OUT_DIR [--frames 0,40] [--scale 50] [--samples 64]
Units: 1 Blender unit = 10 mm. Tip points to -X, cable runs to +X."""
import bpy, sys, math, json, os
import numpy as np
from mathutils import Vector, Matrix
from bpy_extras.object_utils import world_to_camera_view

argv = sys.argv[sys.argv.index('--') + 1:]
OUT = argv[0]
def arg(k, d): return argv[argv.index(k) + 1] if k in argv else d
SCALE, SAMPLES = int(arg('--scale', 100)), int(arg('--samples', 64))
N = 110
frames = [int(f) for f in arg('--frames', ','.join(map(str, range(N)))).split(',')]
HERE = os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene

# ---------- materials
def mat(name, color, metal=0., rough=.4, grain=0., grain_scale=60, coat=0., trans=0., attr=None):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Metallic'].default_value = metal
    b.inputs['Roughness'].default_value = rough
    b.inputs['Coat Weight'].default_value = coat
    b.inputs['Transmission Weight'].default_value = trans
    if grain:
        n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = grain_scale; n.inputs['Detail'].default_value = 3
        c = nt.nodes.new('ShaderNodeTexCoord'); bu = nt.nodes.new('ShaderNodeBump')
        bu.inputs['Strength'].default_value = grain; bu.inputs['Distance'].default_value = .02
        nt.links.new(c.outputs['Object'], n.inputs['Vector']); nt.links.new(n.outputs['Fac'], bu.inputs['Height']); nt.links.new(bu.outputs['Normal'], b.inputs['Normal'])
    if attr:
        a = nt.nodes.new('ShaderNodeAttribute'); a.attribute_name = attr
        mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'
        mx.inputs[6].default_value = (*color, 1); mx.inputs[7].default_value = (.95, .95, .95, 1)
        nt.links.new(a.outputs['Fac'], mx.inputs[0]); nt.links.new(mx.outputs[2], b.inputs['Base Color'])
    return m
GOLD = mat('gold', (1., .66, .22), 1, .16, .04, 90)
SHELL = mat('shell', (.045, .045, .048), .8, .34, .3, 70)
CROWN = mat('crown', (.06, .06, .063), 0, .36, .08, 60)
RUBBER = mat('rubber', (.008, .008, .009), 0, .5, .1, 60)
PLASTIC = mat('plastic', (.012, .012, .013), 0, .3)
CHUCK = mat('chuck', (.03, .03, .032), 0, .42)
JACKET = mat('jacket', (.012, .012, .012), 0, .48, .06, 40)
COPPER = mat('copper', (.95, .48, .27), 1, .28)
CLEAR = mat('dielectric', (.86, .88, .9), 0, .25, 0, 1, .3)
SOLDER = mat('solder', (.8, .81, .83), 1, .3, .1, 40)
RED = mat('sleeve', (.62, .008, .012), 0, .33, 0, 1, .2, 0, 'print')

# ---------- geometry
root = bpy.data.objects.new('root', None); S.collection.objects.link(root)
def group(n):
    e = bpy.data.objects.new(n, None); S.collection.objects.link(e); e.parent = root; return e
G = {k: group(k) for k in ('shell', 'contact', 'chuck', 'boot', 'sleeve', 'cable')}

def surf(name, X, R, mats, parent, face_mat=None, attr=None, nt=256, center=None):
    """X: (n,) or (n,nt); R: (n,) or (n,nt), in mm. Swept round the X axis."""
    X = np.asarray(X, float); R = np.asarray(R, float); n = len(X)
    if R.ndim == 2: nt = R.shape[1]
    if X.ndim == 1: X = np.repeat(X[:, None], nt, 1)
    if R.ndim == 1: R = np.repeat(R[:, None], nt, 1)
    th = np.linspace(0, 2 * np.pi, nt, endpoint=False)
    # theta 0 faces the camera (-Y), so prints sit at theta 0
    Y = -R * np.cos(th); Z = R * np.sin(th)
    if center is not None: Y = Y + center[:, 1:2]; Z = Z + center[:, 2:3]
    v = np.stack([X, Y, Z], -1).reshape(-1, 3) / 10
    i, j = np.meshgrid(np.arange(n - 1), np.arange(nt), indexing='ij'); k = (j + 1) % nt
    f = np.stack([i * nt + j, i * nt + k, (i + 1) * nt + k, (i + 1) * nt + j], -1).reshape(-1, 4)
    me = bpy.data.meshes.new(name)
    me.vertices.add(len(v)); me.vertices.foreach_set('co', v.ravel())
    me.loops.add(f.size); me.loops.foreach_set('vertex_index', f.ravel())
    me.polygons.add(len(f)); me.polygons.foreach_set('loop_start', np.arange(0, f.size, 4)); me.polygons.foreach_set('loop_total', np.full(len(f), 4))
    for m in (mats if isinstance(mats, list) else [mats]): me.materials.append(m)
    if face_mat is not None: me.polygons.foreach_set('material_index', face_mat[:-1].ravel().astype(int))
    me.polygons.foreach_set('use_smooth', np.ones(len(f), bool))
    if attr is not None:
        a = me.attributes.new('print', 'FLOAT', 'POINT'); a.data.foreach_set('value', attr.ravel())
    me.update(); me.validate()
    o = bpy.data.objects.new(name, me); S.collection.objects.link(o); o.parent = parent; return o

def lathe(name, pts, m, parent, bevel=.12):
    """Profile of (x, r) corners in mm; corners get a small round."""
    P = [np.array(p, float) for p in pts]; out = [P[0]]
    for a, b, c in zip(P, P[1:], P[2:]):
        d1, d2 = a - b, c - b; l1, l2 = np.linalg.norm(d1), np.linalg.norm(d2); q = min(bevel, l1 * .45, l2 * .45)
        s, e = b + d1 / l1 * q, b + d2 / l2 * q
        for t in np.linspace(0, 1, 6): out.append((1 - t) ** 2 * s + 2 * t * (1 - t) * b + t * t * e)
    out.append(P[-1]); out = np.array(out)
    return surf(name, out[:, 0], np.maximum(out[:, 1], 1e-3), m, parent, nt=160)

def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def bitmap(path):
    im = bpy.data.images.load(path); w, h = im.size
    a = np.array(im.pixels[:]).reshape(h, w, 4); return a[..., 3] * a[..., 0]
def sample(img, u, v):
    """u, v in 0..1 with v up; zero outside."""
    h, w = img.shape; inside = (u >= 0) & (u < 1) & (v >= 0) & (v < 1)
    return np.where(inside, img[np.clip((v * h).astype(int), 0, h - 1), np.clip((u * w).astype(int), 0, w - 1)], 0)

# contact: one-piece tip, insulator ring, sleeve, collar
c = G['contact']
lathe('tip', [(0, 0), (.05, .45), (2.75, 2.95), (3.25, 3.12), (3.75, 3.0), (4.7, 2.15), (5.5, 1.9), (6.2, 2.05), (7.0, 2.75), (7.5, 2.95), (8.5, 2.95), (8.5, 1)], GOLD, c, .35)
lathe('ring', [(8.45, 1), (8.45, 3.12), (9.9, 3.12), (9.9, 1)], PLASTIC, c)
lathe('barrel', [(9.85, 1), (9.85, 3.17), (28.3, 3.17), (28.3, 4.1), (29.2, 4.75), (31.2, 4.75), (31.2, 5.2), (33, 5.2), (33, 4)], GOLD, c, .2)
xs = np.linspace(33, 39, 400); lathe_r = 4.75 + .22 * np.sin(xs * 2 * np.pi / .9)
surf('thread', xs, lathe_r, GOLD, c)
lathe('body', [(38.9, 1), (38.9, 5.05), (42.5, 5.05), (43, 4.5), (43, 0)], PLASTIC, c)
# solder lugs: a half cup for the shield, a small tongue for the core
def lug(name, x0, x1, r, a0, a1, th=.35):
    xs = np.linspace(x0, x1, 40); tt = np.linspace(a0, a1, 40); V = []; F = []
    for rr in (r, r + th):
        for x in xs:
            for t in tt: V.append((x / 10, -rr * math.cos(t) / 10, rr * math.sin(t) / 10))
    n = 40; q = lambda s, i, j: s * n * n + i * n + j
    for i in range(n - 1):
        for j in range(n - 1): F += [(q(0, i, j), q(0, i + 1, j), q(0, i + 1, j + 1), q(0, i, j + 1)), (q(1, i, j), q(1, i, j + 1), q(1, i + 1, j + 1), q(1, i + 1, j))]
    for i in range(n - 1):
        for j in (0, n - 1): F.append((q(0, i, j), q(1, i, j), q(1, i + 1, j), q(0, i + 1, j)))
        for e in (0, n - 1): F.append((q(0, e, i), q(0, e, i + 1), q(1, e, i + 1), q(1, e, i)))
    me = bpy.data.meshes.new(name); me.from_pydata(V, [], F); me.materials.append(GOLD); me.update()
    o = bpy.data.objects.new(name, me); S.collection.objects.link(o); o.parent = c
    o.modifiers.new('n', 'WEIGHTED_NORMAL'); return o
lug('cup', 42.8, 56, 3.6, math.radians(-150), math.radians(-30))
lug('tongue', 42.8, 47.5, .85, math.radians(-170), math.radians(-10), .3)

# shell: tapered body, embossed oval with lettering, four rows of grip grooves
x = np.linspace(30, 62, 900); nt = 1400; th = np.linspace(-np.pi, np.pi, nt, endpoint=False); TH = np.roll(th, nt // 2)
XX, TT = np.meshgrid(x, TH, indexing='ij')
rbase = np.interp(x, [30, 44, 50, 62], [7.25, 7.25, 7.05, 6.45]); k = 25; rbase = np.convolve(np.pad(rbase, k, 'edge'), np.ones(2 * k + 1) / (2 * k + 1), 'valid')
R = np.repeat(rbase[:, None], nt, 1); W = bitmap(os.path.join(HERE, 'neutrik.png'))
for off in (0, np.pi):                     # one oval on each side
    a = (TT - off + np.pi) % (2 * np.pi) - np.pi; arc = a * 7.1; u = (XX - 45.2) / 11.2
    half = 3.5 * np.clip(1 - np.abs(u) ** 2.2, 0, 1); d = half - np.abs(arc)
    R += -.28 * ss(0, .5, d) + .14 * np.exp(-((d - .0) / .22) ** 2) * (np.abs(u) < 1.02)
    R += .42 * sample(W, (XX - 37.6) / 15.2, (arc + 1.35) / 2.7)
    seg = ss(.42, .47, np.abs(a)) * (1 - ss(1.36, 1.41, np.abs(a)))
    for g in (53.6, 55.4, 57.2, 59.0): R -= .42 * seg * ss(0, .25, .62 - np.abs(XX - g))
ends = np.minimum(XX - 30, 1.3); R -= 1.3 - np.sqrt(np.clip(1.3 ** 2 - (1.3 - ends) ** 2, 0, None))
R -= .25 * ss(.35, 0, 62 - XX)
surf('shell', x, R, SHELL, G['shell'])
lathe('shell_lip', [(30, 5.95), (30.0, 5.05), (30.6, 4.9), (61.8, 4.9), (61.95, 6.2)], SHELL, G['shell'], .25)

# boot: hard crown with a three-point wave over soft rubber
x = np.linspace(62.15, 80, 700); XX, TT = np.meshgrid(x, TH, indexing='ij')
rb = np.interp(x, [62, 66, 80], [6.35, 6.2, 4.7]); rb = np.convolve(np.pad(rb, 30, 'edge'), np.ones(61) / 61, 'valid')
wave = np.cos(3 * TT + np.pi); edge = 69.4 + 4.6 * np.sign(wave) * np.abs(wave) ** .75
up = 1 - ss(-.12, .12, XX - edge); R = rb[:, None] - .5 * (1 - up) * ss(.9, 0, XX - edge) - .12 * (1 - up)
R -= .3 * ss(.4, 0, XX - 62.15); e = np.minimum(80 - XX, 1.4); R -= 1.4 - np.sqrt(np.clip(1.96 - (1.4 - e) ** 2, 0, None))
surf('boot', x, R, [CROWN, RUBBER], G['boot'], (up < .5))
lathe('boot_in', [(62.2, 6.0), (62.2, 5.1), (64, 4.9), (78, 3.4), (80, 3.3), (80, 3.4)], RUBBER, G['boot'])
# threaded nose that screws into the shell
xs = np.linspace(57.5, 62.3, 300); surf('boot_thread', xs, 4.65 + .16 * np.sin(xs * 2 * np.pi / 1.0), CROWN, G['boot'])
lathe('nose', [(57.5, 4.65), (57.5, 3.9), (62, 3.9)], CROWN, G['boot'])

# chuck: the clamp that grips the jacket. Four jaws cut by slots
x = np.linspace(46, 63, 420); XX, TT = np.meshgrid(x, TH[::2], indexing='ij')
rc = np.interp(x, [46, 47, 56, 63], [4.35, 4.55, 4.5, 3.75]); R = np.repeat(rc[:, None], XX.shape[1], 1)
slot = np.abs((TT + np.pi / 4) % (np.pi / 2) - np.pi / 4) * 4.4
R -= .85 * ss(.5, .38, slot) * ss(50.5, 51, XX)
R -= .3 * (np.sin(XX * 2 * np.pi / 1.5) > .3) * (XX < 50.2) * (XX > 46.6)
surf('chuck', x, R, CHUCK, G['chuck'])
lathe('chuck_in', [(46, 4.3), (46, 3.35), (63, 3.1), (63, 3.7)], CHUCK, G['chuck'])

# cable: jacket, braid gathered to the cup, dielectric, core
cb = G['cable']
lathe('jacket', [(54, 1.5), (54, 3.0), (900, 3.0)], JACKET, cb, .15)
lathe('cond_layer', [(50.5, 1.3), (50.5, 1.78), (54.2, 1.78)], RUBBER, cb, .06)
lathe('dielectric', [(47.6, .4), (47.6, 1.45), (51, 1.45)], CLEAR, cb, .1)
def wire(name, pts, r, m):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r / 10; cu.bevel_resolution = 3; cu.resolution_u = 8
    sp = cu.splines.new('NURBS'); sp.points.add(len(pts) - 1)
    for p, q in zip(sp.points, pts): p.co = (q[0] / 10, q[1] / 10, q[2] / 10, 1)
    sp.use_endpoint_u = True; cu.materials.append(m); o = bpy.data.objects.new(name, cu); S.collection.objects.link(o); o.parent = cb
for i in range(12):
    a = i / 12 * 2 * math.pi; ex = .36 * (i % 3)
    wire(f'core{i}', [(48 - 2.9 * t, -(.16 + .1 * (i % 3)) * math.cos(a + 5 * t), (.16 + .1 * (i % 3)) * math.sin(a + 5 * t) - .25 * t) for t in np.linspace(0, 1, 8)], .1, COPPER)
for i in range(46):                         # braid sweeps down into the cup
    a = i / 46 * 2 * math.pi; rr = 1.95; pts = []
    for t in np.linspace(0, 1, 9):
        s = float(ss(.05, .75, t)); ang = a + 1.3 * t; q = (i % 7) / 7 * .75
        y = -rr * math.cos(ang) * (1 - s) + -q * math.cos(i * 2.4 + 7 * t) * s; z = rr * math.sin(ang) * (1 - s) + (-2.75 + q * math.sin(i * 2.4 + 7 * t)) * s
        pts.append((54.6 - 8.4 * t, y, z))
    wire(f'braid{i}', pts, .13, COPPER)
def blob(name, loc, sc):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=32, radius=.1, location=[q / 10 for q in loc]); o = bpy.context.object
    o.name = name; o.scale = sc; o.data.materials.append(SOLDER); bpy.ops.object.shade_smooth(); o.parent = cb
    tx = bpy.data.textures.new(name, 'CLOUDS'); tx.noise_scale = .12; d = o.modifiers.new('d', 'DISPLACE'); d.texture = tx; d.strength = .02
blob('joint_core', (45.0, 0, -.35), (1.75, .95, .8)); blob('joint_shield', (46.6, 0, -2.75), (2.3, 1.7, .95))

# red heat-shrink with our mark printed on it
x = np.linspace(86, 112, 760); XX, TT = np.meshgrid(x, TH, indexing='ij')
R = np.full_like(XX, 3.4); e = np.minimum(np.minimum(XX - 86, 112 - XX), .35); R -= .35 - np.sqrt(np.clip(.35 ** 2 - (.35 - e) ** 2, 0, None))
MK = bitmap(os.path.join(HERE, 'mark.png')); asp = MK.shape[1] / MK.shape[0]; Hh = 3.6; pr = np.zeros_like(XX)
for off in (0, np.pi):
    arc = ((TT - off + np.pi) % (2 * np.pi) - np.pi) * 3.4
    pr = np.maximum(pr, sample(MK, (XX - 99 + Hh * asp / 2) / (Hh * asp), (arc + Hh / 2) / Hh))
surf('sleeve', x, R, RED, G['sleeve'], attr=pr)

# ---------- light: long softboxes, so black parts are drawn by their highlights
def area(loc, tgt, sx, sy, power, col=(1, 1, 1)):
    l = bpy.data.lights.new('a', 'AREA'); l.shape = 'RECTANGLE'; l.size, l.size_y = sx, sy; l.energy = power; l.color = col
    o = bpy.data.objects.new('a', l); S.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
area((4, -9, 13), (4, 0, 0), 36, 3.0, 4000); area((4, -15, 4), (4, 0, 0), 32, 1.4, 620)
area((4, 9, 8), (4, 0, 0), 36, 4, 3600); area((4, -7, -12), (4, 0, 0), 32, 2.4, 1500)
area((-16, -6, 4), (0, 0, 0), 6, 6, 1300)
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.05, .05, .052, 1)

# ---------- animation. Each key: frame, look-at x (mm), look-at z, distance, azimuth, elevation, roll, spin, lens shift x, explode 0..1
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); S.collection.objects.link(cam); S.camera = cam; cam.data.lens = 70; cam.data.clip_end = 500
KEYS = [
    #  f    x    z   dist  az   el  roll spin shift expl
    (0,   36,   0,  19.5, -44, 20,  -4,  -6, -.19, 0),
    (22,  46,   0,  22,  -14,  10,  -9,   8,   0,  0),
    (52,  50,   0,  36,   -8,  12, -13,  18,   0,  1),
    (64,  50,   0,  36,   -5,  12, -13,  20,   0,  1),
    (80,  47.5, -.4, 7.6, 14,  14,  -4,  12,   0,  1),
    (88,  47.5, -.4, 7.2, 18,  15,  -4,  12,   0,  1),
    (109, 62,   0,  25,  -22,  14,   9,   4,   0,  0),
]
OFFS = {'shell': -69, 'contact': 0, 'cable': 0, 'chuck': 13, 'boot': 24, 'sleeve': 26}
def at(f):
    for a, b in zip(KEYS, KEYS[1:]):
        if a[0] <= f <= b[0]:
            t = (f - a[0]) / (b[0] - a[0]); t = t * t * (3 - 2 * t)
            v = [p + (q - p) * t for p, q in zip(a, b)]
            v[3] = math.exp(math.log(a[3]) * (1 - t) + math.log(b[3]) * t); return v
def pose(f):
    _, lx, lz, dist, az, el, roll, spin, shift, ex = at(f)
    root.rotation_euler = (math.radians(spin), 0, 0)
    for k, o in OFFS.items():
        d = {'shell': 0, 'boot': 0, 'sleeve': 0, 'chuck': .12}.get(k, 0); q = float(ss(d, 1, ex)); G[k].location.x = o * q / 10
    a, e = math.radians(az), math.radians(el); T = Vector((lx / 10, 0, lz / 10))
    P = T + dist * Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)))
    q = (T - P).to_track_quat('-Z', 'Y').to_matrix() @ Matrix.Rotation(math.radians(roll), 3, 'Z')
    cam.location = P; cam.rotation_euler = q.to_euler(); cam.data.shift_x = shift
    bpy.context.view_layer.update()
ANCH = {'tip': ('contact', (3, 0, 0)), 'shell': ('shell', (46, 0, 7)), 'joint': ('contact', (45.5, 0, 1)), 'chuck': ('chuck', (54, 0, 4.5)), 'boot': ('boot', (70, 0, 6)), 'sleeve': ('sleeve', (99, 0, 3.4))}

r = S.render; r.engine = 'CYCLES'; r.resolution_x, r.resolution_y, r.resolution_percentage = 1920, 1080, SCALE
r.film_transparent = True; r.use_persistent_data = True; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'
cy = S.cycles; cy.samples = SAMPLES; cy.use_denoising = True; cy.adaptive_threshold = .03; cy.max_bounces = 6
p = bpy.context.preferences.addons['cycles'].preferences
for t in ('OPTIX', 'CUDA'):
    try:
        p.compute_device_type = t; p.get_devices()
        for d in p.devices: d.use = d.type == t
        if any(d.use for d in p.devices): cy.device = 'GPU'; cy.denoiser = 'OPTIX' if t == 'OPTIX' else 'OPENIMAGEDENOISE'; print('DEVICE', t); break
    except Exception as e: print(t, e)
S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast'; S.view_settings.exposure = .25

if '--side' in argv:                        # level side view for the length section
    pose(0); root.rotation_euler = (0, 0, 0); cam.data.type = 'ORTHO'; cam.data.ortho_scale = 15; cam.data.shift_x = 0
    cam.location = (7.2, -40, 0); cam.rotation_euler = (math.pi / 2, 0, 0); r.resolution_x, r.resolution_y = 2400, 300
    r.filepath = os.path.join(OUT, 'side.png'); bpy.ops.render.render(write_still=True); sys.exit()
track = []
for f in range(N):
    pose(f); row = {}
    for k, (g, q) in ANCH.items():
        v = world_to_camera_view(S, cam, G[g].matrix_world @ (Vector(q) / 10)); row[k] = [round(v.x, 4), round(1 - v.y, 4)]
    track.append(row)
os.makedirs(OUT, exist_ok=True); json.dump(track, open(os.path.join(OUT, 'track.json'), 'w'))
for f in frames:
    path = os.path.join(OUT, f'{f:03d}.png')
    if '--resume' in argv and os.path.exists(path): continue
    pose(f); r.filepath = path; bpy.ops.render.render(write_still=True)
