"""3D shots for the brand film. Reuses the plug, lights and camera from plug.py.
blender -b --factory-startup -P film.py -- OUT_DIR [--shots reveal,joint] [--step 12] [--part 0/2] [--samples 32]
24 fps, 1920x1080, transparent. The 9:16 cut turns the same frames upright."""
import os
_src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'plug.py'), encoding='utf8').read()
exec(compile(_src.split("if '--side' in argv:")[0], 'plug.py', 'exec'))

# shot: seconds, light ramp (start, end), keys. Key: 0..1, look x, look z, dist, az, el, roll, spin, shift x, explode
SHOTS = {
    # one slow move from the question to the reveal, lit like a product photo throughout
    'reveal': (7.35, (1, 1), [(0, 50, -5, 21.5, -31, 14, -6, -1, 0, 0), (1, 41, -6, 15.5, -50, 19, -4, -12, 0, 0)]),
    'explode': (2.9, (1, 1), [(0, 48, 0, 23, -20, 11, -9, 4, 0, 0), (.62, 45, 0, 38, -9, 12, -10, 15, 0, 1), (1, 45, 0, 37, -5, 12, -10, 18, 0, 1)]),
    'joint': (2.2, (1, 1), [(0, 48, -.4, 9.4, 6, 12, -4, 10, 0, 1), (1, 47.2, -.4, 6.9, 21, 16, -4, 13, 0, 1)]),
}
lights = sorted((o for o in S.objects if o.type == 'LIGHT'), key=lambda o: o.name); full = [o.data.energy for o in lights]
r.use_motion_blur = True; r.motion_blur_shutter = .5; S.render.fps = 24
step = int(arg('--step', 1)); part, parts = map(int, arg('--part', '0/1').split('/'))
for name in arg('--shots', ','.join(SHOTS)).split(','):
    secs, (l0, l1), keys = SHOTS[name]; n = round(secs * 24); os.makedirs(os.path.join(OUT, name), exist_ok=True)
    def at(f, keys=keys, n=n):
        t = max(0, min(1, f / (n - 1)))
        for a, b in zip(keys, keys[1:]):
            if a[0] <= t <= b[0]:
                u = (t - a[0]) / (b[0] - a[0])
                if len(keys) > 2 and a[0] == 0: u = 1 - (1 - u) ** 3 if u > 0 else 0   # snap open, then settle
                v = [p + (q - p) * u for p, q in zip(a, b)]; v[3] = math.exp(math.log(a[3]) * (1 - u) + math.log(b[3]) * u); return v
    prev = None
    for o in (cam, root, *G.values(), *lights): o.animation_data_clear(); o.data and o.data.animation_data_clear()
    for f in range(-1, n + 1):
        pose(f)
        if prev: e = cam.rotation_euler.copy(); e.make_compatible(prev); cam.rotation_euler = e
        prev = cam.rotation_euler.copy(); k = l0 + (l1 - l0) * max(0, min(1, f / (n - 1)))
        cam.keyframe_insert('location', frame=f); cam.keyframe_insert('rotation_euler', frame=f); root.keyframe_insert('rotation_euler', frame=f)
        for g in G.values(): g.keyframe_insert('location', frame=f)
        for o, p0 in zip(lights, full):
            o.data.energy = p0 * k; o.data.keyframe_insert('energy', frame=f)
    for f in list(range(0, n, step))[part::parts]:
        path = os.path.join(OUT, name, f'{f:03d}.png')
        if os.path.exists(path): continue
        S.frame_set(f); r.filepath = path; bpy.ops.render.render(write_still=True)
    print('SHOT', name, n)
