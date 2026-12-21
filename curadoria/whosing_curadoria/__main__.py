"""Linha de comando da curadoria: python -m whosing_curadoria {validar,publicar,sortear,limpar,verificar-previews,buscar,candidatos,atualizar-parecidos,preencher-generos,preencher-fas,lista-inicial}."""

from __future__ import annotations

import argparse
import json
import os
import random
import sys
from dataclasses import asdict
from datetime import date, datetime
from zoneinfo import ZoneInfo

from . import d1
from .catalogo import MODOS, ler_yaml, montar, slug
from .consistencia import removidos_em_uso, sorteaveis_publicados
from .sorteio import Desafio, faixas_do_desafio, sortear
from .validar import validar

CATALOGO = d1.RAIZ / "catalogo"
GEOGRAFIA = d1.RAIZ / "app" / "shared" / "geografia.json"
GENEROS = d1.RAIZ / "app" / "shared" / "generos.json"


def carregar_validado():
    entradas = ler_yaml(CATALOGO)
    erros = validar(entradas, json.loads(GEOGRAFIA.read_text(encoding="utf-8")), json.loads(GENEROS.read_text(encoding="utf-8")))
    if erros:
        print("\n".join(erros), file=sys.stderr)
        sys.exit(f"{len(erros)} erro(s) no catálogo.")
    return [montar(m, i, dados) for m, i, dados in entradas]  # type: ignore[arg-type]


def cmd_validar(_: argparse.Namespace) -> None:
    artistas = carregar_validado()
    for modo in MODOS:
        do_modo = [a for a in artistas if a.modo == modo]
        provisorios = sum(a.provisorio for a in do_modo)
        print(f"{modo}: {len(do_modo)} palpitáveis, {sum(a.sorteavel for a in do_modo)} sorteáveis"
              + (f" ({provisorios} provisórios)" if provisorios else ""))
    print("Catálogo válido.")


def _hoje() -> date:
    return datetime.now(ZoneInfo("America/Sao_Paulo")).date()


# O D1 grátis aceita 100 mil linhas gravadas por dia; acima disso as gravações param até 00:00 UTC
# e o jogo deixa de salvar partidas. Um publicar normal grava ~3 mil (apaga e reinsere os artistas).
LIMITE_DE_LINHAS = 20_000


def cmd_publicar(args: argparse.Namespace) -> None:
    artistas = carregar_validado()
    d1.aplicar_migracoes()
    t = d1.texto
    em_uso = {(r["modo"], r["artista_id"]) for r in d1.consultar(
        f"SELECT DISTINCT modo, artista_id FROM desafios WHERE data >= {t(_hoje().isoformat())}")}
    sumiriam = removidos_em_uso({(a.modo, a.id) for a in artistas}, em_uso)
    if sumiriam and not args.forcar:
        lista = ", ".join(f"{m}/{i}" for m, i in sumiriam)
        sys.exit(f"Esses artistas têm Desafio sorteado de hoje em diante e sairiam do D1: {lista}.\n"
                 "Volte o YAML (ou o nome) ou use --forcar sabendo que esses Desafios somem do jogo.")
    existentes = d1.consultar("SELECT COUNT(*) AS n FROM artistas")[0]["n"]
    gravaria = existentes + len(artistas)  # apagar todos + inserir todos
    if gravaria > LIMITE_DE_LINHAS and not args.sem_limite:
        sys.exit(f"O publicar gravaria ~{gravaria} linhas no D1, acima da trava de {LIMITE_DE_LINHAS} "
                 "(o limite diário do plano grátis é 100 mil e, estourado, o jogo para de salvar partidas).\n"
                 "Se for de propósito, rode com --sem-limite.")
    linhas = ["DELETE FROM artistas;"]
    for a in artistas:
        linhas.append(f"INSERT INTO artistas (modo, id, nome, estreia, origem, formacao, genero, fas) VALUES "
                      f"({t(a.modo)}, {t(a.id)}, {t(a.nome)}, {a.estreia}, {t(a.origem)}, {t(a.formacao)}, {t(a.genero)}, {a.fas});")
    d1.executar_sql("\n".join(linhas))
    escrever_listas(artistas)
    print(f"Publicados {len(artistas)} artistas no D1 {'remoto' if os.environ.get('WHOSING_D1') == 'remoto' else 'local'}.")


def escrever_listas(artistas) -> None:
    """Lista do autocomplete (só nome + ID), servida como arquivo estático pelo site."""
    pasta = d1.APP / "public" / "artistas"
    pasta.mkdir(parents=True, exist_ok=True)
    for modo in MODOS:
        lista = sorted(({"id": a.id, "nome": a.nome} for a in artistas if a.modo == modo), key=lambda a: a["nome"])
        (pasta / f"{modo}.json").write_text(json.dumps(lista, ensure_ascii=False) + "\n", encoding="utf-8")


