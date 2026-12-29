"""Render the nine product highlights with Blender 4.5 and the official SVG marks."""
import math
from pathlib import Path
import subprocess
import sys

import bpy
from mathutils import Vector

out = Path(sys.argv[1]).resolve()
icons = Path(__file__).resolve().parents[1] / 'docs/assets/product-marks'
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
prefs = bpy.context.preferences.addons['cycles'].preferences
if any(device[0] == 'OPTIX' for device in prefs.get_device_types(bpy.context)):
    prefs.compute_device_type = 'OPTIX'
    prefs.refresh_devices()
    for device in prefs.devices:
        device.use = device.type == 'OPTIX'
    if any(d.use for d in prefs.devices):
        scene.cycles.device = 'GPU'
scene.cycles.samples = 12
scene.cycles.max_bounces = 3
scene.cycles.use_denoising = True
scene.render.use_persistent_data = True
scene.render.resolution_x, scene.render.resolution_y = 1200, 760
scene.render.resolution_percentage = 100
scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'AgX - Medium High Contrast'
scene.world = bpy.data.worlds.new('Midnight')
scene.world.color = (.022, .04, .069)
bpy.ops.object.camera_add(location=(0, -16, 20))
cam = scene.camera = bpy.context.object
cam.rotation_euler = (Vector((0, 0, 0)) - cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.type = 'ORTHO'
cam.data.ortho_scale = 15

def material(name, color, metal=0, emission=0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    shader = mat.node_tree.nodes['Principled BSDF']
    shader.inputs['Base Color'].default_value = (*color, 1)
    shader.inputs['Roughness'].default_value = .5 if name == 'Slate' else .31
    shader.inputs['Metallic'].default_value = metal
    shader.inputs['Emission Color'].default_value = (*color, 1)
    shader.inputs['Emission Strength'].default_value = emission
    return mat

def slab(x, y, z, width, height, depth, radius, mat):
    bpy.ops.mesh.primitive_cube_add(location=(x,y,z))
    obj = bpy.context.object
    obj.dimensions = width, height, depth
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    bevel = obj.modifiers.new('Rounded machined rim', 'BEVEL')
    bevel.width, bevel.segments = radius, 6
    obj.modifiers.new('Polished normals', 'WEIGHTED_NORMAL')
    obj.data.materials.append(mat)
    return obj

def line(points, width, mat):
    curve = bpy.data.curves.new('Channel', 'CURVE')
    curve.dimensions = '3D'
    curve.bevel_depth = width
    curve.bevel_resolution = 3
    spline = curve.splines.new('POLY')
    spline.points.add(len(points)-1)
    for knot, point in zip(spline.points, points):
        knot.co = (*point, 1)
    obj = bpy.data.objects.new('Channel', curve)
    scene.collection.objects.link(obj)
    curve.materials.append(mat)
    return obj

def area(x, y, z, color, power, size):
    bpy.ops.object.light_add(type='AREA', location=(x,y,z))
    light = bpy.context.object
    light.rotation_euler = (-light.location).to_track_quat('-Z','Y').to_euler()
    light.data.color, light.data.energy, light.data.size = color, power, size

area(-5, -4, 9, (.49,.72,1), 850, 6)
area(4, 6, 5, (.15,.58,1), 490, 6)
area(8, -3, 3, (.59,.37,1), 410, 4)
base = material('Slate', (.009,.019,.042), .5)
metal = material('Sapphire', (.038,.098,.18), .77)
rim = material('Titanium', (.20,.37,.5), .75)
guide = material('Guide', (.026,.091,.15), .4, .5)
channel = material('Idle', (.038,.24,.42), .42, .65)
lit = material('Active', (.065,1,.68), .2, 3)
hub = material('Session', (.02,.5,1), .3, 2)
slab(0,0,-.15,18,15,.28,.08,base)
for n in range(-16,17):
    for slope in (-1,1):
        line([(-9,n*.8-5*slope,0),(9,n*.8+5*slope,0)], .004, guide)

# A fixed orthographic camera keeps every moving signal aligned with its channel.
products = 'manager home skillstore messaging harness model-router forge workboard gateway'.split()
tiles = []
for i, slug in enumerate(products):
    x, y = ((i%3)-1)*4.65, (1-i//3)*2.96+.55
    core = i == 4
    if not core:
        # Route vertical links around the central labels.
        bend = {1: 1.87, 7: -1.87}.get(i, 0)
        points = [(x*f + bend*math.sin(math.pi*f), .55 + (y-.55)*f, .038)
                  for f in (j/60 for j in range(61))]
        line(points, .086, metal)
        rail = line([(a,b,c+.072) for a,b,c in points], .031, channel)
    w = 1.98 if core else 1.6
    slab(x,y,.11,w+.19,w+.19,.21,.1,metal)
    slab(x,y,.20,w+.10,w+.10,.085,.04,rim)
    band = slab(x,y,.28,w-.08,w-.08,.12,.05,hub if core else channel)
    cap = slab(x,y,.485,w,w,.35,.165,metal)
    # Project the mark only on the top face. The same geometry works for every product.
    path = out / (slug+'.png')
    source = icons / (('agent-' if slug != 'model-router' else '')+slug+'.svg')
    subprocess.run(['rsvg-convert','-w','512','-h','512','-o',str(path),str(source)],check=True)
    mat = material(slug, (.01,.02,.06), .15, 1.4)
    texture = mat.node_tree.nodes.new('ShaderNodeTexImage')
    texture.image = bpy.data.images.load(str(path))
    shader = mat.node_tree.nodes['Principled BSDF']
    shader.inputs['Specular IOR Level'].default_value = 0
    mat.node_tree.links.new(texture.outputs['Color'], shader.inputs['Emission Color'])
    bpy.ops.mesh.primitive_plane_add(size=w-.14,location=(x,y,.665))
    mark = bpy.context.object
    mark.data.materials.append(mat)
    tiles.append((x,y,band,cap,mark,None if core else rail))

bpy.ops.object.light_add(type='POINT')
light = bpy.context.object
light.data.color, light.data.energy, light.data.shadow_soft_size = (.035,1,.65), 105, .84
for selected in (3,1,2,5,7,8,6,0):
    for i, (x,y,band,cap,mark,rail) in enumerate(tiles):
        active = i == selected
        if active:
            light.location = (x, y-.55, .75)
        if rail:
            rail.data.materials[0] = lit if active else channel
            band.data.materials[0] = lit if active else channel
        band.scale.z = 2.9 if active else 1
        band.location.z = .39 if active else .28
        cap.location.z = .705 if active else .485
        mark.location.z = cap.location.z + .18
    scene.render.filepath = str(out / f'scene-{selected}.png')
    bpy.ops.render.render(write_still=True)
