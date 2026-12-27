"""7 look modes for Blender (Cycles) scenes. Each has its own switch. Use only the ones a scene needs.
1 noise  2 pbr  3 refraction  4 caustics  5 soft_shadows  6 fresnel  7 gi
In a scene: import modes as Mo; Mo.setup(off='4,7' or 'all' or ''); then the helpers below; Mo.finish(scene) last."""
import bpy, json, os
NAMES = {1: 'noise', 2: 'pbr', 3: 'refraction', 4: 'caustics', 5: 'soft_shadows', 6: 'fresnel', 7: 'gi'}
_off = set()
def setup(off='', config=None):
    global _off
    config = config or os.path.join(os.path.dirname(os.path.abspath(__file__)), 'modes.json')
    _off = set(NAMES) if off == 'all' else {int(x) for x in off.split(',') if x}
    if os.path.exists(config):
        _off |= {n for n, k in NAMES.items() if json.load(open(config)).get(k) is False}
def on(n): return n not in _off
class Mat:
    """Principled material with a small node helper."""
    def __init__(s, name, col=(.5, .5, .5), rough=.5, metal=0, coat=0, **k):
        s.m = bpy.data.materials.new(name); s.m.use_nodes = True; s.n = s.m.node_tree.nodes; s.l = s.m.node_tree.links; s.b = s.n['Principled BSDF']
        s.set('Base Color', (*col, 1)); s.set('Roughness', rough if on(2) else .9); s.set('Metallic', metal if on(2) else 0); s.set('Coat Weight', coat if on(6) else 0); s.set('Coat Roughness', .08)
        if not on(6): s.set('Specular IOR Level', 0)
        for a, v in k.items(): s.set(a.replace('_', ' '), v)
    def set(s, i, v): s.b.inputs[i].default_value = v
    def new(s, t, **k):
        x = s.n.new('ShaderNode' + t)
        for a, v in k.items():
            if a in x.inputs: x.inputs[a].default_value = v
            else: setattr(x, a, v)
        return x
    def link(s, a, b): s.l.new(a, s.b.inputs[b] if isinstance(b, str) else b); return s
    def coords(s, scale=(1, 1, 1), rot=(0, 0, 0)):
        c = s.new('TexCoord'); m = s.new('Mapping'); m.inputs['Scale'].default_value = scale; m.inputs['Rotation'].default_value = rot; s.l.new(c.outputs['Object'], m.inputs[0]); return m.outputs[0]
    def noise(s, vec, scale=5, detail=6, dist=0):
        x = s.new('TexNoise'); x.inputs['Scale'].default_value = scale; x.inputs['Detail'].default_value = detail; x.inputs['Distortion'].default_value = dist; s.l.new(vec, x.inputs['Vector']); return x.outputs[0]
    def ramp(s, fac, stops):
        r = s.new('ValToRGB'); e = r.color_ramp.elements
        while len(e) < len(stops): e.new(.5)
        for x, (p, c) in zip(e, stops): x.position = p; x.color = (*c, 1)
        s.l.new(fac, r.inputs[0]); return r.outputs[0]
    def math(s, op, a, b=None):
        x = s.new('Math'); x.operation = op
        for i, v in enumerate((a, b)):
            if v is None: continue
            if hasattr(v, 'is_output'): s.l.new(v, x.inputs[i])
            else: x.inputs[i].default_value = v
        return x.outputs[0]
    def rough(s, fac, lo, hi):
        if on(2):
            r = s.new('MapRange'); r.inputs['To Min'].default_value = lo; r.inputs['To Max'].default_value = hi; s.l.new(fac, r.inputs[0]); s.link(r.outputs[0], 'Roughness')
    def bump(s, h, strength=.3, dist=.02):
        if on(2):
            b = s.new('Bump'); b.inputs['Strength'].default_value = strength; b.inputs['Distance'].default_value = dist; s.l.new(h, b.inputs['Height']); s.link(b.outputs[0], 'Normal')
