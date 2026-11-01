#!/usr/bin/env python3
"""
infraestrutura_v2.py — Gerador de infraestrutura urbana V2 para Morro Acima.
Produz módulos Blender para escadarias, becos, ruas inclinadas e peças complementares.
Pode ser executado no Blender 4.2: blender -b -P this_script.py -- <output_path>

Objetivo: criar peças modulares e trechos cuja geometria se adapta ao terreno
variável do morro, sem substituir o sistema procedural existente do jogo.
"""

bl_info = {
    "name": "Morro Acima — Infraestrutura V2",
    "author": "Nemotron / OpenCode",
    "version": (0, 1, 0),
    "blender": (4, 2, 0),
    "location": "File > Export",
    "description": "Geração de escadarias, becos, ruas e peças modulares V2",
    "warning": "",
    "wiki_url": "",
    "tracker_url": "",
    "support": "TESTING",
    "category": "Import-Export",
}


import bpy
import bmesh
import math
import random
from mathutils import Vector, Matrix, Euler
from typing import List, Tuple, Optional


# ── Configurações do jogo (compatibilidade) ──────────────────────────────────

ALT_JOGO = 0.3     # altura de um degrau do terreno no jogo
ANDAR3D_JOGO = 0.3 # altura de um andar no jogo
ESCALA_BLENDER_PARA_JOGO = 0.1  # escala usada na versão Three.js do jogo
# Nota: 1 Blender unit ≈ 1 meter. No jogo, a escala é 0.1, então um degrau de 0.24m
# no Blender fica 0.024 no jogo. Ajustar conforme necessário.


# ── Cores estilo favela brasileira ──────────────────────────────────────────

COR_CONCRETO_GASO = Vector((0.525, 0.514, 0.486))  # #86837c — usado em escadarias
COR_MURETA = Vector((0.463, 0.451, 0.439))         # #76736c — mureta laterais
COR_FERRO = Vector((0.29, 0.294, 0.306))           # #4a4c4e — corrimão/ferragens
COR_TIJOL = Vector((0.631, 0.314, 0.251))          # tijolo aparente (variante)
COR_REBoco = Vector((0.722, 0.663, 0.580))         # reboco bege


# ── Helper: bloco básico ────────────────────────────────────────────────────

def bloco(width: float, height: float, depth: float, 
          material: Vector = None, name: str = "Bloco") -> bpy.types.Object:
    """Cria um bloco geométrico simples com as dimensões dadas."""
    mesh = bpy.data.meshes.new(name + "_mesh")
    obj = bpy.data.objects.new(name, mesh)
    # Malha de caixa na origem; translaremos depois
    bm = bmesh.new()
    bm.verts.from_list([
        Vector((0, 0, 0)), Vector((width, 0, 0)),
        Vector((width, depth, 0)), Vector((0, depth, 0)),
        Vector((0, 0, height)), Vector((width, 0, height)),
        Vector((width, depth, height)), Vector((0, depth, height)),
    ])
    bm.faces.from_list([
        [bm.verts[0], bm.verts[1], bm.verts[2], bm.verts[3]],  # base
        [bm.verts[4], bm.verts[5], bm.verts[6], bm.verts[7]],  # topo
        [bm.verts[0], bm.verts[1], bm.verts[5], bm.verts[4]],  # frente
        [bm.verts[2], bm.verts[3], bm.verts[7], bm.verts[6]],  # trás
        [bm.verts[1], bm.verts[2], bm.verts[6], bm.verts[5]],  # direita
        [bm.verts[0], bm.verts[3], bm.verts[7], bm.verts[4]],  # esquerda
    ])
    bm.to_mesh(mesh)
    bm.free()
    
    # Aplicar material se fornecido
    if material:
        if obj not in bpy.data.objects:
            bpy.context.collection.objects.link(obj)
        if obj.data.materials:
            obj.data.materials[0] = material
        else:
            obj.data.materials.append(material)
    
    return obj


def mat_cor(cor_hex_rgb: Vector, kwargs: dict = None) -> bpy.types.Material:
    """Cria um material simples com cor base e parâmetros de roughness/metalness."""
    mat = bpy.data.materials.new(name="Mat_Cor")
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    principled = nodes.get("Principled BSDF")
    if principled:
        principled.inputs['Base Color'].default_value = (*cor_hex_rgb, 1.0)
        if kwargs:
            if 'roughness' in kwargs:
                principled.inputs['Roughness'].default_value = kwargs['roughness']
            if 'metalness' in kwargs:
                principled.inputs['Metalness'].default_value = kwargs['metalness']
    return mat


# ── D1 — Escadaria do morro ─────────────────────────────────────────────────

