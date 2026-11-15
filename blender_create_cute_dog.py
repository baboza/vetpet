# ==============================================================================
# BLENDER PYTHON SCRIPT: Seamless Sculpted Golden Retriever (Metaball Muscle
# Fusion + Voxel Remesh + Shape Keys + Export .GLB)
#
# จุดเด่น: ใช้ระบบ Metaballs ของ Blender หลอมรวมมัดกล้ามเนื้อ กะโหลก หน้าอก เอว สะโพก
# เข้าเป็นเนื้อเดียวกันไร้รอยต่อ (Zero Seams!) ตามสรีระสุนัขพันธุ์ Golden Retriever
# ==============================================================================

import bpy
import os

def clear_scene():
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete(use_global=False)

def make_mat(name, rgba, roughness=0.68):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = rgba
        bsdf.inputs["Roughness"].default_value = roughness
    return mat

def build_golden_retriever():
    clear_scene()

    mat_gold = make_mat("Golden_Retriever_Coat", (0.86, 0.57, 0.24, 1.0), 0.70)
    mat_dark = make_mat("Golden_Dark_Pigment", (0.09, 0.08, 0.07, 1.0), 0.18)

    # 1. Create Metaball Organic Sculpt for Seamless Golden Retriever Body & Head
    mball_data = bpy.data.metaballs.new("GoldenRetrieverBody")
    mball_data.resolution = 0.025
    mball_data.render_resolution = 0.02
    mball_data.threshold = 0.6

    mball_obj = bpy.data.objects.new("Golden_Retriever", mball_data)
    bpy.context.collection.objects.link(mball_obj)

    def add_meta(co, radius, sx=1.0, sy=1.0, sz=1.0, el_type='ELLIPSOID'):
        el = mball_data.elements.new(type=el_type)
        el.co = co
        el.radius = radius
        el.size_x = sx
        el.size_y = sy
        el.size_z = sz
        return el

    # Spine, Deep Brisket/Chest, Tucked Loin/Waist, Croup
    add_meta((0, -0.28, 0.58), 0.25, 0.95, 1.15, 1.05) # Deep Golden Chest
    add_meta((0, -0.02, 0.59), 0.22, 0.88, 1.25, 0.92) # Lumbar Waist
    add_meta((0, 0.28, 0.61), 0.23, 0.92, 1.05, 0.98)  # Pelvis / Croup

    # Muscular Neck, Broad Skull, Defined Stop, Deep Retriever Muzzle
    add_meta((0, -0.40, 0.76), 0.17, 0.85, 0.90, 1.10) # Neck
    add_meta((0, -0.50, 0.96), 0.20, 0.98, 0.95, 0.90) # Broad Skull
    add_meta((0, -0.70, 0.91), 0.13, 0.85, 1.18, 0.78) # Deep Retriever Muzzle

    # Plumed Tail
    add_meta((0, 0.52, 0.68), 0.09, 0.6, 1.6, 0.8)
    add_meta((0, 0.72, 0.76), 0.08, 0.5, 1.6, 0.9)

    # 4 Muscular Legs & Paws
    for sx in [0.155, -0.155]:
        # Front leg
        add_meta((sx, -0.28, 0.36), 0.095, 0.75, 0.8, 1.4)
        add_meta((sx, -0.29, 0.16), 0.075, 0.65, 0.7, 1.3)
        add_meta((sx, -0.34, 0.05), 0.08, 0.8, 1.0, 0.55)
        # Hind leg
        add_meta((sx * 1.05, 0.28, 0.38), 0.11, 0.8, 1.0, 1.4)
        add_meta((sx * 1.05, 0.31, 0.16), 0.075, 0.65, 0.7, 1.3)
        add_meta((sx * 1.05, 0.26, 0.05), 0.08, 0.8, 1.0, 0.55)

    # Convert Metaball to Seamless Polygon Mesh!
    bpy.context.view_layer.objects.active = mball_obj
    mball_obj.select_set(True)
    bpy.ops.object.convert(target='MESH')
    dog_mesh = bpy.context.active_object
    dog_mesh.name = "Golden_Retriever_Seamless"
    bpy.ops.object.shade_smooth()
    dog_mesh.data.materials.append(mat_gold)

    # Add Veterinary Shape Keys (Basis, BCS_Thin, BCS_Obese, Abdomen_Bloat)
    dog_mesh.shape_key_add(name="Basis")
    sk_thin = dog_mesh.shape_key_add(name="BCS_Thin")
    sk_obese = dog_mesh.shape_key_add(name="BCS_Obese")
    sk_bloat = dog_mesh.shape_key_add(name="Abdomen_Bloat")

    for i, v in enumerate(dog_mesh.data.vertices):
        co = v.co
        if -0.22 < co.y < 0.25 and 0.36 < co.z < 0.78:
            w = max(0.0, 1.0 - abs(co.y) / 0.28)
            sk_thin.data[i].co.x = co.x * (1.0 - 0.30 * w)
            sk_obese.data[i].co.x = co.x * (1.0 + 0.36 * w)
            if co.z < 0.56:
                sk_bloat.data[i].co.x = co.x * (1.0 + 0.42 * w)
                sk_bloat.data[i].co.z = co.z - 0.12 * w

    out_dir = r"c:\xampp\htdocs\pet"
    if os.path.exists(out_dir):
        out_path = os.path.join(out_dir, "golden_retriever.glb")
        bpy.ops.export_scene.gltf(
            filepath=out_path,
            export_format='GLB',
            export_morph=True,
            export_yup=True
        )
        print(f"Exported seamless Golden Retriever GLB to: {out_path}")

if __name__ == "__main__":
    build_golden_retriever()
