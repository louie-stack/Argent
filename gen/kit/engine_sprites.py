"""Engine sprites at the chart's exact orthographic angle (camera pitched asin(.3)). Square sprites, each
centred on its anchor:  plinth.png  -> anchor = plinth top centre (with floor shadow)
                        coin_s.png  -> anchor = coin bottom centre, with its contact shadow confined to a coin-sized
                                       disc below, so it only ever lands on the coin underneath (stacks layer perfectly)
                        coin_f.png  -> the same coin, no shadow (falling / lifting)
1 world unit (coin radius) = PPU px. Coin thickness projects to exactly 0.2 * radius on screen.
usage: blender -b -P engine_sprites.py -- <outdir> [samples]"""
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit, bpy, bmesh

a = kit.args(); OUT = a[0]; SAMPLES = int(a[1]) if len(a) > 1 else 128
PPU = 128; TH = math.asin(.3); T = .2 / math.cos(TH)
IMG = 'C:/Users/Graph/Desktop/Argent/v2/img/coin_n_bl.png'
sc = kit.reset()
face = kit.coin_metal('coin', rough=.22, col=(.9, .92, .95)); kit.image_normal(face, IMG, scale=.86, rot=0)
WHITE = kit.white('plinth', rough=.3); GLOW = kit.glow('ring', 4.0)

pl = kit.lathe([(0, -.26), (1.3, -.26), (1.38, -.2), (1.4, -.06), (1.36, -.005), (1.3, 0), (0, 0)], 'plinth', WHITE, seg=220)
ring = kit.torus(1.18, .011, 'groove', GLOW, loc=(0, 0, .002), seg=(220, 10))
coin = kit.coin_reeded(1.0, T, 'coin', face, reeds=46, depth=.035); coin.location = (0, 0, T / 2)
floor = kit.catcher(z=-.26)
# disc catcher: shadow only within the coin below
me = bpy.data.meshes.new('disc'); bm = bmesh.new(); bmesh.ops.create_circle(bm, cap_ends=True, segments=128, radius=.995); bm.to_mesh(me); bm.free()
disc = bpy.data.objects.new('disc', me); kit.link(disc); disc.location = (0, 0, -.0005); disc.is_shadow_catcher = True
me.materials.append(bpy.data.materials.new('disc'))

kit.studio('light', 1.6)
# a low soft card in front: the coin edges reflect it, so stacks read bright silver instead of grey bands
kit.emitter_plane((14, 3), (0, -7, .2), (80, 0, 0), 1.6, (1, 1, 1))
kit.emitter_plane((3, 6), (-7, 0, .5), (0, 85, 0), 1.0, (1, 1, 1))
cam = kit.camera((0, -40 * math.cos(TH), 40 * math.sin(TH)), (0, 0, 0), ortho=1)

def shoot(name, size_u, objs):
    for o in bpy.data.objects:
        if o.type == 'MESH': o.hide_render = True
    for o in objs:
        o.hide_render = False
        for ch in o.children: ch.hide_render = False
    cam.data.ortho_scale = size_u
    kit.render_setup(int(size_u * PPU), int(size_u * PPU), SAMPLES)
    bpy.context.scene.render.filepath = os.path.join(OUT, name); bpy.ops.render.render(write_still=True); print('FRAME', name, flush=True)

os.makedirs(OUT, exist_ok=True)
shoot('plinth.png', 3.2, [pl, ring, floor])
shoot('coin_s.png', 2.4, [coin, disc])
shoot('coin_f.png', 2.4, [coin])
print('DONE')