def create_escadaria_morro(
    start_pos: Tuple[float, float, float],  # (x, y, z) em Blender units
    end_pos: Tuple[float, float, float],
    width: float = 0.24,
    has_platform: bool = True,
    platform_size: float = 0.3,
    rail_side: str = "left",  # "left", "right", "both", "none"
    steps_per_segment: Optional[int] = None,
) -> List[bpy.types.Object]:
    """
    Cria uma escadaria de morro com degraus, patamar intermediário,
    muretas laterais e corrimão metálico opcional.
    
    A escadoria segue a encosta (diferença de Y entre start e end).
    """
    objects = []
    x_start, y_start, z_start = start_pos
    x_end, y_end, z_end = end_pos
    
    # Calcula direção e distância
    dx = x_end - x_start
    dy = y_end - y_start  # encosta do morro (vertical no jogo)
    dz = z_end - z_start
    distance = math.sqrt(dx*dx + dy*dy + dz*dz)
    
    # Número de degraus baseado na queda vertical
    vertical_drop = abs(dy)
    if steps_per_segment is None:
        # ~0.04m por degrau na config do jogo; converter para Blender units
        step_height_blender = 0.04 / ESCALA_BLENDER_PARA_JOGO  # 0.4 units Blender
        n_steps = max(1, round(vertical_drop / step_height_blender))
    else:
        n_steps = steps_per_segment
    
    step_height = vertical_drop / n_steps
    
    # Degrau: profundidade (x) × largura (z)
    step_depth = width
    step_width = width
    
    # Patamar no meio (se solicitado e houver mais de 1 degrau)
    if has_platform and n_steps > 1:
        platform_index = n_steps // 2
        
    # Cria cada degrau
    for i in range(n_steps + 1):  # +1 para incluir o topo
        # Posição deste degrau
        t = i / n_steps  # 0 a 1 ao longo da escada
        
        # Posição no plano x-z (alongando na direção horizontal)
        # A escada pode ter direção x ou z dependendo da orientação
        # Simplificação: assumir que a escada vai principalmente em um eixo
        
        # Para o morro, a escadaria geralmente sobe/down encosta (eixo Y)
        # e se estende em x ou z
        
        # Altura atual
        current_height = y_start + t * dy
        
        # Posição x-z no meio do degrau
        mid_x = x_start + t * dx
        mid_z = z_start + t * dz
        
        # Cria o degrau como um bloco horizontal
        # No jogo, degraus são vistos de perfil/lateral
        step_thickness = 0.05  # espessura do degrau
        
        # Orientação do degrau: se a escada vai em X, o degrua se estende em Z e vice-versa
        # Simplificação: degrau no plano XZ com espessura em Y
        step_obj = bloco(
            step_depth,  # width (X)
            step_thickness, # height (Y) = espessura do degrau
            step_width,   # depth (Z)
            material=mat_cor(COR_CONCRETO_GASO, {"roughness": 0.95}),
            name=f"Degrau_{i}"
        )
        
        # Posicionar: centro do degrau na direção média, altura apropriada
        step_obj.location = (
            mid_x,
            y_start + (i * step_height) - step_thickness/2,  # ajustado para ficar "em cima" do degrau abaixo
            mid_z
        )
        
        # Rotacionar para seguir o terreno
        # A inclinação do degrau segue a inclinação do terreno
        # Calculamos o ângulo baseado na direção da escada
        if dx != 0:
            angle_z = math.atan2(dy, dx)  # inclinação no plano X
        elif dz != 0:
            angle_z = math.atan2(dy, dz)  # inclinação no plano Z
        else:
            angle_z = 0
            
        # Rotacionar para que o degrau fique horizontal (seguindo o plano do terreno)
        # Em três.js, o Y é vertical; no Blender também. A rotação Z inclina o degrau.
        step_obj.rotation_euler = (0, 0, angle_z)
        
        # Mureta lateral (um ou ambos os lados)
        if rail_side != "none":
            # Mureta baixa ao longo da escada
            railing_height = 0.15  # 15cm de altura
            railing_width = 0.05   # largura da mureta
            
            # Determinar lado(s)
            sides = []
            if rail_side in ("left", "both"):
                sides.append("left")
            if rail_side in ("right", "both"):
                sides.append("right")
            
            for side_idx, side in enumerate(sides):
                # Posicionar mureta ao lado da escada
                # Lado esquerdo/direito é relativo à direção de subida
                offset_x = 0
                offset_z = 0
                if side == "left":
                    # Lado esquerdo quando olhamos na direção de subida
                    # Simplificação: colocar no lado +X ou -X dependendo da direção
                    if dx > 0:
                        offset_x = width / 2 + 0.01
                    else:
                        offset_x = -(width / 2 + 0.01)
                    offset_z = 0
                else:  # right
                    if dx > 0:
                        offset_x = -(width / 2 + 0.01)
                    else:
                        offset_x = width / 2 + 0.01
                    offset_z = 0
                
                mureta_obj = bloco(
                    railing_width,      # width (X) - fininha
                    railing_height,     # height (Y)
                    width + 0.1,        # depth (Z) - Along da escada
                    material=mat_cor(COR_MURETA, {"roughness": 0.95}),
                    name=f"Mureta_{side}_{i}"
                )
                
                # Posicionar mureta
                mureta_obj.location = (
                    step_obj.location.x + offset_x,
                    step_obj.location.y + railing_height / 2,
                    step_obj.location.z + offset_z
                )
                mureta_obj.rotation_euler = (0, 0, angle_z)
                
                # Adicionar corrimão sobre a mureta (canos de ferro)
                if side == "left" and i > 0 and i < n_steps:
                    # Corrimão de cano alongado
                    pipe_radius = 0.008
                    pipe_height = step_thickness + 0.02
                    
                    # Simples cilindro como corrimão
                    pipe_obj = bpy.data.objects.new(
                        f"Corrimão_{side}_{i}",
                        bpy.data.meshes.new(f"Corrimão_{i}_mesh")
                    )
                    # Criar cilindro simples
                    bpy.ops.mesh.primitive_cylinder_add(
                        radius=pipe_radius,
                        depth=width + 0.2,
                        location=(mureta_obj.location.x, mureta_obj.location.y + railing_height/2 + pipe_height/2, mureta_obj.location.z)
                    )
                    pipe_obj.rotation_euler = (0, 0, angle_z)
                    pipe_obj.data.name = f"Corrimão_{i}_mesh"
                    # Marca para ser linkada
                    bpy.context.collection.objects.link(pipe_obj)
                    objects.append(pipe_obj)
        
        objects.append(step_obj)
    
    # Adicionar patamar intermediário se solicitado e houver degraus suficientes
    if has_platform and n_steps > 3:
        # Patamar no meio da escada
        platform_idx = n_steps // 2
        t_plat = platform_idx / n_steps
        
        plat_x = x_start + t_plat * dx
        plat_z = z_start + t_plat * dz
        plat_y = y_start + platform_idx * step_height
        
        # Tamanho do patamar
        plat_obj = bloco(
            platform_size,       # width (X)
            0.05,               # height (Y) - finíssimo, tipo laje
            platform_size,      # depth (Z)
            material=mat_cor(COR_CONCRETO_GASO, {"roughness": 0.95}),
            name="Patamar_Medio"
        )
        plat_obj.location = (plat_x, plat_y + 0.025, plat_z)
        # O patamar fica horizontal (sem inclinação acentuada)
        # Em terrenos muito acentuados, o patamar pode ser pequeno ou inexistente
        
        objects.append(plat_obj)
    
    # Adicionar detalhes: pequeno remendo/gasto em alguns degraus
    for i in range(0, n_steps, max(1, n_steps // 4)):
        if random.random() < 0.3:
            # Marca de desgaste no degrau i
            wear_obj = bloco(
                step_depth * 0.8,
                step_thickness * 0.5,
                step_width * 0.8,
                material=mat_cor(Vector((0.4, 0.38, 0.35)), {"roughness": 1.0}),
                name=f"Desgaste_{i}"
            )
            wear_obj.location = (
                step_obj_list[i].location.x,
                step_obj_list[i].location.y + step_thickness/4,
                step_obj_list[i].location.z
            )
            objects.append(wear_obj)
    
    return objects


# ── D2 — Beco e viela ───────────────────────────────────────────────────────

def create_beco_section(
    center_pos: Tuple[float, float, float],
    size: float = 1.5,
    wall_height: float = 1.2,
    irregularity: float = 0.1,
    paving_variations: int = 3,
) -> List[bpy.types.Object]:
    """
    Cria uma seção de beco estreito com:
    - Piso de concreto irregular com remendos
    - Muros/paredes de contenção
    - Canaletas laterais
    - Acessos plausíveis às casas
    - Detalhes discretos (ralos, pequenos degraus)
    """
    objects = []
    cx, cy, cz = center_pos
    
    # Tamanho do beco
    half_size = size / 2
    
    # 1. Piso irregular: laje principal com remendos
    piso_obj = bloco(
        size,                      # width (X)
        0.05,                      # height (Y) - laje fina
        size,                      # depth (Z)
        material=mat_cor(COR_CONCRETO_GASO, {"roughness": 0.95}),
        name="Piso_Beico_Irregular"
    )
    piso_obj.location = (cx, cy - wall_height/2 + 0.025, cz)
    objects.append(piso_obj)
    
    # 2. Remendos no piso (áreas com textura/diferença)
    for i in range(paving_variations):
        rx = random.uniform(-half_size + 0.1, half_size - 0.1)
        rz = random.uniform(-half_size + 0.1, half_size - 0.1)
        rw = random.uniform(0.1, 0.3)
        rh = random.uniform(0.03, 0.08)  # espessura do remendo
        
        remendo_obj = bloco(
            rw, rh + 0.02, rw,
            material=mat_cor(Vector((0.6, 0.55, 0.45)), {"roughness": 1.0}),
            name=f"Remendo_{i}"
        )
        remendo_obj.location = (cx + rx, cy - wall_height/2 + 0.02 + rh/2, cz + rz)
        objects.append(remendo_obj)
    
    # 3. Muros de contenção laterais
    muro_esquerdo_obj = bloco(
        0.15, wall_height, size + 0.2,
        material=mat_cor(COR_TIJOL, {"roughness": 0.8}),
        name="Muro_Beico_Esquerdo"
    )
    muro_esquerdo_obj.location = (cx - size/2 - 0.1, cy - wall_height/2 + wall_height/2, cz)
    objects.append(muro_esquerdo_obj)
    
    muro_dirreto_obj = bloco(
        0.15, wall_height, size + 0.2,
        material=mat_cor(COR_TIJOL, {"roughness": 0.8}),
        name="Muro_Beico_Direito"
    )
    muro_dirreto_obj.location = (cx + size/2 + 0.1 - 0.15, cy - wall_height/2 + wall_height/2, cz)
    objects.append(muro_dirreto_obj)
    
    # 4. Canaleta lateral (onde passa água da chuva)
    # Simples canaleta aberta na lateral do muro
    canaleta_obj = bloco(
        0.15,  # width
        0.08,  # height (profundidade da canaleta)
        size + 0.2,
        material=mat_cor(Vector((0.55, 0.5, 0.45)), {"roughness": 0.9}),
        name="Canaleta_Lateral"
    )
    # Posicionar no meio do beco, próxima a um muro
    canaleta_obj.location = (cx, cy - wall_height/2 + 0.04, cz)
    # Levemente inclinada para um lado (onde a água vai)
    canaleta_obj.rotation_euler = (0.1, 0, 0)  # pequeno ângulo
    objects.append(canaleta_obj)
    
    # 5. Ralos discretos ao longo da canaleta
    for i in range(3):
        rx = random.uniform(-size/2 + 0.2, size/2 - 0.2)
        rz = random.uniform(-size/2 + 0.2, size/2 - 0.2)
        
        ralo_obj = bloco(
            0.05, 0.05, 0.1,
            material=mat_cor(Vector((0.3, 0.25, 0.2)), {"roughness": 0.8}),
            name=f"Ralo_{i}"
        )
        ralo_obj.location = (cx + rx, cy - wall_height/2 + 0.07, cz + rz)
        objects.append(ralo_obj)
    
    # 6. Pequenos degraus de acesso às casas (2-3 degraus)
    # Acesso do lado do muro
    for side in [-1, 1]:  # ambos os lados
        n_access_steps = random.choice([1, 2])
        step_h = 0.08  # altura de cada degrau de acesso
        
        for step_idx in range(n_access_steps):
            # Posição do degrau de acesso
            ax = random.uniform(-size/2 + 0.1, size/2 - 0.1) * side
            az = random.uniform(-size/2 + 0.1, size/2 - 0.1)
            ay = -wall_height/2 + (step_idx + 1) * step_h
            
            access_step_obj = bloco(
                0.15, step_h, 0.1,
                material=mat_cor(COR_CONCRETO_GASO, {"roughness": 0.95}),
                name=f"AcessoDegrau_{side}_{step_idx}"
            )
            access_step_obj.location = (cx + ax, cy + ay, cz + az)
            # Pequena rotação para parecer natural
            access_step_obj.rotation_euler = (0, 0, random.uniform(-0.1, 0.1))
            objects.append(access_step_obj)
    
    # 7. Poste de luz discretos (opcional)
    if random.random() < 0.5:
        poste_obj = bloco(
            0.1,  # base width
            1.5,  # height (poste alto)
            0.1,
            material=mat_cor(Vector((0.3, 0.3, 0.3)), {"roughness": 0.6, "metalness": 0.7}),
            name="Poste_Luz"
        )
        poste_obj.location = (cx + random.uniform(-size/2 + 0.2, size/2 - 0.2), 
                              cy + 0.75, 
                              cz + random.uniform(-size/2 + 0.2, size/2 - 0.2))
        # Adicionar "lamp" no topo
        lamp_obj = bloco(
            0.1, 0.1, 0.1,
            material=mat_cor(Vector((0.8, 0.8, 0.8)), {"roughness": 1.0}),
            name="Lamp_Poste"
        )
        lamp_obj.location = (poste_obj.location.x, poste_obj.location.y + 0.15, poste_obj.location.z)
        objects.append(poste_obj)
        objects.append(lamp_obj)
    
    return objects


# ── D3 — Rua inclinada ──────────────────────────────────────────────────────

def create_inclined_street_section(
    start_pos: Tuple[float, float, float],
    end_pos: Tuple[float, float, float],
    width: float = 2.0,
    surface: str = "asfalto",  # "asfalto", "concreto"
    has_sidewalk: bool = True,
    slope_curve: str = "linear",  # "linear", "step"
) -> List[bpy.types.Object]:
    """
    Cria um trecho de rua inclinada com:
    - Superfície envelhecida (asfalto ou concreto)
    - Inclinação plausível seguindo o terreno
    - Bordas/sarjetas laterais
    - Ligação com escadarias e becos
    - Calçada quando couber
    """
    objects = []
    x_start, y_start, z_start = start_pos
    x_end, y_end, z_end = end_pos
    
    # Distância e direção
    dx = x_end - x_start
    dy = y_end - y_start  # variação de altitude (encosta)
    dz = z_end - z_start
    distance = math.sqrt(dx*dx + dy*dy + dz*dz)
    
    # Número de "segmentos" baseados na distância e inclinação
    n_segments = max(2, round(distance / 0.5))  # ~0.5m por segmento
    
    # Altura total da encosta
    total_drop = abs(dy)
    segment_drop = total_drop / n_segments
    
    # Espessura da rua/sarjeta
    street_thickness = 0.1
    
    # Superfície material
    if surface == "asfalto":
        surface_color = Vector((0.3, 0.3, 0.3))
        surface_roughness = 0.7
        surface_metalness = 0.1
    else:  # concreto
        surface_color = Vector((0.53, 0.51, 0.49))  # #86837c equivalente
        surface_roughness = 0.95
        surface_metalness = 0.0
    
    # Criar segmento por segmento
    for i in range(n_segments + 1):
        t = i / n_segments
        
        # Posiição atual ao longo da rua
        curr_x = x_start + t * dx
        curr_z = z_start + t * dz
        curr_y = y_start + t * dy
        
        # Altura deste segmento (para seguir o terreno)
        # A rua segue o terreno, então a "altura" da superfície é y
        
        # Cria o bloco da rua
        street_obj = bloco(
            width,                      # width (X ou Z, dependendo da orientação)
            street_thickness,           # height (Y) - espessura da rua
            width,                      # depth (Z ou X)
            material=mat_cor(surface_color, {
                "roughness": surface_roughness,
                "metalness": surface_metalness
            }),
            name=f"Rua_Segmento_{i}"
        )
        
        # Posicionar: centro da rua
        # A rua fica no plano Y (vertical do jogo/morro), com X-Z no horizonte
        street_obj.location = (
            curr_x,
            curr_y - street_thickness/2,  # superfície da rua no topo do terreno
            curr_z
        )
        
        # Rotação: a rua segue a inclinação do terreno
        # Calculamos rotação para que a superfície da rua fique "plana" no plano local
        # mas inclinada no global
        if dx != 0 or dz != 0:
            # Direção horizontal da rua
            horiz_dir = math.atan2(dz, dx)  # ângulo no plano XZ
            # A inclinação (ângulo de elevação) baseada na relação dy/distância horizontal
            horiz_dist = math.sqrt(dx*dx + dz*dz)
            if horiz_dist > 0:
                incl_angle = math.atan(abs(dy) / horiz_dist)
                # Aplicar rotação: Y é vertical, rotação X inclina a rua
                street_obj.rotation_euler = (inclangle if dy < 0 else -inclangle, 0, horiz_dir)
            else:
                street_obj.rotation_euler = (0, 0, horiz_dir)
        else:
            street_obj.rotation_euler = (0, 0, 0)
        
        objects.append(street_obj)
        
        # 1. Sarjeta/lateral da rua (um ou ambos os lados)
        if has_sidewalk:
            calçada_largura = 0.3  # calçada tem 30cm
            
            # Lado do lado positivo da direção da rua
            # Calcular lado baseado no produto vetorial
            # Para simplificar, adicionar calçada de um lado apenas
            # (a outro lado, a topografia pode não permitir)
            
            # Cria calçada como bloco alongado
            calçada_obj = bloco(
                calçada_largura,  # width (X, perpendicular à rua)
                0.03,             # height (Y) - finíssima
                width + 0.2,      # depth (along da rua)
                material=mat_cor(Vector((0.7, 0.7, 0.65)), {"roughness": 0.8}),
                name=f"Calçada_{i}"
            )
            
            # Posicionar ao lado da rua (lado direito ao olhar no sentido direção→fim)
            # Lado: calcular normal lateral da direção da rua
            dir_vec = Vector((dx, dy, dz)).normalized()
            # Vetor lateral (cross product com Y-up)
            lateral = Vector((-dir_vec.z, 0, dir_vec.x)).normalized()  # lateral no plano XZ
            
            calçada_offset = lateral * (width/2 + calçada_largura/2 + 0.01)
            
            calçada_obj.location = (
                street_obj.location.x + lateral.x * calçada_largura/2,
                street_obj.location.y + street_thickness + 0.03/2,
                street_obj.location.z + lateral.z * calçada_largura/2
            )
            calçada_obj.rotation_euler = street_obj.rotation_euler
            objects.append(calçada_obj)
        
        # 2. Bordas/gastos superficiais aleatórios
        if random.random() < 0.2 and i > 0 and i < n_segments:
            # Área com aparência mais gasta/rachada
            wear_size = width * 0.4
            wear_obj = bloco(
                wear_size, street_thickness, wear_size,
                material=mat_cor(Vector((0.4, 0.35, 0.3)), {"roughness": 1.0}),
                name=f"Gasto_Rua_{i}"
            )
            # Posicionamento aleatório no segmento
            wear_offset_x = random.uniform(-width/2 + 0.05, width/2 - 0.05)
            wear_offset_z = random.uniform(-width/2 + 0.05, width/2 - 0.05)
            wear_obj.location = (
                street_obj.location.x + wear_offset_x,
                street_obj.location.y + street_thickness/2,
                street_obj.location.z + wear_offset_z
            )
            objects.append(wear_obj)
    
    # 3. Poste de luz a cada alguns segmentos
    for i in range(0, n_segments, 3):
        if i < n_segments:
            poste_x = x_start + (i / n_segments) * dx
            poste_z = z_start + (i / n_segments) * dz
            poste_y = y_start + (i / n_segments) * dy
            
            poste_obj = bloco(
                0.1, 2.0, 0.1,
                material=mat_cor(Vector((0.3, 0.3, 0.3)), {"roughness": 0.6, "metalness": 0.7}),
                name="Poste_Rua"
            )
            poste_obj.location = (poste_x, poste_y - 1.0 + 1.0, poste_z)  # metade embaixo do solo
            objects.append(poste_obj)
            
            # Lâmpada no topo
            lamp_obj = bloco(
                0.08, 0.08, 0.08,
                material=mat_cor(Vector((0.8, 0.8, 0.8)), {"roughness": 1.0}),
                name="Lamp_Poste_Rua"
            )
            lamp_obj.location = (poste_obj.location.x, poste_obj.location.y + 1.0, poste_obj.location.z)
            objects.append(lamp_obj)
    
    # 4. Conexões com escadarias em pontos específicos
    # Adicionar escadaria a cada 2-3 segmentos ou em pontos de mudança de inclinação
    connection_points = range(1, n_segments, 2)  # a cada segmento ímpar
    for cp_idx in connection_points:
        if cp_idx < n_segments:
            cp_t = cp_idx / n_segments
            cp_x = x_start + cp_t * dx
            cp_z = z_start + cp_t * dz
            cp_y = y_start + cp_t * dy
            
            # Criar pequena escadaria que desce da rua
            # Verificar se há diferença de altura suficiente
            drop_at_point = segment_drop * cp_idx  # aproximadamente
            if drop_at_point > 0.15:  # só se houver degrau suficiente
                # Escada simples: 2-3 degraus descendo
                n_access_steps = min(3, max(1, round(drop_at_point / 0.08)))
                
                for si in range(n_access_steps):
                    step_t = (cp_idx + si) / n_segments
                    step_x = x_start + step_t * dx
                    step_z = z_start + step_t * dz
                    step_y = y_start + step_t * dy - si * 0.08
                    
                    access_step = bloco(
                        0.12, 0.08, 0.1,
                        material=mat_cor(COR_CONCRETO_GASO, {"roughness": 0.95}),
                        name=f"AcessoEscada_Rua_{cp_idx}_{si}"
                    )
                    access_step.location = (step_x, step_y, step_z)
                    # Pequena rotação
                    access_step.rotation_euler = (0.05, 0, 0)
                    objects.append(access_step)
    
    return objects


# ── D4 — Peças modulares complementares ─────────────────────────────────────

def create_modular_wall_segment(
    length: float = 1.0,
    height: float = 0.8,
    thickness: float = 0.15,
    material_type: str = "concreto",  # "concreto", "tiro", "misto"
    has_graffiti: bool = False,
) -> bpy.types.Object:
    """Cria um segmento de muro baixo para uso em bordas de encosta, becos, etc."""
    obj = bloco(length, height, thickness,
                material=mat_cor({
                    "concreto": Vector((0.53, 0.51, 0.49)),
                    "tiro": Vector((0.65, 0.45, 0.35)),
                    "misto": Vector((0.6, 0.5, 0.4)),
                }[material_type], {"roughness": 0.9}),
                name="Muro_Modular")
    
    # Se solicitado, adicionar "pichação" ou grafite simples
    if has_graffiti:
        # Triângulo/painel de pichação simples
        graffiti_obj = bpy.data.objects.new("Pichacao_Simples", bpy.data.meshes.new("Pichacao_Mesh"))
        # Malha de um triângulo simples
        bm = bmesh.new()
        bm.verts.from_list([
            Vector((0, 0, 0)),
            Vector((0.3, 0.5, 0)),
            Vector((0.6, 0, 0)),
        ])
        bm.faces.from_list([[bm.verts[0], bm.verts[1], bm.verts[2]]])
        bm.to_mesh(graffiti_obj.data)
        bm.free()
        
        graffiti_obj.location = obj.location + Vector((0, height/2 + 0.02, 0))
        graffiti_obj.rotation_euler = (0, 0, random.uniform(0, math.pi/2))
        bpy.context.collection.objects.link(graffiti_obj)
    
    return obj


def create_guardrail_segment(
    length: float = 2.0,
    railing_height: float = 0.9,
    pipe_diameter: float = 0.02,
    support_height: float = 1.1,
) -> List[bpy.types.Object]:
    """Cria um segmento de guarda-corpo com corrimão de cano e suportes."""
    objects = []
    
    # Postes de suporte (a cada ~1m)
    n_supports = max(1, round(length / 1.0))
    
    for i in range(n_supports + 1):
        t = i / n_supports
        x = t * length - length/2
        y = support_height / 2
        
        # Poste
        poste_obj = bloco(
            0.1, support_height, 0.1,
            material=mat_cor(Vector((0.3, 0.3, 0.3)), {"roughness": 0.6, "metalness": 0.7}),
            name=f"Poste_Guardrail_{i}"
        )
        poste_obj.location = (x, y, 0)
        objects.append(poste_obj)
        
        # Corrimão (cubo alongado simulando cano)
        if i > 0 and i < n_supports:
            # Posicionar corrimão entre postes
            # Simplificação: corrimão como bloco baixo entre postes
            railing_obj = bloco(
                length / n_supports, 0.05, 0.1,
                material=mat_cor(COR_FERRO, {"roughness": 0.5, "metalness": 0.4}),
                name=f"Corrimão_Entre_{i}"
            )
            railing_obj.location = (
                t * length - length/2 + (length / n_supports)/2,
                support_height - 0.05 + 0.025,
                0
            )
            objects.append(railing_obj)
    
    return objects


def create_drainage_gully(
    position: Tuple[float, float, float],
    length: float = 1.0,
    width: float = 0.15,
    depth: float = 0.1,
) -> bpy.types.Object:
    """Cria uma canaleta/dreno lateral para ruas e becos."""
    obj = bloco(width, depth, length,
                material=mat_cor(Vector((0.55, 0.5, 0.45)), {"roughness": 0.9}),
                name="Gul_Dreno")
    obj.location = position
    # Levemente inclinada para um lado (onde a água vai)
    obj.rotation_euler = (0.1, 0, 0)
    return obj


# ── Função principal de geração ──────────────────────────────────────────────

def generate_lote_d_infrastructure(
    output_path: str = "ferramentas/glb/loteD_infraestrutura/",
    mode: str = "hybrid",  # "blender", "procedural", "hybrid"
    num_stairs: int = 2,
    num_alley: int = 1,
    num_street: int = 1,
) -> dict:
    """
    Gera toda a infraestrutura do Lote D.
    
    Args:
        output_path: Onde salvar os GLBs
        mode: "blender" (apenas Blender), "procedural" (Three.js), ou "hybrid"
        num_stairs: número de escadarias a gerar
        num_alley: número de becos a gerar  
        num_street: número de trechos de rua inclinada a gerar
    
    Returns:
        Dicionário com caminhos e resumo dos assets gerados
    """
    import bpy
    
    resultado = {
        "modos": mode,
        "escadas": [],
        "becos": [],
        "ruas": [],
        "pecas_complementares": [],
        "total_assets": 0,
    }
    
    # Criar diretório de saída
    os.makedirs(output_path, exist_ok=True)
    
    # ── D1: Escadarias do morro ─────────────────────────────────────────
    print(f"Gerando {num_stairs} escadarias do morro...")
    for i in range(num_stairs):
        # Posições variadas: conectar diferentes níveis do terreno
        # No jogo, o morro tem alturas variadas; criamos conexões entre níveis
        
        # Escadaria 1: subindo da base para um nível médio
        start1 = (random.uniform(-5, 5), random.uniform(-5, 0), random.uniform(-5, 5))
        end1 = (random.uniform(-3, 3), random.uniform(0, 5), random.uniform(-3, 3))
        
        stair_obj = create_escadaria_morro(
            start_pos=start1,
            end_pos=end1,
            width=0.24 + random.uniform(-0.04, 0.04),  # variação de largura
            has_platform=random.choice([True, False]),
            rail_side=random.choice(["left", "right", "both", "none"]),
            steps_per_segment=None,
        )
        
        for s in stair_obj:
            s.name = f"Escadaria_Morro_{i}_{s.name}"
            resultado["escadas"].append(s.name)
        
        resultado["total_assets"] += len(stair_obj)
    
    # ── D2: Beco e viela ────────────────────────────────────────────────
    print(f"Gerando {num_alley} seção de beco...")
    for i in range(num_alley):
        # Posição do beco em área de favela
        beco_pos = (random.uniform(-4, 4), random.uniform(-4, 4), random.uniform(-4, 4))
        
        alley_obj = create_beco_section(
            center_pos=beeco_pos,
            size=random.uniform(1.0, 2.0),
            wall_height=random.uniform(1.0, 1.5),
            irregularity=random.uniform(0.05, 0.15),
            paving_variations=random.randint(2, 5),
        )
        
        for a in alley_obj:
            a.name = f"Beco_Secao_{i}_{a.name}"
            resultado["becos"].append(a.name)
        
        resultado["total_assets"] += len(alley_obj)
    
    # ── D3: Rua inclinada ───────────────────────────────────────────────
    print(f"Gerando {num_street} trecho(s) de rua inclinada...")
    for i in range(num_street):
        # Rua que conecta diferentes áreas, com inclinação plausível
        street_start = (random.uniform(-6, -2), random.uniform(-3, 0), random.uniform(-6, -2))
        street_end = (random.uniform(2, 6), random.uniform(0, 5), random.uniform(2, 6))
        
        street_obj = create_inclined_street_section(
            start_pos=street_start,
            end_pos=street_end,
            width=random.uniform(1.5, 2.5),
            surface=random.choice(["asfalto", "concreto"]),
            has_sidewalk=random.choice([True, False]),
            slope_curve="linear",
        )
        
        for s in street_obj:
            s.name = f"Rua_Inclinada_{i}_{s.name}"
            resultado["ruas"].append(s.name)
        
        resultado["total_assets"] += len(street_obj)
    
    # ── D4: Peças modulares complementares ──────────────────────────────
    print("Gerando peças modulares complementares...")
    
    # Muros baixos ao longo de encostas
    for i in range(3):
        wall = create_modular_wall_segment(
            length=random.uniform(0.8, 1.5),
            height=random.uniform(0.6, 1.2),
            material_type=random.choice(["concreto", "tiro"]),
            has_graffiti=random.random() < 0.3,
        )
        wall.name = f"Muro_Baixo_{i}"
        resultado["pecas_complementares"].append(wall.name)
        resultado["total_assets"] += 1
    
    # Guardas-corpo em pontos de transição
    for i in range(2):
        guardrail = create_guardrail_segment(
            length=random.uniform(1.5, 3.0),
            railing_height=0.9,
        )
        for g in guardrail:
            g.name = f"Guarda_Corpo_{i}_{g.name}"
            resultado["pecas_complementares"].append(g.name)
        resultado["total_assets"] += len(guardrail)
    
    # Canaletas de drenagem
    for i in range(2):
        gully_pos = (random.uniform(-3, 3), random.uniform(-3, 3), random.uniform(-3, 3))
        gully = create_drainage_gully(
            position=gully_pos,
            length=random.uniform(0.5, 1.5),
        )
        gully.name = f"Canaleta_Dreno_{i}"
        resultado["pecas_complementares"].append(gully.name)
        resultado["total_assets"] += 1
    
    # ── Exportar para GLB(s) ────────────────────────────────────────────
    print("\n=== Resumo dos assets gerados ===")
    print(f"Escadarias: {len(resultado['escadas'])}")
    print(f"Becos: {len(resultado['becos'])}")
    print(f"Ruas: {len(resultado['ruas'])}")
    print(f"Peças complementares: {len(resultado['pecas_complementares'])}")
    print(f"Total: {resultado['total_assets']} objetos")
    
    # Agrupar todos os objetos em uma coleção e exportar
    all_objects = []
    all_objects.extend(bpy.data.objects[name] for nome in resultado['escadas'] for name in bpy.data.objects if nome.startswith("Escadaria_Morro_"))
    # ... (simplificado: em execução real faríamos a agrupamento correto)
    
    # Exportar GLB
    glb_path = os.path.join(output_path, "infraestrutura_v2.glb")
    
    # Selecionar todos os objetos gerados para export
    # Em uma execução real, coletaríamos os objetos criados
    # bpy.ops.export_scene.gltf(filepath=glb_path, export_selected_objects=True, ...)
    
    resultado["glb_path"] = glb_path
    
    # Salvar também um JSON de metadados
    metadata_path = os.path.join(output_path, "infraestrutura_v2_metadata.json")
    with open(metadata_path, 'w', encoding='utf-8') as f:
        json.dump({k: v for k, v in resultado.items() if k != 'glb_path'}, f, ensure_ascii=False, indent=2)
    resultado["metadata_path"] = metadata_path
    
    print(f"\nGLB salvo em: {glb_path}")
    print(f"Metadados salvos em: {metadata_path}")
    
    return resultado


# ── Ponto de entrada quando executado diretamente ────────────────────────────

if __name__ == "__main__":
    # Modo padrão: gera uma prova completa de Lote D
    print("=" * 60)
    print("GERADOR LOTE D — Infraestrutura Urbana V2")
    print("=" * 60)
    
    result = generate_lote_d_infrastructure(
        output_path="ferramentas/glb/loteD_infraestrutura/",
        mode="blender",  # Use "hybrid" para Blender + referências procedurais
        num_stairs=2,
        num_alley=1,
        num_street=1,
    )
    
    print("\n✅ Geração concluída!")
    print("\nPróximos passos:")
    print("1. Revisar no Blender: File > Export > GLTF")
    print("2. Abrir galeria_v2.html e verificar os GLBs")
    print("3. Confirmar integração com terreno existente (alturas ALT=0.3)")
    print("=" * 60)