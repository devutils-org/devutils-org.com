# Writes public/suzanne.bin from Blender's own Suzanne (Add > Mesh > Monkey),
# subdivided twice, for the glass head on the Omniscient page:
#   blender --background --factory-startup --python scripts/suzanne.py -- public/suzanne.bin
import bpy, bmesh, struct, sys
out = sys.argv[sys.argv.index('--') + 1]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.mesh.primitive_monkey_add(size=2)
ob = bpy.context.active_object
m = ob.modifiers.new('s', 'SUBSURF'); m.levels = 2; m.render_levels = 2
bpy.ops.object.shade_smooth()
dg = bpy.context.evaluated_depsgraph_get()
me = ob.evaluated_get(dg).to_mesh()
me.calc_loop_triangles()
# one vertex per mesh vertex, smooth normals
verts = me.vertices
# Blender: z up, -y front. Site: y up, +z towards the camera.
P = [(v.co.x, v.co.z, -v.co.y) for v in verts]
N = [(v.normal.x, v.normal.z, -v.normal.y) for v in verts]
r = max(max(abs(c) for c in p) for p in P)
tris = [t.vertices[:] for t in me.loop_triangles]
with open(out, 'wb') as f:
    f.write(struct.pack('<IIf', len(P), len(tris), r))
    for p in P: f.write(struct.pack('<3h', *[round(c / r * 32767) for c in p]))
    if len(P) * 6 % 4: f.write(b'\0\0')
    for n in N: f.write(struct.pack('<3b', *[round(c * 127) for c in n]))
    pad = (-len(P) * 3) % 4; f.write(b'\0' * pad)
    for t in tris: f.write(struct.pack('<3H', *t))
print('verts', len(P), 'tris', len(tris), 'r', r)
