# Verificação estática dos scripts do Blender escritos pelo executor. Só lê o código com ast: nunca o executa.
# É uma barreira extra e não uma jaula: Python não dá para isolar por análise de código.
# Uso: python -I verificar_blender.py script.py [outro.py] -> JSON {"ok": bool, "problemas": [...]}
import ast
import json
import os
import re
import sys

IMPORTS = {'bpy', 'bmesh', 'mathutils', 'math', 'random', 'json', 'os.path'}
NOMES_PROIBIDOS = {'eval', 'exec', 'compile', '__import__', 'getattr', 'setattr', 'delattr', 'globals', 'locals', 'vars', 'dir',
                   'input', 'breakpoint', 'memoryview', 'help', 'exit', 'quit', 'object', 'super'}
# remove e unlink ficam de fora: bpy.data.meshes.remove é normal, e os.remove já cai na regra de os só com .path
ATRIBUTOS_PROIBIDOS = {'os', 'sys', 'subprocess', 'socket', 'shutil', 'urllib', 'http', 'requests', 'builtins', 'system', 'popen',
                       'wm', 'script', 'preferences', 'extensions',
                       'utils', 'app', 'texts', 'libraries', 'driver_namespace', 'handlers', 'as_module', 'execfile', 'url_open',
                       'python_file_run', 'addon_install', 'gi_frame', 'f_globals', 'codecs', 'decoder', 'encoder', 'scanner'}
JSON_PERMITIDO = {'load', 'loads', 'dump', 'dumps'}
OS_PATH_PERMITIDO = {'join', 'dirname', 'basename', 'splitext', 'exists', 'isfile', 'isdir'}
METODOS_SEM_POSICIONAL = {'save_render'}
# o kit de confiança: o executor só pode fazer `from kit_oficina import <nomes desta lista>` (igual a PUBLICO no kit)
KIT = 'kit_oficina'
KIT_PUBLICO = {'ANDAR', 'BANDA', 'CINZA_FERRO', 'AZUL_CAIXA', 'MADEIRA', 'BRANCO_AC', 'ROUPAS', 'PINTADAS_FAVELA',
               'CINZAS_FAVELA', 'CORES_LAJE', 'Casa', 'mats', 'volume', 'mureta', 'esqueleto', 'caixa_dagua',
               'caixa_no_suporte', 'ferros', 'telha', 'cobertura_leve', 'varal', 'bandeira', 'ar_condicionado', 'varanda',
               'escada_externa', 'pilotis', 'churrasqueira', 'tanque', 'escada_lances', 'triangulos', 'limpar_cena', 'salvar',
               'rua', 'poste', 'fio', 'pessoa', 'carro', 'mota', 'mesa_plastico', 'engradados', 'letreiro', 'grafite', 'nuvens', 'modelo', 'MODELOS_VIDA', 'terreno'}
CONFIAVEIS = {KIT, 'pecas_casa'}


def caminho_literal_seguro(texto):
    return not (os.path.isabs(texto) or re.match(r'^[A-Za-z]:|^[\\/~]', texto) or re.search(r'(^|[\\/])\.\.($|[\\/])', texto))


def formato_inteiro(v):
    spec = v.format_spec
    if v.conversion != -1 or not isinstance(spec, ast.JoinedStr) or len(spec.values) != 1 or not isinstance(spec.values[0], ast.Constant):
        return False
    return re.fullmatch(r'0?\d*[dxXob]', str(spec.values[0].value)) is not None


def caminho_seguro(no):
    if isinstance(no, ast.Constant):
        return isinstance(no.value, str) and caminho_literal_seguro(no.value)
    if isinstance(no, ast.JoinedStr):
        # o começo tem de ser texto relativo; a parte variável não pode ser verificada aqui
        # cada parte variável só pode ser um número inteiro ({i:02d}): um texto com ".." daria erro de formato
        partes = [p for p in no.values if isinstance(p, ast.Constant)]
        variaveis = [p for p in no.values if isinstance(p, ast.FormattedValue)]
        return (bool(no.values) and isinstance(no.values[0], ast.Constant) and all(caminho_literal_seguro(str(p.value)) for p in partes)
                and all(formato_inteiro(v) for v in variaveis))
    if isinstance(no, ast.Call) and cadeia(no.func) == 'os.path.join' and not no.keywords:
        return bool(no.args) and all(caminho_seguro(a) for a in no.args)
    return False


