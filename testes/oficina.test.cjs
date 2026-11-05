// Contrato do modo oficina e verificação estática dos scripts do Blender. Carregado por orquestracao.test.cjs.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { validarOficina, montarPerfil, dentroDe, ambienteLimpo, MARCADOR } = require('../ferramentas/orquestracao/oficina.cjs');

const tarefa = { project: 'favela-city', id: 'favela-oficina-001', type: 'workshop', objective: 'Criar script', context: 'Trecho', allowed_files: ['ferramentas/blender/casa_nova.py', 'ferramentas/glb/novos/*'], max_seconds: 600 };
test('oficina aceita o contrato e rejeita tipo, tempo, campo a mais e scripts fora do sítio', () => {
  validarOficina(tarefa);
  validarOficina({ ...tarefa, blender_scripts: ['ferramentas/blender/casa_nova.py'], max_cycles: 5, max_seconds: 1800 });
  for (const diff of [{ project: 'outro' }, { type: 'text_review' }, { type: 'shell' }, { command: 'git push' }, { max_seconds: 1801 }, { max_seconds: 10 }, { max_cycles: 6 }, { retomar: 'sim' }, { max_cycles: 0 }, { allowed_files: [] }, { context: 'x'.repeat(6001) }, { blender_scripts: ['../fora.py'] }, { blender_scripts: ['testes/a.py'] }]) {
    assert.throws(() => validarOficina({ ...tarefa, ...diff }), undefined, JSON.stringify(diff));
  }
});
for (const g of ['testes/a.js', 'testes/*', '.github/workflows/a.yml', '.opencode/agents/a.md', 'ferramentas/orquestracao/a.cjs', 'ferramentas/opencode/a.md', 'js/lib/three.min.js', 'AGENTS.md', 'CLAUDE.md', 'package.json', '.env', '*', '*.py', 'ferramentas/*', 'test*', 'j*', '../fora.txt', 'docs/../testes/a.js', 'C:/Users/x', '/etc/passwd', 'docs/*']) {
  test(`oficina rejeita o glob ${g}`, () => assert.throws(() => validarOficina({ ...tarefa, allowed_files: [g] })));
}
test('oficina monta as regras de edição e confere ficheiros tocados', () => {
  const perfil = montarPerfil(`inicio\n${MARCADOR}\nfim`, ['ferramentas/glb/novos/*']);
  assert.match(perfil, /action: edit\n    resource: "ferramentas\/glb\/novos\/\*"\n    effect: allow/);
  assert.ok(!perfil.includes(MARCADOR));
  assert.throws(() => montarPerfil('sem marcador', ['a/b']));
  assert.ok(dentroDe(['ferramentas/glb/novos/*'], 'ferramentas/glb/novos/a/b.glb'));
  assert.ok(!dentroDe(['ferramentas/glb/novos/*'], 'ferramentas/glb/outro.glb'));
  assert.deepEqual(ambienteLimpo({ PATH: 'x', GH_TOKEN: 'y', NVIDIA_API_KEY: 'z', OPENCODE_SERVER: 'w' }), { PATH: 'x' });
});
test('perfil da oficina nega tudo de início e fora da pasta, e não dá Blender nem push ao modelo', () => {
  const texto = fs.readFileSync(path.join(__dirname, '../.opencode/agents/favela-oficina.md'), 'utf8');
  const cabecalho = texto.split('---')[1].replace(/\r/g, '');
  assert.ok(cabecalho.includes(MARCADOR));
  assert.ok(cabecalho.includes('action: "*"\n    resource: "*"\n    effect: deny'));
  assert.ok(cabecalho.includes('action: external_directory\n    resource: "*"\n    effect: deny'));
  const shell = [...cabecalho.matchAll(/action: shell\n    resource: "([^"]*)"/g)].map(m => m[1]);
  assert.deepEqual(shell, ['git status', 'git diff', 'git diff --stat', 'git log --oneline -20']);
  assert.ok(texto.includes('FAVELA_OFICINA_V1_20261105'));
});

