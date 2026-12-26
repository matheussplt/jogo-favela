#!/usr/bin/env python3
"""Chamar a API oficial do DeepSeek a partir de qualquer conversa do jogo (Morro Acima).

Funciona em dois sitios:
  - Nuvem (threads do projeto): a chave fica guardada como "Network secret"
    do ambiente de nuvem para o host api.deepseek.com. O proxy junta a chave
    sozinho; este script nunca a ve.
  - Dell NEXUS: le a variavel de utilizador DEEPSEEK_API_KEY.

Uso:
  python3 ferramentas/deepseek/deepseek.py --teste
  python3 ferramentas/deepseek/deepseek.py "Resume isto em 3 linhas: ..."
  python3 ferramentas/deepseek/deepseek.py -f entrada.txt -p "Extrai uma tabela CSV" -o saida.csv
  python3 ferramentas/deepseek/deepseek.py --modelo deepseek-v4-pro -f codigo.py -p "Revê este codigo"

Regras: trabalho BRACAL vai para o DeepSeek; o Claude revê sempre o resultado.
So codigo e textos do jogo; nunca dados do DAP.
Nunca colar a chave no chat, no repo ou no OneDrive.
"""
import argparse
import json
import os
import sys
import urllib.error
import urllib.request

URL = "https://api.deepseek.com/chat/completions"
MODELO_PADRAO = "deepseek-flash"


def chave():
    k = os.environ.get("DEEPSEEK_API_KEY", "").strip()
    if k:
        return k
    if sys.platform == "win32":  # variavel de utilizador ainda nao carregada no processo
        try:
            import winreg
            with winreg.OpenKey(winreg.HKEY_CURRENT_USER, "Environment") as h:
                return str(winreg.QueryValueEx(h, "DEEPSEEK_API_KEY")[0]).strip()
        except OSError:
            pass
    return ""  # nuvem: o proxy injeta a chave


def chamar(mensagens, modelo, max_tokens, temperatura, sem_pensar=False):
    pedido = {"model": modelo, "messages": mensagens, "max_tokens": max_tokens, "temperature": temperatura}
    if sem_pensar:  # em pedidos longos de codigo o modelo gastava os tokens todos a pensar e devolvia vazio
        pedido["thinking"] = {"type": "disabled"}
    corpo = json.dumps(pedido).encode()
    cab = {"Content-Type": "application/json"}
    k = chave()
    if k:
        cab["Authorization"] = "Bearer " + k
    req = urllib.request.Request(URL, data=corpo, headers=cab, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=300) as r:
            dados = json.load(r)
    except urllib.error.HTTPError as e:
        msg = e.read().decode(errors="replace")[:300]
        # Um bloqueio da rede chega como URLError (tunel 403); um HTTPError ja veio do DeepSeek.
        if e.code == 401:
            sys.exit("ERRO 401: o DeepSeek recusou a chave (Network secret ou DEEPSEEK_API_KEY "
                     f"errada; no Network secret o Valor e so a chave sk-..., sem 'Bearer'). {msg}")
        sys.exit(f"ERRO {e.code}: {msg}")
    except urllib.error.URLError as e:
        sys.exit(f"ERRO de rede: {e.reason} (api.deepseek.com bloqueado neste ambiente?)")
    uso = dados.get("usage", {})
    print(f"[deepseek] modelo={dados.get('model')} tokens_in={uso.get('prompt_tokens')} "
          f"tokens_out={uso.get('completion_tokens')}", file=sys.stderr)
    resp = dados["choices"][0]["message"].get("content") or ""
    if not resp.strip():
        print("[deepseek] AVISO: resposta vazia (subir --max-tokens?)", file=sys.stderr)
    return resp


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("pedido", nargs="?", help="texto do pedido")
    ap.add_argument("-p", "--prompt", help="instrucao (junta-se ao ficheiro de -f)")
    ap.add_argument("-f", "--ficheiro", help="ficheiro de texto a enviar")
    ap.add_argument("-s", "--sistema", help="mensagem de sistema")
    ap.add_argument("-o", "--saida", help="gravar a resposta neste ficheiro")
    ap.add_argument("-m", "--modelo", default=MODELO_PADRAO, help="deepseek-flash (barato) ou deepseek-v4-pro (forte)")
    ap.add_argument("--max-tokens", type=int, default=8000)
    ap.add_argument("--temperatura", type=float, default=0.2)
    ap.add_argument("--sem-pensar", action="store_true", help="responde logo (bom para codigo longo com medidas ja dadas)")
    ap.add_argument("--teste", action="store_true", help="chamada minima para confirmar que esta ligado")
    a = ap.parse_args()

    if a.teste:
        texto = "Responde apenas: OK DeepSeek"
        a.max_tokens = 300  # o modelo pode gastar tokens a pensar antes de responder
    else:
        partes = [x for x in (a.prompt, a.pedido) if x]
        if a.ficheiro:
            with open(a.ficheiro, encoding="utf-8", errors="replace") as fh:
                partes.append(fh.read())
        if not partes and not sys.stdin.isatty():
            partes.append(sys.stdin.read())
        if not partes:
            ap.error("falta o pedido (texto, -f ficheiro ou stdin)")
        texto = "\n\n".join(partes)

    msgs = ([{"role": "system", "content": a.sistema}] if a.sistema else []) + [{"role": "user", "content": texto}]
    resp = chamar(msgs, a.modelo, a.max_tokens, a.temperatura, a.sem_pensar)
    if a.saida:
        with open(a.saida, "w", encoding="utf-8") as fh:
            fh.write(resp)
        print(f"[deepseek] resposta gravada em {a.saida}", file=sys.stderr)
    else:
        print(resp)


if __name__ == "__main__":
    main()
