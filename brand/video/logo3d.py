"""The closing logo as a solid object that is traced in light, fills with gold, spins once and lands as the flat 2D artwork.
blender -b --factory-startup -P logo3d.py -- OUT_DIR w|t [--step 6] [--samples 48]
Ends pixel-aligned with logo.png as edit.py draws it (820 px wide in 16:9, 860 px in 9:16)."""
import bpy, sys, os, re, math
argv = sys.argv[sys.argv.index('--') + 1:]; OUT, shape = argv[0], argv[1]; arg = lambda k, d: argv[argv.index(k) + 1] if k in argv else d
HERE = os.path.dirname(os.path.abspath(__file__)); tall = shape == 't'; W, H, LW = (1080, 1920, 860) if tall else (1920, 1080, 820)
FPS, SECS = 24, 3.25; N = round(FPS * SECS); U = .01; VW, VH = 639., 265.6; DIST = 12.
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene
clamp = lambda x: max(0., min(1., x)); out = lambda x, p=3: 1 - (1 - clamp(x)) ** p; smooth = lambda x: clamp(x) ** 2 * (3 - 2 * clamp(x))

# ---------- artwork: every closed outline of the vector logo, holes kept with their letter
svg = open(os.path.join(HERE, '../logo/fqfx-primary-white.svg'), encoding='utf8').read(); subs = []
for d in re.findall(r'<path[^>]* d="([^"]+)"', svg):
    tk = re.findall(r'[A-Za-z]|-?[\d.]+(?:e-?\d+)?', d); i = 0; x = y = 0.; cmd = None; cur = None
    while i < len(tk):
        if tk[i].isalpha(): cmd = tk[i]; i += 1
        if cmd == 'Z': continue
        n = {'M': 2, 'L': 2, 'H': 1, 'V': 1, 'C': 6, 'Q': 4}[cmd]; v = [float(q) for q in tk[i:i + n]]; i += n
        if cmd == 'M': cur = [((v[0], v[1]), None, None)]; subs.append(cur); x, y = v; cmd = 'L'; continue
        if cmd == 'C': cur.append(((v[4], v[5]), (v[0], v[1]), (v[2], v[3]))); x, y = v[4:]; continue
        if cmd == 'Q': q = v[:2]; e = v[2:]; cur.append((tuple(e), (x + 2 / 3 * (q[0] - x), y + 2 / 3 * (q[1] - y)), (e[0] + 2 / 3 * (q[0] - e[0]), e[1] + 2 / 3 * (q[1] - e[1])))); x, y = e; continue
        x, y = (v[0], y) if cmd == 'H' else (x, v[0]) if cmd == 'V' else v; cur.append(((x, y), None, None))
def box(s): xs = [p[0][0] for p in s]; ys = [p[0][1] for p in s]; return min(xs), min(ys), max(xs), max(ys)
inside = lambda a, b: a[0] >= b[0] and a[1] >= b[1] and a[2] <= b[2] and a[3] <= b[3]
parts = []
for s in sorted(subs, key=lambda s: -(box(s)[2] - box(s)[0]) * (box(s)[3] - box(s)[1])):
    host = next((p for p in parts if inside(box(s), box(p[0])) and box(s) != box(p[0]) and box(p[0])[1] < 200), None) or next((p for p in parts if inside(box(s), box(p[0]))), None)
    host.append(s) if host else parts.append([s])
parts = [p for p in parts if box(p[0])[1] < 226]      # the tagline stays 2D and is added in the edit

parts = [p for p in parts if box(p[0])[1] < 180]      # only the mark is solid; the name slides in as 2D once it has landed

# ---------- gold that fills from left to right behind a bright front, then turns into the flat white artwork
def nodes(m): m.use_nodes = True; return m.node_tree, m.node_tree.nodes, m.node_tree.links
GOLD = bpy.data.materials.new('gold'); T, NN, LK = nodes(GOLD)
def math_(op, a, b, clamp_=False):
    n = NN.new('ShaderNodeMath'); n.operation = op; n.use_clamp = clamp_
    for i, v in enumerate((a, b)):
        if isinstance(v, (int, float)): n.inputs[i].default_value = v
        else: LK.new(v, n.inputs[i])
    return n.outputs[0]