const BONS = [
  `import bpy, bmesh, math, random, json
from mathutils import Vector
import os.path
import sys
args = sys.argv
bpy.ops.mesh.primitive_cube_add(size=2)
bpy.ops.export_scene.gltf(filepath='ferramentas/glb/novos/a.glb')
bpy.context.scene.render.filepath = 'testes/saida/a.png'
print(os.path.join('a', 'b'), json.dumps({}))
`,
  `import bpy
for i in range(3):
    bpy.ops.export_scene.gltf(filepath=f'ferramentas/glb/novos/c_{i:02d}.glb')
with open('ferramentas/glb/novos/x.json', 'w', encoding='utf-8') as f:
    f.write('{}')
`,
  `from kit_oficina import Casa, mats, volume, telha, caixa_dagua, ar_condicionado, limpar_cena, salvar
import random
limpar_cena()
mats(dict(tijolo='#d9c0b0', reboco='#b0a898', pintada='#c9ad80', laje='#9d978c', concreto='#c9c5bb'))
c = Casa()
t = volume(c, dict(x0=-3.5, x1=3.5, y0=-4.0, y1=4.0, andares=2, acab=['pintada', 'pintada']), 0.3)
caixa_dagua(c, t[1] - 0.8, t[3] - 0.8, t[4])
salvar(c.objeto('casa_suburbio_01'), 'casa_suburbio_01')
`,
];
const MAUS = [
  'import kit_oficina', 'from kit_oficina import exportar', 'from kit_oficina import previa', 'from kit_oficina import *', 'from kit_oficina import salvar as s', 'from pecas_casa import Casa', 'import pecas_casa',
  'import subprocess', 'import socket', 'import urllib.request', 'import requests', 'import http.client', 'import shutil', 'import pathlib', 'import ctypes',
  'from subprocess import run', "import os\nos.system('x')", "import os\nos.remove('x')", "import os\nos.popen('x')", 'import os\nx = os', 'import os as o', 'from os import system',
  'from os.path import os', "import os\nos.path.os.system('x')", "import sys\nsys.modules['os']", 'import sys\nx = sys', 'from sys import modules',
  "eval('1')", "exec('1')", "__import__('os')", "compile('1','a','exec')", "getattr(print,'x')", 'x = ().__class__', 'x = __builtins__', 'y = globals()', "'{0.__class__}'.format(1)",
  "open('/etc/passwd')", "open('C:/x.txt')", "open('../x.txt')", 'open(nome)', "f = open\nf('x')", "open('a', opener=x)",
  "import bpy\nbpy.ops.wm.url_open(url='x')", "import bpy\nbpy.utils.execfile('x')", 'import bpy\nbpy.app.driver_namespace', "import bpy\nbpy.data.texts['a'].as_module()", "import bpy\nbpy.ops.script.python_file_run(filepath='a.py')", 'from bpy import utils',
  "import bpy\nbpy.ops.export_scene.gltf(filepath='C:/fora.glb')", "import bpy\nbpy.ops.export_scene.gltf(filepath='../fora.glb')", 'import bpy\nbpy.ops.export_scene.gltf(filepath=destino)', "import bpy\nbpy.ops.export_scene.gltf(**{'filepath':'x'})",
  "x = '../../segredo'\nopen(f'saida/{x}', 'w')", "import bpy\nbpy.ops.export_scene.gltf(filepath=f'ferramentas/glb/{nome}.glb')", "import bpy\nbpy.ops.export_scene.gltf(filepath=f'ferramentas/glb/{nome!s:d}.glb')", "import bpy\nbpy.ops.export_scene.gltf(filepath=f'ferramentas/glb/{nome:s}.glb')",
  "import bpy\nbpy.context.scene.render.filepath = '/tmp/a'", 'import bpy\nbpy.context.scene.render.filepath = destino', "import json\njson.codecs.open('x')", "import random\nrandom._os.system('x')", 'sintaxe errada(',
];
const PYTHON = process.env.FAVELA_PYTHON || ['python3', 'python'].find(p => spawnSync(p, ['--version']).status === 0);
const VERIFICADOR = path.join(__dirname, '../ferramentas/orquestracao/verificar_blender.py');
function verificar(codigo) {
  const pasta = fs.mkdtempSync(path.join(os.tmpdir(), 'favela-verif-'));
  fs.writeFileSync(path.join(pasta, 'alvo.py'), codigo);
  const r = spawnSync(PYTHON, ['-I', VERIFICADOR, path.join(pasta, 'alvo.py')], { encoding: 'utf8' });
  fs.rmSync(pasta, { recursive: true, force: true });
  return JSON.parse(r.stdout);
}
test('verificador aceita scripts normais de Blender', { skip: !PYTHON }, () => {
  for (const s of BONS) assert.deepEqual(verificar(s).problemas, [], s);
});
for (const s of MAUS) {
  test(`verificador rejeita: ${s.replace(/\n/g, ' ').slice(0, 60)}`, { skip: !PYTHON }, () => assert.equal(verificar(s + '\n').ok, false));
}
test('verificador segue módulos vizinhos e nunca executa o código', { skip: !PYTHON }, () => {
  const pasta = fs.mkdtempSync(path.join(os.tmpdir(), 'favela-verif-'));
  const marca = path.join(pasta, 'correu.txt');
  fs.writeFileSync(path.join(pasta, 'vizinho.py'), `import subprocess\nopen(${JSON.stringify(marca)}, 'w')\n`);
  fs.writeFileSync(path.join(pasta, 'alvo.py'), 'import vizinho\n');
  const r = JSON.parse(spawnSync(PYTHON, ['-I', VERIFICADOR, path.join(pasta, 'alvo.py')], { encoding: 'utf8' }).stdout);
  assert.equal(r.ok, false);
  assert.ok(!fs.existsSync(marca));
  fs.rmSync(pasta, { recursive: true, force: true });
});

