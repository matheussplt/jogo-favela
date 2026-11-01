# CASA-MODELO DA FAVELA ("hero house") — 2026-11-01
# Base: a casa do jogo favela-n4-v17 (3 pisos de tijolo, volumes divididos, laje com caixas d'água).
# Mantém a LINGUAGEM do jogo (as mesmas texturas, desenhadas pelo jogo e gravadas por ferramentas/exportar-texturas.js;
# andar de 3 m; lote de ~9,7 m; janelas do atlas) e melhora proporções, leitura dos pisos, silhueta e detalhes.
# Tudo vem de PARÂMETROS (dicionário P): mudar um número = uma variante nova. É isto que o OpenCode vai escalar.
#
# Uso:  blender -b -P ferramentas/blender/casa_modelo.py -- saida.glb [previa.png] [variante]
#   ou: python ferramentas/blender/casa_modelo.py saida.glb [previa.png] [variante]   (pacote bpy 4.2)
#   variante: base (padrão) | baixa | rebocada | sem_escada   (ver VARIANTES no fim)
import bpy, math, os, random, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pecas_casa import *   # o kit partilhado com a biblioteca de casas (biblioteca_casas.py)

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
SAIDA = args[0] if args else 'casa_modelo.glb'
PREVIA = args[1] if len(args) > 1 and args[1] != '-' else None
VARIANTE = args[2] if len(args) > 2 else 'base'


# ---------------- parâmetros da casa-base ----------------
P = dict(
    semente=17,
    # volume A (frente-esquerda, o "corpo" da casa): 3 pisos, o último recuado (sobra terraço com varal e bandeira)
    A=dict(x0=-4.7, x1=0.25, y0=-4.7, y1=1.1, andares=3, recuo_ultimo=1.6, acab=['tijolo', 'tijolo', 'tijolo']),
    # volume B (frente-direita, mais recuado): térreo rebocado (a parte "antiga"), 1.º andar no tijolo (a ampliação)
    B=dict(x0=0.35, x1=3.85, y0=-4.15, y1=1.1, andares=2, acab=['reboco', 'tijolo']),
    # volume C (fundo, colado no barranco): 2 pisos, telha de fibrocimento em meia-água caindo para trás
    C=dict(x0=-4.7, x1=4.7, y0=1.1, y1=4.7, andares=2, acab=['tijolo', 'tijolo']),
    varanda=True,          # varanda de laje com grade no 1.º andar do volume A
    escada=True,           # escada externa de concreto ao lado do volume B, até à laje dele
    inacabado=True,        # 2.º andar do B começado: 3 fiadas de bloco + ferros de espera
    caixas=2,              # caixas d'água na laje do B (sobre base de concreto)
    varal=True, bandeira='flamengo', pixo='pixo_flamengo_0',
    tijolo='#d9c0b0', reboco='#b0a898', laje='#9d978c', concreto='#c9c5bb',
)
VARIANTES = {
    'base': {},
    'baixa': dict(A=dict(P['A'], andares=2, acab=['tijolo', 'tijolo']), B=dict(P['B'], andares=1, acab=['reboco']), inacabado=False),
    'rebocada': dict(A=dict(P['A'], acab=['reboco', 'reboco', 'tijolo']), B=dict(P['B'], acab=['reboco', 'reboco']), reboco='#d2ad55'),
    'sem_escada': dict(escada=False, varanda=False, bandeira='vasco', pixo='pixo_vasco_0', caixas=1),
}
P.update(VARIANTES[VARIANTE])
random.seed(P['semente'])


def casa():
    c = Casa()
    A, B, C = P['A'], P['B'], P['C']
    tA = volume(c, A, 0.05)
    tB = volume(c, B, 0.62)
    tC = volume(c, C, 0.3)
    # C: telha de fibrocimento em meia-água por cima da laje, caindo para trás (silhueta: nem tudo é caixa)
    X0, X1, Y0, Y1, Z = tC
    telha(c, X0, X1, Y0, Y1, Z, Z + 0.9, Z + 0.35)

    # B: laje com caixas d'água, ferros de espera e o 2.º andar só começado (fiadas de bloco)
    X0, X1, Y0, Y1, Z = tB
    for k in range(P['caixas']):
        caixa_dagua(c, X1 - 0.9 - k * 1.45, Y1 - 1.0, Z)
    for (x, y) in ((X0 + 0.15, Y0 + 0.15), (X1 - 0.15, Y0 + 0.15), (X0 + 0.15, Y1 - 0.15)):
        ferros(c, x, y, Z)
    if P['inacabado']:
        c.muro((X0 + 0.04, Y0 + 0.04), (X0 + 2.0, Y0 + 0.04), Z, 0.6)
        c.muro((X0 + 0.04, Y1 - 0.04), (X0 + 0.04, Y0 + 0.04), Z, 0.9)

    # A: terraço do andar recuado com varal e bandeira no mastro; ar-condicionado na lateral
    X0, X1, Y0, Y1, Z = tA
    zt = (A['andares'] - 1) * ANDAR
    if P['varal']:
        varal(c, X0 + 0.35, X1 - 0.35, A['y0'] + A['recuo_ultimo'] * 0.5, zt)
    if P['bandeira']:
        bandeira(c, X1 - 0.3, A['y0'] + 0.25, zt + 0.9)
    ar_condicionado(c, X0, -2.25, ANDAR + 1.9)

    # varanda de laje no 1.º andar do A (com 2 pisos o 1.º andar já é o recuado: não cabe varanda)
    if P['varanda'] and A['andares'] >= 3:
        varanda(c, A['x0'], A['x1'], A['y0'], ANDAR)

    # escada externa de concreto ao lado do B até à laje dele
    if P['escada']:
        escada_externa(c, B['x1'] + 0.1, B['x1'] + 0.95, B['y0'] + 0.1, B['y1'] - 0.3, B['andares'] * ANDAR)

    # pichação na parede rebocada do térreo do B (frente) e outra no fundo
    if P['pixo']:
        pixo(c, B['x0'] + 0.5, B['x0'] + 3.0, B['y0'], 0.5, 1.45)
        pixo(c, C['x1'] - 3.4, C['x1'] - 0.6, C['y1'], 1.6, 2.6, sentido='+y')
    return c.objeto('casa_modelo_' + VARIANTE)


bpy.ops.wm.read_factory_settings(use_empty=True)
mats(P)
ob = casa()
print('casa-modelo', VARIANTE, 'triângulos:', triangulos(ob), 'materiais:', len(ob.data.materials))
if PREVIA:
    previa(PREVIA)
exportar(SAIDA)
print('GLB gravado em', SAIDA)