def wood(name='wood', dark=(.09, .035, .014), mid=(.27, .115, .045), light=(.43, .21, .09), coat=.35):
    m = Mat(name, mid, .42, 0, coat)
    if on(1):
        v = m.coords((1, .09, 1)); w = m.noise(v, 7, 9, 1.6); f = m.noise(m.coords((1, .02, 1)), 60, 4)
        m.link(m.ramp(m.math('ADD', m.math('MULTIPLY', w, .75), m.math('MULTIPLY', f, .25)), [(.32, dark), (.5, mid), (.68, light)]), 'Base Color'); m.rough(f, .5, .28); m.bump(m.math('ADD', w, f), .25, .015)
    return m
def plaster(name='wall', col=(.5, .4, .3)):
    m = Mat(name, col, .85)
    if on(1):
        n = m.noise(m.coords(), 1.1, 10); m.link(m.ramp(n, [(.3, tuple(c * .72 for c in col)), (.7, tuple(min(1, c * 1.15) for c in col))]), 'Base Color'); m.bump(m.noise(m.coords(), 14, 10), .35, .03)
    return m
def glass(name='glass', ior=1.5, tint=(1, 1, 1), rough=0):
    m = Mat(name, tint, rough); m.set('Roughness', rough)
    if on(3): m.set('Transmission Weight', 1); m.set('IOR', ior)
    else: m.set('Alpha', .28)
    if on(6): m.set('Specular IOR Level', .5)
    return m
# --- caustics: rays are traced through the glass or water in numpy and the light that lands is added to the receiving surface.
# Exact, noise-free and faster than letting Cycles search for it. The receiver is the horizontal plane z = z0.
class Caustic:
    def __init__(s, mat, box, z0=0, px=1024, col=(1, .8, .55)):
        """box = (x0, y0, size): square on the receiver covered by the light map."""
        s.box, s.z0, s.px = box, z0, px; s.img = None
        g = mat.new('NewGeometry'); m = mat.new('Mapping'); m.inputs['Location'].default_value = (-box[0] / box[2], -box[1] / box[2], 0); m.inputs['Scale'].default_value = (1 / box[2],) * 3
        mat.l.new(g.outputs['Position'], m.inputs[0]); t = mat.new('TexImage'); s.tex = t; t.extension = 'CLIP'; mat.l.new(m.outputs[0], t.inputs[0])
        a = mat.new('VectorMath'); a.operation = 'MULTIPLY'; bc = mat.b.inputs['Base Color']
        if bc.links: mat.l.new(bc.links[0].from_socket, a.inputs[0])
        else: a.inputs[0].default_value = bc.default_value[:3]
        mat.l.new(t.outputs[0], a.inputs[1]); b = mat.new('VectorMath'); b.operation = 'MULTIPLY'; mat.l.new(a.outputs[0], b.inputs[0]); b.inputs[1].default_value = col; s.out = b.outputs[0]
    def put(s, x, y, flux, limit=100):
        """x, y: landing points; flux: light carried by each ray. limit: brightest point, in the same units as the sun strength."""
        import numpy as np, cv2
        h = np.histogram2d(y, x, bins=s.px, range=((s.box[1], s.box[1] + s.box[2]), (s.box[0], s.box[0] + s.box[2])), weights=np.broadcast_to(flux, x.shape))[0] / (s.box[2] / s.px) ** 2
        h = np.minimum(cv2.GaussianBlur(h.astype(np.float32), (0, 0), 1.6), limit) / np.pi * (1. if on(4) else 0.)
        o = np.ones((s.px, s.px, 4), np.float32); o[..., :3] = h[..., None]
        old = s.img; s.img = bpy.data.images.new('caustic', s.px, s.px, float_buffer=True, alpha=False); s.img.colorspace_settings.name = 'Non-Color'  # a new image each frame: Cycles keeps showing the old one otherwise
        s.tex.image = s.img
        if old: bpy.data.images.remove(old)
        s.img.pixels.foreach_set(o.ravel()); s.img.update()
