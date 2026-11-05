# Corre ANTES do script do executor, no mesmo Python do Blender: torna o kit (ferramentas/blender) importável.
# O executor não pode mexer em sys.path; quem decide de onde vem o kit é o adaptador.
import os
import sys

PASTA = os.path.join(os.getcwd(), 'ferramentas', 'blender')
if PASTA not in sys.path:
    sys.path.insert(0, PASTA)