def cadeia(no):
    partes = []
    while isinstance(no, ast.Attribute):
        partes.append(no.attr)
        no = no.value
    if isinstance(no, ast.Name):
        partes.append(no.id)
        return '.'.join(reversed(partes))
    return ''


def verificar(arquivo, vistos, problemas):
    arquivo = os.path.abspath(arquivo)
    if arquivo in vistos:
        return
    vistos.add(arquivo)
    pasta = os.path.dirname(arquivo)
    nome = os.path.basename(arquivo)

    def mau(no, regra):
        problemas.append({'ficheiro': nome, 'linha': getattr(no, 'lineno', 0), 'regra': regra})

    try:
        with open(arquivo, encoding='utf-8') as f:
            arvore = ast.parse(f.read())
    except SyntaxError as erro:
        # linha, coluna e o texto da linha: sem isto o executor não sabe o que corrigir
        problemas.append({'ficheiro': nome, 'linha': erro.lineno or 0, 'regra': f'erro de sintaxe: {erro.msg} (coluna {erro.offset or 0}): {(erro.text or "").strip()[:160]}'})
        return
    except (OSError, ValueError) as erro:
        mau(None, 'não foi possível ler: ' + type(erro).__name__)
        return

    pais = {}
    for no in ast.walk(arvore):
        for filho in ast.iter_child_nodes(no):
            pais[filho] = no

    def local(modulo):
        return re.fullmatch(r'\w+', modulo) and os.path.isfile(os.path.join(pasta, modulo + '.py'))

    for no in ast.walk(arvore):
        if isinstance(no, ast.Import):
            for a in no.names:
                if a.name in ('os', 'os.path', 'sys'):
                    if a.asname:
                        mau(no, f'import {a.name} com outro nome')
                elif a.name in IMPORTS:
                    pass
                elif a.name in CONFIAVEIS:
                    mau(no, f'use "from {KIT} import ..." (só os nomes públicos do kit)')
                elif local(a.name):
                    verificar(os.path.join(pasta, a.name + '.py'), vistos, problemas)
                else:
                    mau(no, f'import proibido: {a.name}')
        elif isinstance(no, ast.ImportFrom):
            modulo = no.module or ''
            nomes = [a.name for a in no.names]
            if no.level:
                mau(no, 'import relativo')
            elif modulo == 'os' and nomes == ['path']:
                pass
            elif modulo == 'sys' and nomes == ['argv']:
                pass
            elif modulo == 'os.path' and set(nomes) <= OS_PATH_PERMITIDO:
                pass
            elif modulo == 'json' and set(nomes) <= JSON_PERMITIDO:
                pass
            elif modulo in IMPORTS - {'os.path', 'json'} and '*' not in nomes:
                if modulo == 'bpy' and set(nomes) & ATRIBUTOS_PROIBIDOS:
                    mau(no, 'from bpy com módulo proibido')
            elif modulo == KIT and '*' not in nomes and all(a.asname is None for a in no.names):
                fora = sorted(set(nomes) - KIT_PUBLICO)
                if fora:
                    mau(no, f'nomes que o kit não oferece: {", ".join(fora)}')
            elif modulo in CONFIAVEIS:
                mau(no, f'import do kit só com "from {KIT} import <nomes públicos>", sem * nem "as"')
            elif local(modulo) and '*' not in nomes:
                verificar(os.path.join(pasta, modulo + '.py'), vistos, problemas)
            else:
                mau(no, f'import proibido: {modulo}')
        elif isinstance(no, ast.Name):
            if no.id in NOMES_PROIBIDOS:
                mau(no, f'nome proibido: {no.id}')
            elif no.id.startswith('__') and no.id not in ('__name__', '__file__'):
                mau(no, f'nome interno: {no.id}')
            elif no.id == 'open':
                pai = pais.get(no)
                if not (isinstance(pai, ast.Call) and pai.func is no):
                    mau(no, 'open usado sem ser chamado')
            elif no.id in ('os', 'sys'):
                pai = pais.get(no)
                esperado = 'path' if no.id == 'os' else 'argv'
                if not (isinstance(pai, ast.Attribute) and pai.value is no and pai.attr == esperado):
                    mau(no, f'{no.id} só pode ser usado como {no.id}.{esperado}')
        elif isinstance(no, ast.Attribute):
            if no.attr.startswith('_'):
                mau(no, f'atributo interno: {no.attr}')
            elif no.attr in ATRIBUTOS_PROIBIDOS:
                mau(no, f'atributo proibido: {no.attr}')
            texto = cadeia(no)
            if texto.startswith('os.path.') and texto.count('.') == 2 and no.attr not in OS_PATH_PERMITIDO:
                mau(no, f'os.path sem permissão: {no.attr}')
            if texto.startswith('json.') and texto.count('.') == 1 and no.attr not in JSON_PERMITIDO:
                mau(no, f'json sem permissão: {no.attr}')
        elif isinstance(no, ast.Constant):
            if isinstance(no.value, str) and '__' in no.value:
                mau(no, 'texto com nome interno')
        elif isinstance(no, ast.Assign) or isinstance(no, ast.AugAssign) or isinstance(no, ast.AnnAssign):
            alvos = no.targets if isinstance(no, ast.Assign) else [no.target]
            for alvo in alvos:
                if isinstance(alvo, ast.Attribute) and alvo.attr.startswith('filepath') and not caminho_seguro(no.value):
                    mau(no, 'filepath tem de ser um caminho relativo escrito no script')
        elif isinstance(no, ast.Call):
            if isinstance(no.func, ast.Name) and no.func.id == 'open':
                if len(no.args) < 1 or not caminho_seguro(no.args[0]) or any(k.arg != 'encoding' and k.arg != 'mode' for k in no.keywords):
                    mau(no, 'open só com caminho relativo escrito no script')
            for k in no.keywords:
                if k.arg is None:
                    mau(no, 'chamada com ** não permitida')
                elif (k.arg.startswith('filepath') or k.arg == 'directory') and not caminho_seguro(k.value):
                    mau(no, f'{k.arg} tem de ser um caminho relativo escrito no script')
            if isinstance(no.func, ast.Attribute) and no.func.attr in METODOS_SEM_POSICIONAL and no.args:
                mau(no, f'{no.func.attr} só com filepath= escrito no script')

    # nomes do kit usados sem import: dizer TODOS de uma vez (senão o Blender pára num NameError por ciclo)
    importados = {a.asname or a.name for n in ast.walk(arvore) if isinstance(n, ast.ImportFrom) for a in n.names}
    definidos = {n.name for n in ast.walk(arvore) if isinstance(n, (ast.FunctionDef, ast.ClassDef))}
    definidos |= {t.id for n in ast.walk(arvore) if isinstance(n, (ast.Assign, ast.For, ast.comprehension)) for t in ast.walk(n.targets[0] if isinstance(n, ast.Assign) else n.target) if isinstance(t, ast.Name)}
    usados = {n.id for n in ast.walk(arvore) if isinstance(n, ast.Name) and isinstance(n.ctx, ast.Load)}
    faltam = sorted((usados & KIT_PUBLICO) - importados - definidos)
    if faltam:
        problemas.append({'ficheiro': nome, 'linha': 1, 'regra': f'nomes do kit usados sem import: acrescenta-os a "from {KIT} import ...": {", ".join(faltam)}'})


def principal(arquivos):
    problemas = []
    vistos = set()
    for arquivo in arquivos:
        verificar(arquivo, vistos, problemas)
    return {'ok': bool(arquivos) and not problemas, 'verificados': sorted(os.path.basename(v) for v in vistos), 'problemas': problemas}


if __name__ == '__main__':
    print(json.dumps(principal(sys.argv[1:])))
