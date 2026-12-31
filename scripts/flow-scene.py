"""Build a straight-on, backlit app tile in Blender 4.5 for the profile animation."""
import math
from pathlib import Path
import sys

import bpy
from mathutils import Vector

out = Path(sys.argv[1]).resolve()
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
prefs = bpy.context.preferences.addons['cycles'].preferences
if any(d[0] == 'OPTIX' for d in prefs.get_device_types(bpy.context)):
    prefs.compute_device_type = 'OPTIX'
    prefs.refresh_devices()
    for device in prefs.devices:
        device.use = device.type == 'OPTIX'
    if any(d.use for d in prefs.devices):
        scene.cycles.device = 'GPU'
scene.cycles.samples = 32
scene.cycles.max_bounces = 4
scene.cycles.use_denoising = True
scene.render.use_persistent_data = True
scene.render.film_transparent = True
scene.render.resolution_x = scene.render.resolution_y = 512
scene.render.resolution_percentage = 100
scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'AgX - Medium High Contrast'
scene.world = bpy.data.worlds.new('Studio')
scene.world.color = (.06, .09, .15)
bpy.ops.object.camera_add(location=(0, 0, 6))
cam = scene.camera = bpy.context.object
cam.data.type = 'ORTHO'
cam.data.ortho_scale = 2.34


def surface(name, rgb, metal, roughness, emission=0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    shader = mat.node_tree.nodes['Principled BSDF']
    shader.inputs['Base Color'].default_value = (*rgb, 1)
    shader.inputs['Roughness'].default_value = roughness
    shader.inputs['Metallic'].default_value = metal
    shader.inputs['Emission Color'].default_value = (*rgb, 1)
    shader.inputs['Emission Strength'].default_value = emission
    return mat


def shell(name, radius, width, y, z, depth, edge, material):
    # Each ring is a rounded square. The back extends beneath the front face
    # without tipping the artwork away from the orthographic camera.
    verts, faces = [], []
    count = 25
    for h in (0, depth):
        for corner in range(4):
            cx = (width-radius) * (1 if corner in (0, 3) else -1)
            cy = (width-radius) * (1 if corner < 2 else -1)
            for i in range(count):
                angle = (corner + i/(count-1)) * math.pi/2
                verts.append((cx+radius*math.cos(angle), y+cy+radius*math.sin(angle), z+h))
    n = 4*count
    for i in range(n):
        j = (i+1) % n
        faces.append((i, j, j+n, i+n))
    faces.extend([tuple(reversed(range(n))), tuple(range(n, 2*n))])
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    obj = bpy.data.objects.new(name, mesh)
    scene.collection.objects.link(obj)
    bevel = obj.modifiers.new('Radiused edge', 'BEVEL')
    bevel.limit_method, bevel.width, bevel.segments = 'ANGLE', edge, 8
    obj.modifiers.new('Normals', 'WEIGHTED_NORMAL')
    mesh.materials.append(material)
    return obj


def softbox(x, y, z, color, power, size, height):
    bpy.ops.object.light_add(type='AREA', location=(x, y, z))
    lamp = bpy.context.object
    lamp.rotation_euler = (-lamp.location).to_track_quat('-Z', 'Y').to_euler()
    light = lamp.data
    light.shape = 'RECTANGLE'
    light.color, light.energy, light.size, light.size_y = color, power, size, height


softbox(-2, 3, 3, (.72, .88, 1), 240, 3, 1.4)
softbox(3, 1, 1.5, (.38, .62, 1), 145, .4, 4)
softbox(-3, -2, 1, (.29, .51, 1), 92, 1, 2)
softbox(1, -3, 1, (.38, .35, 1), 120, 2, .35)
alloy = surface('Anodized frame', (.076, .13, .23), .88, .19)
glass = surface('Dark enamel', (.018, .04, .086), .52, .29)
shell('Foot', .49, .98, -.139, -.4, .14, .065, alloy)
band = shell('Light pipe', .48, .97, -.084, -.25, .07, .026, glass)
shell('Bezel', .50, 1, -.033, -.17, .23, .102, alloy)
shell('Face', .45, .94, 0, .055, .12, .058, glass)
for key, rgb in {
    'ice': (.14, .47, 1), 'jade': (.06, 1, .72), 'gold': (1, .47, .06),
    'iris': (.53, .24, 1), 'aqua': (.05, .92, 1), 'rose': (1, .20, .52)
}.items():
    band.data.materials[0] = surface(key, rgb, .12, .23, 3.0)
    scene.render.filepath = str(out / f'{key}.png')
    bpy.ops.render.render(write_still=True)