def refract(d, n, eta):
    import numpy as np
    c = -(d * n).sum(1); k = 1 - eta * eta * (1 - c * c); ok = k > 0; return eta * d + (eta * c - np.sqrt(np.maximum(k, 0)))[:, None] * n, ok
def sphere_caustic(cs, centre, R, sun_dir, strength, ior=1.5, angle=.012, rays=1500000, block=None):
    """Parallel sun rays through a solid glass ball."""
    import numpy as np
    rg = np.random.default_rng(5); d = np.array(sun_dir, float); d /= np.linalg.norm(d); u = np.cross(d, (0, 0, 1)); u /= np.linalg.norm(u); v = np.cross(d, u); c = np.array(centre, float)
    r = R * np.sqrt(rg.random(rays)); a = rg.random(rays) * 2 * np.pi; j = angle / 2 * np.sqrt(rg.random(rays)); b = rg.random(rays) * 2 * np.pi
    D = d + np.outer(j * np.cos(b), u) + np.outer(j * np.sin(b), v); D /= np.linalg.norm(D, axis=1)[:, None]
    n1 = (np.outer(r * np.cos(a), u) + np.outer(r * np.sin(a), v) - np.outer(np.sqrt(R * R - r * r), d)) / R; T, _ = refract(D, n1, 1 / ior)
    P = n1 * R; P2 = P - 2 * (P * T).sum(1)[:, None] * T; O, ok = refract(T, -P2 / R, ior); P2 = P2 + c
    if block is not None: ok &= ~block(P2, O)
    ok &= O[:, 2] < 0; t = (cs.z0 - P2[:, 2]) / np.where(O[:, 2] < 0, O[:, 2], -1); L = P2 + t[:, None] * O
    ci = np.clip(r / R, 0, 1); f = .92 * (1 - ci ** 8); cs.put(L[ok, 0], L[ok, 1], (strength * np.pi * R * R / rays * f)[ok])
def ring_block(z, r, w):
    import numpy as np
    def f(p, d):
        t = (z - p[:, 2]) / np.where(np.abs(d[:, 2]) > 1e-6, d[:, 2], 1e-6); q = p + t[:, None] * d; return (t > 0) & (np.abs(np.hypot(q[:, 0], q[:, 1]) - r) < w)
    return f
def sun(rot, strength, col=(1, .8, .55), angle=.03):
    d = bpy.data.lights.new('sun', 'SUN'); d.energy = strength; d.color = col; d.angle = angle if on(5) else 0
    o = bpy.data.objects.new('sun', d); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = rot; bpy.context.scene.collection.objects.link(o); return o
def area(loc, tgt, size, power, col=(1, 1, 1)):
    from mathutils import Vector
    d = bpy.data.lights.new('area', 'AREA'); d.size = size if on(5) else .02; d.energy = power; d.color = col
    o = bpy.data.objects.new('area', d); o.location = loc; o.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.collection.objects.link(o); return o
def finish(S, w=540, spp=16, exposure=0, look='AgX - Medium High Contrast'):
    R = S.render; c = S.cycles; R.engine = 'CYCLES'; c.device = 'CPU'; R.resolution_x = w; R.resolution_y = w * 16 // 9; R.use_persistent_data = True
    c.samples = spp; c.use_adaptive_sampling = True; c.adaptive_threshold = .03; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_input_passes = 'RGB_ALBEDO_NORMAL'
    c.max_bounces = 10; c.diffuse_bounces = 3 if on(7) else 0; c.glossy_bounces = 4; c.transmission_bounces = 8; c.transparent_max_bounces = 12; c.caustics_reflective = False; c.caustics_refractive = False; c.sample_clamp_indirect = 6
    S.view_settings.view_transform = 'AgX'; S.view_settings.look = look; S.view_settings.exposure = exposure; R.image_settings.file_format = 'PNG'