def cmd_sortear(args: argparse.Namespace) -> None:
    artistas = {(a.modo, a.id): a for a in carregar_validado()}
    inicio = date.fromisoformat(args.inicio) if args.inicio else _hoje()
    rng = random.Random(args.semente)
    t = d1.texto
    linhas = []
    for modo in MODOS:
        historico = [Desafio(r["data"], r["numero"], r["artista_id"], r["ciclo"])
                     for r in d1.consultar(f"SELECT data, numero, artista_id, ciclo FROM desafios WHERE modo = {t(modo)} ORDER BY data, numero")]
        publicados = {r["id"] for r in d1.consultar(f"SELECT id FROM artistas WHERE modo = {t(modo)}")}
        sorteaveis, faltando = sorteaveis_publicados([a.id for (m, _), a in artistas.items() if m == modo and a.sorteavel], publicados)
        if faltando:
            print(f"{modo}: {len(faltando)} sorteável(is) ainda não publicado(s) ficam de fora (rode `publicar`): {', '.join(faltando)}")
        novos = sortear(sorteaveis, historico, inicio, args.dias, rng)
        for d in novos:
            faixas = json.dumps([asdict(f) for f in faixas_do_desafio(artistas[(modo, d.artista_id)].faixas)], ensure_ascii=False)
            cor = artistas[(modo, d.artista_id)].cor
            linhas.append(f"INSERT INTO desafios (data, modo, numero, artista_id, ciclo, faixas, cor) VALUES "
                          f"({t(d.data)}, {t(modo)}, {d.numero}, {t(d.artista_id)}, {d.ciclo}, {t(faixas)}, {t(cor)});")
        print(f"{modo}: {len(novos) // 3} dia(s) sorteado(s).")
    if linhas:
        d1.executar_sql("\n".join(linhas))


def cmd_buscar(args: argparse.Namespace) -> None:
    from .coletar import coletar, escrever
    geografia = json.loads(GEOGRAFIA.read_text(encoding="utf-8"))
    pasta = CATALOGO / args.modo
    nomes = list(args.nomes)
    if args.arquivo:  # um artista por linha; "#" começa comentário
        linhas = open(args.arquivo, encoding="utf-8").read().splitlines()
        nomes += [l.split("#")[0].strip() for l in linhas if l.split("#")[0].strip()]
    for nome in nomes:
        arquivo = pasta / f"{slug(nome)}.yaml"
        if arquivo.exists() and not args.substituir:
            print(f"{arquivo.name}: já existe (use --substituir)")
            continue
        catalogo = {a.stem for a in pasta.glob("*.yaml")}
        try:
            dados = coletar(nome, args.modo, geografia, catalogo, com_faixas=not args.so_palpite)
        except Exception as e:  # um artista com problema não derruba o lote
            print(f"{arquivo.name}: FALHOU ({e}); rode de novo depois")
            continue
        escrever(arquivo, dados)
        print(f"{arquivo.name}: {len(dados['faixas'])} faixas, {len(dados['revisar'])} item(ns) a revisar")


def cmd_atualizar_parecidos(args: argparse.Namespace) -> None:
    from .coletar import atualizar_parecidos
    for modo in [args.modo] if args.modo else MODOS:
        print(f"{modo}: {atualizar_parecidos(CATALOGO / modo)} arquivo(s) atualizado(s)")


def cmd_preencher_generos(args: argparse.Namespace) -> None:
    from .coletar import preencher_generos
    for modo in [args.modo] if args.modo else MODOS:
        print(f"{modo}: {preencher_generos(CATALOGO / modo, modo)} arquivo(s) com gênero preenchido")


def cmd_preencher_fas(args: argparse.Namespace) -> None:
    from .coletar import preencher_fas
    for modo in [args.modo] if args.modo else MODOS:
        print(f"{modo}: {preencher_fas(CATALOGO / modo, args.todos)} arquivo(s) com fãs preenchidos")


def cmd_limpar(args: argparse.Namespace) -> None:
    from .limpeza import sql_limpeza
    d1.aplicar_migracoes()
    hoje = datetime.now(ZoneInfo("America/Sao_Paulo")).date()
    antes = d1.consultar("SELECT COUNT(*) AS n FROM partidas")[0]["n"]
    d1.executar_sql(sql_limpeza(hoje, args.dias))
    depois = d1.consultar("SELECT COUNT(*) AS n FROM partidas")[0]["n"]
    resumos = d1.consultar("SELECT COUNT(*) AS n FROM resumos")[0]["n"]
    print(f"Apagadas {antes - depois} partida(s) com mais de {args.dias} dias; {depois} ficaram. Resumos mantidos: {resumos}.")


