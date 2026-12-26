from pathlib import Path
import bpy
from mathutils import Vector
base=Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(base/'Island.glb'))
s=bpy.context.scene
s.world=bpy.data.worlds.new('Daylight')
s.world.color=(.54,.79,.98)
s.view_settings.view_transform='Standard'
def aim(obj):
    obj.rotation_euler=(Vector((0,0,-.62))-obj.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.camera_add(location=(7,-21,11))
s.camera=bpy.context.object
aim(s.camera)
s.camera.data.type='ORTHO'
s.camera.data.ortho_scale=14.8
s.render.resolution_x=1400
s.render.resolution_y=1300
for loc,power in [((-6,-5,10),1450),((-2,-1,6),260)]:
    bpy.ops.object.light_add(type='AREA',location=loc)
    obj=bpy.context.object
    obj.data.energy=power
    obj.data.size=5
    aim(obj)
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        v=area.spaces.active
        v.region_3d.view_perspective='CAMERA'
        v.shading.color_type='TEXTURE'
        v.shading.show_cavity=True
        v.overlay.show_overlays=False
bpy.ops.object.select_all(action='DESELECT')
bpy.ops.file.pack_all()
s.render.engine='CYCLES'
s.cycles.samples=24
bpy.ops.wm.save_as_mainfile(filepath=str(base/'Island.blend'))
bpy.ops.wm.open_mainfile(filepath=str(base/'Island.blend'))
print(len(bpy.data.objects),[i.name for i in bpy.data.images if i.packed_file])
assert bpy.context.scene.camera and len(bpy.data.objects)>200
