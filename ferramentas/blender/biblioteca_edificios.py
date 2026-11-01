# BIBLIOTECA DE EDIFÍCIOS V2 — Morro Acima
# Gera 12 GLBs individuais e um GLB de conjunto para inspeção.
# Reutiliza o kit testado pecas_casa.py. A branch main não é alterada.
#
# Exemplo PowerShell:
# & "C:\Program Files\Blender Foundation\Blender 4.2\blender.exe" -b -P "ferramentas/blender/biblioteca_edificios.py" -- "ferramentas/glb/loteA_12ed.glb"
#
# Cada modelo individual: ferramentas/glb/loteA_v2/edif_<nome>.glb
# Conjunto (quatro colunas por três linhas): ferramentas/glb/loteA_12ed.glb
import bpy
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pecas_casa import (
    Casa, mats, volume, telha, caixa_dagua, ar_condicionado,
    varanda, mureta, varal, ferros, tanque, cobertura_leve,
    triangulos, exportar, previa,
)

ARGS = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SAIDA = ARGS[0] if ARGS else os.path.join(RAIZ, "ferramentas", "glb", "loteA_12ed.glb")
PREVIA = ARGS[1] if len(ARGS) > 1 and ARGS[1] != "-" else None
PASTA_MODELOS = os.path.join(RAIZ, "ferramentas", "glb", "loteA_v2")

TIPOS = [
    "A_pequena", "B_sobrado", "C_puxadinho", "D_3andares",
    "E_comercio", "F_oficina", "G_5andares", "H_terrace_house",
    "I_misto", "J_galpao", "K_torre_mista", "L_estilo_favela_grande",
]
PINTURAS = [
    ("#c9ad80", "#8aaec4"), ("#c77e5c", "#6a9666"),
    ("#b96a7e", "#d2ad55"), ("#5a82ad", "#c9a08a"),
    ("#d2ad55", "#8aaec4"), ("#9b968c", "#d2ad55"),
    ("#6a9666", "#b96a7e"), ("#8aaec4", "#c77e5c"),
    ("#c9a08a", "#6a9666"), ("#b0a898", "#8aaec4"),
    ("#5a82ad", "#d2ad55"), ("#c77e5c", "#b96a7e"),
]

def preparar_materiais(indice):
    tinta, segunda = PINTURAS[indice]
    mats(dict(
        tijolo="#d9c0b0", reboco="#b0a898",
        pintada=tinta, pintada2=segunda,
        laje="#9d978c", concreto="#c9c5bb",
        amianto=True, zinco=True
    ))

def bloco(c, x0, x1, y0, y1, andares, cores, recuo=0, frente=None):
    d = dict(x0=x0, x1=x1, y0=y0, y1=y1, andares=andares,
             acab=cores, recuo_ultimo=recuo, torto=0.035,
             frente=frente or [3] + [0] * (andares - 1))
    return volume(c, d, random.uniform(0.06, 0.72))

def cobertura(c, t, material="amianto"):
    x0, x1, y0, y1, z = t
    telha(c, x0, x1, y0, y1, z, z + 0.80, z + 0.25,
          mat=material, pedras=2, beiral=(0.12, 0.1, 0.25))

def torre(c, n, x0=-3.7, x1=3.4, y0=-4.5, y1=3.5, cores=None, recuo=0):
    cores = cores or ["tijolo"] * n
    return bloco(c, x0, x1, y0, y1, n, cores, recuo=recuo)

def detalhes(c, t, tipo, nivel=0):
    x0, x1, y0, y1, z = t
    if tipo == "caixa":
        caixa_dagua(c, x1 - 0.85, y1 - 0.85, z, r=0.43, h=0.66)
    elif tipo == "varal":
        varal(c, x0 + 0.45, x1 - 0.45, y1 - 1.1, z, altura=1.6)
    elif tipo == "obra":
        for x, y in ((x0 + 0.2, y0 + 0.2), (x1 - 0.2, y1 - 0.2)):
            ferros(c, x, y, z, 0.9)

def comercio(c, t, posicao=0):
    x0, x1, y0, y1, z = t
    # Porta/portão do atlas, toldo leve em zinco; sem modelar texto de marcas.
    c.parede((x0 + 0.12, y0 - 0.012), (x1 - 0.12, y0 - 0.012),
             0, "pintada", 3, 0.78 + posicao * 0.07, altura=2.75)
    c.caixa(x0 + 0.2, x1 - 0.2, y0 - 0.65, y0 - 0.06,
            2.45, 2.54, "zinco", escala_uv=1.5)
    c.caixa(x0 + 0.4, x1 - 0.4, y0 - 0.05, y0 + 0.04,
            2.61, 2.92, "pintada2", escala_uv=2.0)