def cmd_verificar_previews(args: argparse.Namespace) -> None:
    from datetime import timedelta
    from .fontes import link_funciona
    from .previews import relatorio, trocar_quebradas
    catalogo = {(m, i): d for m, i, d in ler_yaml(CATALOGO)}
    hoje = datetime.now(ZoneInfo("America/Sao_Paulo")).date()
    ate = (hoje + timedelta(days=args.dias - 1)).isoformat()
    t = d1.texto
    itens, linhas = [], []
    for r in d1.consultar(f"SELECT data, modo, numero, artista_id, faixas FROM desafios WHERE data BETWEEN {t(hoje.isoformat())} AND {t(ate)} ORDER BY data, modo, numero"):
        dados = catalogo.get((r["modo"], r["artista_id"])) or {}
        novas, trocas = trocar_quebradas(json.loads(r["faixas"]), dados.get("faixas") or [], link_funciona)
        for troca in trocas:
            itens.append({"data": r["data"], "modo": r["modo"], "numero": r["numero"], "artista": dados.get("nome", r["artista_id"]), **troca})
        if any(x["para"] for x in trocas):
            linhas.append(f"UPDATE desafios SET faixas = {t(json.dumps(novas, ensure_ascii=False))} "
                          f"WHERE data = {t(r['data'])} AND modo = {t(r['modo'])} AND numero = {r['numero']};")
    if linhas:
        d1.executar_sql("\n".join(linhas))
    texto = relatorio(itens)
    if args.relatorio:
        open(args.relatorio, "w", encoding="utf-8").write(texto)
    print(texto or f"Todos os previews de {hoje} a {ate} funcionam.")


def cmd_candidatos(args: argparse.Namespace) -> None:
    from .coletar import candidatos
    print("\n".join(candidatos(CATALOGO, args.modo, args.limite)))


def cmd_lista_inicial(args: argparse.Namespace) -> None:
    from .coletar import lista_inicial
    print("\n".join(lista_inicial(args.modo, args.limite)))


def main() -> None:
    p = argparse.ArgumentParser(prog="python -m whosing_curadoria")
    sub = p.add_subparsers(required=True)
    sub.add_parser("validar", help="confere o catálogo").set_defaults(func=cmd_validar)
    pb = sub.add_parser("publicar", help="publica o catálogo no D1 (local; remoto com WHOSING_D1=remoto)")
    pb.add_argument("--forcar", action="store_true", help="publica mesmo tirando do D1 artistas com Desafio futuro")
    pb.add_argument("--sem-limite", action="store_true", help=f"passa da trava de {LIMITE_DE_LINHAS} linhas gravadas")
    pb.set_defaults(func=cmd_publicar)
    s = sub.add_parser("sortear", help="sorteia os Desafios dos próximos dias no D1 (local; remoto com WHOSING_D1=remoto)")
    s.add_argument("--dias", type=int, default=30)
    s.add_argument("--inicio", help="AAAA-MM-DD (padrão: hoje em Brasília)")
    s.add_argument("--semente", type=int, help="só para testes reproduzíveis")
    s.set_defaults(func=cmd_sortear)
    b = sub.add_parser("buscar", help="gera rascunhos de YAML a partir de MusicBrainz, Deezer e iTunes")
    b.add_argument("modo", choices=MODOS)
    b.add_argument("nomes", nargs="*")
    b.add_argument("--arquivo", help="lista de nomes, um por linha (ex.: catalogo/candidatos/nacional.txt)")
    b.add_argument("--substituir", action="store_true", help="sobrescreve um YAML existente")
    b.add_argument("--so-palpite", action="store_true", help="sem faixas: o artista entra na busca do jogo mas nunca é sorteado")
    b.set_defaults(func=cmd_buscar)
    c = sub.add_parser("candidatos", help="nomes fora do catálogo, tirados dos relacionados (Deezer) do Modo")
    c.add_argument("modo", choices=MODOS)
    c.add_argument("--limite", type=int, default=500)
    c.set_defaults(func=cmd_candidatos)
    a = sub.add_parser("atualizar-parecidos", help="refaz os Parecidos com o catálogo atual")
    a.add_argument("modo", nargs="?", choices=MODOS)
    a.set_defaults(func=cmd_atualizar_parecidos)
    g = sub.add_parser("preencher-generos", help="preenche o gênero (Deezer) dos YAML que ainda não têm")
    g.add_argument("modo", nargs="?", choices=MODOS)
    g.set_defaults(func=cmd_preencher_generos)
    f = sub.add_parser("preencher-fas", help="preenche os fãs no Deezer (pista de Popularidade)")
    f.add_argument("modo", nargs="?", choices=MODOS)
    f.add_argument("--todos", action="store_true", help="atualiza também quem já tem")
    f.set_defaults(func=cmd_preencher_fas)
    lp = sub.add_parser("limpar", help="apaga partidas antigas do D1 (local; remoto com WHOSING_D1=remoto; os resumos ficam)")
    lp.add_argument("--dias", type=int, default=90)
    lp.set_defaults(func=cmd_limpar)
    vp = sub.add_parser("verificar-previews", help="testa os previews dos próximos dias e troca os quebrados")
    vp.add_argument("--dias", type=int, default=7)
    vp.add_argument("--relatorio", help="arquivo para o texto da issue (vazio se nada quebrou)")
    vp.set_defaults(func=cmd_verificar_previews)
    li = sub.add_parser("lista-inicial", help="nomes dos rankings do Deezer para começar o catálogo")
    li.add_argument("modo", choices=MODOS)
    li.add_argument("--limite", type=int, default=100)
    li.set_defaults(func=cmd_lista_inicial)
    args = p.parse_args()
    args.func(args)


if __name__ == "__main__":
    main()