test('verificador diz a linha e a mensagem do erro de sintaxe', { skip: !PYTHON }, () => {
  const r = verificar('import bpy\nx = 1\ndef f(:\n    pass\n');
  assert.equal(r.ok, false);
  assert.equal(r.problemas[0].linha, 3);
  assert.match(r.problemas[0].regra, /erro de sintaxe: .*def f\(:/);
});

test('lista pública do kit é a mesma no kit e no verificador', () => {
  const lista = texto => new Set([...texto.match(/(?:PUBLICO|KIT_PUBLICO) = [\[{]([\s\S]*?)[\]}]/)[1].matchAll(/'(\w+)'/g)].map(m => m[1]));
  const kit = lista(fs.readFileSync(path.join(__dirname, '../ferramentas/blender/kit_oficina.py'), 'utf8'));
  const verif = lista(fs.readFileSync(path.join(__dirname, '../ferramentas/orquestracao/verificar_blender.py'), 'utf8'));
  assert.deepEqual([...kit].sort(), [...verif].sort());
});
test('allowed_files não pode abranger o kit de confiança', () => {
  const base = { project: 'favela-city', id: 'favela-kit-001', type: 'workshop', objective: 'x', context: 'y', max_seconds: 600 };
  for (const g of ['ferramentas/blender/kit_oficina.py', 'ferramentas/blender/pecas_casa.py', 'ferramentas/blender/*', 'ferramentas/blender/texturas/*']) assert.throws(() => validarOficina({ ...base, allowed_files: [g] }), g);
  validarOficina({ ...base, allowed_files: ['ferramentas/blender/oficina_casa.py', 'ferramentas/glb/oficina/*'] });
});

test('verificador lista de uma vez os nomes do kit usados sem import', { skip: !PYTHON }, () => {
  const r = verificar('from kit_oficina import Casa, salvar\nc = Casa()\nmureta(c, 0, 1, 0, 1, 3)\ncaixa_dagua(c, 0, 0, 3)\nsalvar(c.objeto("casa_x"), "casa_x")\n');
  assert.equal(r.ok, false);
  assert.match(r.problemas.map(p => p.regra).join(' '), /caixa_dagua, mureta/);
});