def construir(nome):
    c = Casa()
    if nome == "A_pequena":
        a = bloco(c, -4.3, 1.5, -4.3, 3.7, 1, ["tijolo"])
        b = bloco(c, 1.6, 4.3, -1.3, 3.7, 1, ["reboco"])
        cobertura(c, a); cobertura(c, b, "zinco")
    elif nome == "B_sobrado":
        a = bloco(c, -4.6, 0.8, -4.4, 4.4, 2, ["reboco", "tijolo"])
        bloco(c, 1.0, 4.5, -2.0, 4.4, 1, ["pintada"])
        cobertura(c, a)
        varanda(c, -4.3, 0.5, -4.4, 3.0, mat="tijolo", prof=0.65)
    elif nome == "C_puxadinho":
        a = bloco(c, -4.6, 1.0, -4.6, 4.0, 2, ["pintada", "tijolo"], recuo=1.45)
        b = bloco(c, 1.1, 4.5, -2.3, 4.0, 1, ["pintada2"])
        detalhes(c, b, "caixa"); detalhes(c, b, "varal")
        detalhes(c, a, "obra")
    elif nome == "D_3andares":
        a = torre(c, 3, -4.0, 2.5, -4.4, 3.5, ["reboco", "tijolo", "pintada"], recuo=1.0)
        b = bloco(c, 2.6, 4.5, -1.0, 3.5, 1, ["tijolo"])
        cobertura(c, b, "zinco")
        detalhes(c, a, "caixa")
    elif nome == "E_comercio":
        a = torre(c, 2, -4.5, 4.5, -4.4, 3.2, ["pintada", "reboco"])
        comercio(c, a)
        detalhes(c, a, "caixa")
    elif nome == "F_oficina":
        a = bloco(c, -4.6, 4.4, -4.3, 2.4, 1, ["concreto"])
        cobertura(c, a, "zinco"); comercio(c, a, 1)
        bloco(c, 1.0, 4.4, 2.5, 4.5, 1, ["tijolo"])
    elif nome == "G_5andares":
        a = torre(c, 5, -4.1, 3.4, -4.6, 3.3,
                  ["reboco", "tijolo", "tijolo", "pintada", "tijolo"], recuo=1.2)
        bloco(c, 3.5, 4.6, 0.6, 3.3, 2, ["pintada2", "reboco"])
        detalhes(c, a, "caixa")
        varanda(c, -3.3, 2.9, -4.6, 3.0, mat="tijolo", prof=0.5)
    elif nome == "H_terrace_house":
        a = bloco(c, -4.5, 0.3, -4.4, 4.5, 2, ["pintada", "reboco"], recuo=1.6)
        b = bloco(c, 0.5, 4.5, -1.4, 4.5, 1, ["tijolo"])
        detalhes(c, b, "caixa"); detalhes(c, b, "varal")
        cobertura(c, a, "amianto")
    elif nome == "I_misto":
        a = torre(c, 3, -4.5, 3.3, -4.6, 3.8, ["pintada", "reboco", "tijolo"])
        comercio(c, a)
        detalhes(c, a, "caixa")
        varanda(c, -4.0, 2.8, -4.6, 6.0, mat="tijolo", prof=0.6)
    elif nome == "J_galpao":
        a = bloco(c, -4.6, 4.6, -4.2, 3.7, 1, ["concreto"])
        cobertura(c, a, "zinco"); comercio(c, a, 2)
        # Anexo pequeno no fundo, altura baixa
        bloco(c, 0.5, 4.4, 3.78, 4.6, 1, ["tijolo"])
    elif nome == "K_torre_mista":
        a = torre(c, 4, -4.0, 2.4, -4.5, 3.4,
                  ["tijolo", "reboco", "pintada", "tijolo"], recuo=1.0)
        bloco(c, 2.6, 4.5, -2.0, 3.4, 2, ["pintada2", "reboco"])
        detalhes(c, a, "obra")
        varanda(c, -3.6, 2.0, -4.5, 3.0, mat="reboco", prof=0.55)
    elif nome == "L_estilo_favela_grande":
        a = bloco(c, -4.7, -1.2, -4.5, 3.7, 2, ["tijolo", "pintada"], recuo=0.9)
        b = bloco(c, -1.05, 1.6, -2.2, 3.7, 1, ["pintada2"])
        d = bloco(c, 1.75, 4.55, -3.4, 3.7, 3, ["reboco", "tijolo", "tijolo"], recuo=0.8)
        cobertura(c, b, "zinco")
        detalhes(c, a, "varal"); detalhes(c, d, "caixa")
    else:
        raise ValueError("Tipo desconhecido: " + nome)
    return c.objeto("edif_" + nome)

def main():
    random.seed(20261102)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    os.makedirs(PASTA_MODELOS, exist_ok=True)
    os.makedirs(os.path.dirname(os.path.abspath(SAIDA)), exist_ok=True)
    ok, falhas = [], []
    for i, nome in enumerate(TIPOS):
        try:
            preparar_materiais(i)
            ob = construir(nome)
            individual = os.path.join(PASTA_MODELOS, "edif_" + nome + ".glb")
            exportar(individual, ob)
            ok.append(nome)
            print("OK", nome, triangulos(ob), "triângulos",
                  len(ob.data.materials), "materiais")
            # Só o GLB de conjunto posiciona os modelos lado a lado.
            ob.location = ((i % 4) * 12 - 18, (i // 4) * 13 - 13, 0)
        except Exception as exc:
            falhas.append((nome, str(exc)))
            print("ERRO", nome, repr(exc))
    if ok:
        exportar(SAIDA)
        print("Conjunto exportado:", os.path.abspath(SAIDA))
        if PREVIA:
            os.makedirs(os.path.dirname(os.path.abspath(PREVIA)), exist_ok=True)
            previa(os.path.abspath(PREVIA),
                   cam_loc=(47, -65, 58), res=(1100, 760), amostras=12)
            print("Prévia:", os.path.abspath(PREVIA))
    print("RESULTADO", len(ok), "/", len(TIPOS), "edifícios")
    if falhas:
        for nome, msg in falhas:
            print("FALHA", nome, msg)
        raise RuntimeError("Exportação incompleta: " + str(len(falhas)) + " falha(s)")

if __name__ == "__main__":
    main()