wave = NN.new('ShaderNodeValue').outputs[0]; flat = NN.new('ShaderNodeValue').outputs[0]; at = NN.new('ShaderNodeAttribute'); at.attribute_name = 'lx'; gap = math_('SUBTRACT', wave, at.outputs['Fac'])
solid = math_('DIVIDE', gap, .10, True); heat = math_('SUBTRACT', 1, math_('DIVIDE', gap, .42, True)); heat = math_('POWER', heat, 1.6)
g = NN['Principled BSDF']; g.inputs['Base Color'].default_value = (1., .62, .15, 1); g.inputs['Metallic'].default_value = 1; g.inputs['Roughness'].default_value = .15
g.inputs['Emission Color'].default_value = (1., .74, .30, 1); LK.new(math_('MULTIPLY', heat, 2.6), g.inputs['Emission Strength'])
white = NN.new('ShaderNodeEmission'); clear = NN.new('ShaderNodeBsdfTransparent'); m1 = NN.new('ShaderNodeMixShader'); m2 = NN.new('ShaderNodeMixShader')
LK.new(flat, m1.inputs[0]); LK.new(g.outputs[0], m1.inputs[1]); LK.new(white.outputs[0], m1.inputs[2]); LK.new(solid, m2.inputs[0]); LK.new(clear.outputs[0], m2.inputs[1]); LK.new(m1.outputs[0], m2.inputs[2]); LK.new(m2.outputs[0], NN['Material Output'].inputs[0])
LINE = bpy.data.materials.new('line'); T2, N2, L2 = nodes(LINE); le = N2.new('ShaderNodeEmission'); le.inputs[0].default_value = (1., .84, .52, 1); L2.new(le.outputs[0], N2['Material Output'].inputs[0]); glow = le.inputs[1]

DEPTH = .26; root = bpy.data.objects.new('root', None); S.collection.objects.link(root); items = []; lines = []
def outline(p, cx, cy, dims):
    c = bpy.data.curves.new('o', 'CURVE'); c.dimensions = dims; c.resolution_u = 10; P = lambda q: ((q[0] - cx) * U, (cy - q[1]) * U, 0)
    for s in p:
        if s[-1][0] == s[0][0] or math.dist(s[-1][0], s[0][0]) < 1e-3: s = [(s[0][0], s[-1][1], s[-1][2])] + s[1:-1]
        sp = c.splines.new('BEZIER'); m = len(s); open_ = dims == '3D'; sp.bezier_points.add(m - 1 + open_); sp.use_cyclic_u = not open_   # Blender only draws on open curves
        for j, (e, _, h2) in enumerate(s + s[:1] * open_):
            nx = s[(j + 1) % m]; bp = sp.bezier_points[j]; bp.handle_left_type = bp.handle_right_type = 'FREE'; bp.co = P(e)
            bp.handle_left = P(h2 or e); bp.handle_right = P(nx[1] or e)
    return c
for k, p in enumerate(parts):
    b = box(p[0]); cx, cy = (b[0] + b[2]) / 2, (b[1] + b[3]) / 2; loc = ((cx - VW / 2) * U, (VH / 2 - cy) * U, 0)
    c = outline(p, cx, cy, '2D'); c.fill_mode = 'BOTH'; c.bevel_depth = .034; c.bevel_resolution = 5; c.offset = -.034; c.extrude = .466
    o = bpy.data.objects.new(f'p{k}', c); S.collection.objects.link(o); bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.convert(target='MESH'); o.select_set(False)
    me = o.data; lx = me.attributes.new('lx', 'FLOAT', 'POINT')
    for v in me.vertices: v.co.z -= .5; lx.data[v.index].value = (v.co.x / U + cx) / VW
    me.shade_smooth(); me.set_sharp_from_angle(angle=math.radians(50)); me.materials.clear(); me.materials.append(GOLD); o.parent = root; o.location = loc; items.append(o)
    for back in (0, 1):        # front and back edges, drawn as thin threads of light
        lc = outline(p, cx, cy, '3D'); lc.bevel_depth = .011 if not back else .007; lc.bevel_resolution = 2; lc.bevel_factor_mapping_end = 'SPLINE'; lc.materials.append(LINE)
        q = bpy.data.objects.new(f'l{k}{back}', lc); S.collection.objects.link(q); q.parent = root; q.location = (loc[0], loc[1], .004 - back * DEPTH); lines.append((q, .42 * cx / VW + .07 * back, lc.bevel_depth))
print('PARTS', len(parts))

cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); S.collection.objects.link(cam); S.camera = cam; cam.location = (0, 0, DIST); cam.data.sensor_fit = 'HORIZONTAL'
cam.data.lens = 36 * DIST / (VW * U * W / LW); cam.data.clip_end = 100
def area(loc, power, sx, sy, col=(1, 1, 1)):
    l = bpy.data.lights.new('a', 'AREA'); l.shape = 'RECTANGLE'; l.size, l.size_y = sx, sy; l.energy = power; l.color = col; o = bpy.data.objects.new('a', l); S.collection.objects.link(o)
    o.location = loc; o.rotation_euler = (-o.location).to_track_quat('-Z', 'Y').to_euler(); return o
