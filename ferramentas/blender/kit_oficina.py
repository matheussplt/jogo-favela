# KIT DA OFICINA (2026-11-05) — a porta de entrada do Nemotron para o kit de peças (pecas_casa.py).
# O script do executor só importa daqui: `from kit_oficina import Casa, volume, ..., salvar`.
# Este ficheiro e o pecas_casa.py são código de confiança (revistos pelo coordenador): o executor não os pode editar,
# e o adaptador recusa correr o Blender se mudarem. Os caminhos de saída são decididos AQUI, nunca pelo script.
import math
import os
import re

import bpy

from pecas_casa import (  # noqa: F401  (reexportadas para o executor)
    ANDAR, BANDA, CINZA_FERRO, AZUL_CAIXA, MADEIRA, BRANCO_AC, ROUPAS,
    PINTADAS_FAVELA, CINZAS_FAVELA, CORES_LAJE,
    Casa, mats, volume, mureta, esqueleto, caixa_dagua, caixa_no_suporte, ferros, telha, cobertura_leve,
    varal, bandeira, ar_condicionado, varanda, escada_externa, pilotis, churrasqueira, tanque, escada_lances,
    triangulos, exportar, previa,
)

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SAIDA = os.path.join(RAIZ, 'ferramentas', 'glb', 'oficina')
# o que o executor pode importar deste módulo (o verificador usa a mesma lista)
PUBLICO = ['ANDAR', 'BANDA', 'CINZA_FERRO', 'AZUL_CAIXA', 'MADEIRA', 'BRANCO_AC', 'ROUPAS', 'PINTADAS_FAVELA',
           'CINZAS_FAVELA', 'CORES_LAJE', 'Casa', 'mats', 'volume', 'mureta', 'esqueleto', 'caixa_dagua',
           'caixa_no_suporte', 'ferros', 'telha', 'cobertura_leve', 'varal', 'bandeira', 'ar_condicionado', 'varanda',
           'escada_externa', 'pilotis', 'churrasqueira', 'tanque', 'escada_lances', 'triangulos', 'limpar_cena', 'salvar']


def limpar_cena():
    """Começa de uma cena vazia (sem o cubo, a câmara e a luz de fábrica)."""
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o, do_unlink=True)


def salvar(ob, nome, previa_png=True, cam_loc=(21, -24, 17), cam_rot=(62, 0, 41), lente=38):
    """Exporta o objeto para ferramentas/glb/oficina/<nome>.glb e (opcional) faz o render <nome>.png.
    nome: só letras minúsculas, algarismos e _ (3 a 40). Devolve o nº de triângulos e imprime-o."""
    if not re.fullmatch(r'[a-z0-9_]{3,40}', nome or ''):
        raise ValueError('nome inválido para salvar: use a-z, 0-9 e _')
    os.makedirs(SAIDA, exist_ok=True)
    tri = triangulos(ob)
    exportar(os.path.join(SAIDA, nome + '.glb'), so_selecionado=ob)
    if previa_png:
        previa(os.path.join(SAIDA, nome + '.png'), cam_loc=cam_loc, cam_rot=cam_rot, lente=lente, res=(1280, 720), amostras=24)
    print('OFICINA_RESULTADO', nome, 'triangulos', tri)
    return tri