sweep = area((-7, 3, 8), 900, 1.2, 9, (1, .95, .86)); area((3, 7, 8), 700, 9, 2, (1, .93, .8)); area((8, -3, 3), 500, 2, 7, (1, .9, .75)); area((-8, -4, 1), 400, 2, 7)
S.world = bpy.data.worlds.new('w'); S.world.use_nodes = True; wt = S.world.node_tree; wn = wt.nodes      # studio bands that only the metal sees
tc = wn.new('ShaderNodeTexCoord'); sx = wn.new('ShaderNodeSeparateXYZ'); mr = wn.new('ShaderNodeMapRange'); mr.inputs[1].default_value = -1; ramp = wn.new('ShaderNodeValToRGB')
wt.links.new(tc.outputs['Generated'], sx.inputs[0]); mix = wn.new('ShaderNodeMath'); mix.operation = 'MULTIPLY_ADD'; mix.inputs[1].default_value = .45; wt.links.new(sx.outputs[0], mix.inputs[0]); wt.links.new(sx.outputs[1], mix.inputs[2]); wt.links.new(mix.outputs[0], mr.inputs[0]); wt.links.new(mr.outputs[0], ramp.inputs[0])
el = ramp.color_ramp.elements; el[0].position = 0; el[0].color = (.05, .04, .03, 1); el[1].position = 1; el[1].color = (.25, .22, .2, 1)
for pos, v in ((.30, .12), (.42, .85), (.50, .22), (.60, .30), (.68, 1.), (.76, .35)): e_ = el.new(pos); e_.color = (v, v * .94, v * .85, 1)
bg = wn['Background']; wt.links.new(ramp.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = .95

# trace 0-1.1 s, light fills it 0.8-1.8 s, a slow drift, one fast turn from 1.9 s that eases out flat at about 3.1 s
Z0 = 1.3 if tall else 5.4
def pose(f):
    t = f / FPS; u = clamp((t - 1.85) / 1.3); s = u ** 2.1 / (u ** 2.1 + (1 - u) ** 2.9); k = 1 - s; drift = clamp(t / 1.85)
    root.rotation_euler = (math.radians(-17 + 5 * drift) * k, math.radians(-34 + 15 * drift) * k + math.radians(-360) * s, math.radians(-7 + 2 * drift) * k)
    root.location = (.35 * k * (0 if tall else 1), -.41 * k, (Z0 - .5 + .5 * drift) * k)
    d = max(.002, DEPTH * (1 - smooth((t - 2.6) / .5)))
    for o in items: o.scale = (1, 1, d)
    wave.default_value = -.02 + 1.55 * smooth((t - .75) / 1.1); flat.default_value = smooth((t - 2.7) / .4); fade = 1 - smooth((t - 1.3) / .6); glow.default_value = 5.5 * fade
    for q, st, bd in lines: q.data.bevel_factor_end = smooth((t - st) / .75); q.data.bevel_depth = bd * max(.0, fade); q.hide_render = fade <= .02 or t <= st
    sweep.location.x = -9 + 17 * smooth((t - .8) / 1.6); sweep.rotation_euler = (-sweep.location).to_track_quat('-Z', 'Y').to_euler()

r = S.render; r.engine = 'CYCLES'; r.resolution_x, r.resolution_y = W, H; r.fps = FPS; r.use_motion_blur = True; r.motion_blur_shutter = .5; cy = S.cycles; cy.samples = int(arg('--samples', 48)); cy.use_denoising = True; cy.max_bounces = 5
p = bpy.context.preferences.addons['cycles'].preferences
for t in ('OPTIX', 'CUDA'):
    try:
        p.compute_device_type = t; p.get_devices()
        for d in p.devices: d.use = d.type == t
        if any(d.use for d in p.devices): cy.device = 'GPU'; cy.denoiser = 'OPTIX' if t == 'OPTIX' else 'OPENIMAGEDENOISE'; print('DEVICE', t); break
    except TypeError: pass
r.film_transparent = True; S.view_settings.view_transform = 'Standard'; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'
for f in range(-1, N + 1):
    pose(f)
    for o in (root, sweep, *items):
        for ch in ('location', 'rotation_euler', 'scale'): o.keyframe_insert(ch, frame=f)
for act in bpy.data.actions:
    for fc in act.fcurves:
        for kp in fc.keyframe_points: kp.interpolation = 'LINEAR'
os.makedirs(OUT, exist_ok=True)
for f in range(0, N, int(arg('--step', 1))): S.frame_set(f); pose(f); r.filepath = os.path.join(OUT, f'{f:03d}.png'); bpy.ops.render.render(write_still=True)
print('DONE', N)
