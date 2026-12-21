"""Orquestra o `buscar`: chama as fontes e aplica as regras de buscar.py. Verificado rodando, não por teste."""

from __future__ import annotations

import json
from pathlib import Path

import yaml

from . import buscar as regras
from . import fontes
from .catalogo import slug

TOP_MUNDIAL = 3155776842  # playlist "Top Mundial" do Deezer


def _escolher(candidatos: list[dict], nome: str, campo: str, fonte: str, avisos: list[str]) -> dict | None:
    if not candidatos:
        avisos.append(f"{fonte}: artista não encontrado")
        return None
    iguais = [c for c in candidatos if regras._normal(c.get(campo, "")) == regras._normal(nome)]
    if not iguais:
        avisos.append(f"{fonte}: sem nome idêntico, usado '{candidatos[0].get(campo)}'")
    return (iguais or candidatos)[0]


def coletar(nome: str, modo: str, geografia: dict, catalogo: set[str], com_faixas: bool = True) -> dict:
    """`com_faixas=False`: artista só palpitável (aparece na busca, nunca é sorteado); pula o iTunes."""
    avisos: list[str] = []
    id_ = slug(nome)

    # MusicBrainz: estreia, origem, formação
    estreia = origem = formacao = None
    # Nem todo artista tem país no MusicBrainz: sem resultado com o filtro, procura sem ele.
    candidatos = (modo == "nacional" and fontes.mb_procurar(nome, "BR")) or fontes.mb_procurar(nome, None)
    mb = _escolher(candidatos, nome, "name", "MusicBrainz", avisos)
    if mb:
        artista = fontes.mb_artista(mb["id"])
        integrantes = {r["artist"]["id"] for r in artista.get("relations", [])
                       if r.get("type") == "member of band" and r.get("direction") == "backward"}
        formacao, aviso = regras.formacao(artista.get("type"), len(integrantes), nome)
        avisos += [aviso] if aviso else []
        area = artista.get("begin-area") or artista.get("area")
        origem, aviso = regras.origem(fontes.mb_cadeia_de_areas(area["id"]) if area else [], modo, geografia)
        avisos += [aviso] if aviso else []
        if modo == "internacional" and (artista.get("country") == "BR"):
            avisos.append("origem: artista brasileiro no Modo Internacional")
        estreia = fontes.mb_primeiro_lancamento(mb["id"])
        if estreia is None:
            avisos.append("estreia: nenhum lançamento datado no MusicBrainz")

    # Deezer: top e relacionados; iTunes: previews
    genero = None
    faixas, relacionados, fontes_ids = [], [], {"musicbrainz": mb["id"] if mb else None}
    dz = _escolher(fontes.dz_procurar(nome), nome, "name", "Deezer", avisos)
    if dz:
        fontes_ids["deezer"] = dz["id"]
        for faixa in regras.filtrar_faixas([{"titulo": t["title"]} for t in fontes.dz_top(dz["id"])]) if com_faixas else []:
            casada = regras.casar_preview(faixa["titulo"], nome, fontes.itunes_buscar(nome, faixa["titulo"]))
            if casada:
                faixas.append(casada)
        relacionados = fontes.dz_relacionados(dz["id"])
        genero, aviso = regras.genero(fontes.dz_generos_albuns(dz["id"]), modo)
        avisos += [aviso] if aviso else []
    if com_faixas and len(faixas) < 8:
        avisos.append(f"faixas: só {len(faixas)} com preview, não será sorteável")

    cor = regras.cor_dominante(fontes.imagem(faixas[0]["capa"])) if faixas else None
    return regras.montar_yaml(nome=nome, estreia=estreia, origem=origem, formacao=formacao, genero=genero,
                              parecidos=regras.parecidos(relacionados, catalogo, id_), faixas=faixas,
                              cor=cor, avisos=avisos, fontes=fontes_ids)


def escrever(arquivo: Path, dados: dict) -> None:
    cabecalho = "# Gerado por `buscar`. Revise os itens de `revisar`, corrija o que for preciso e troque `revisado` para true.\n"
    arquivo.write_text(cabecalho + yaml.safe_dump(dados, allow_unicode=True, sort_keys=False, width=120), encoding="utf-8")


def atualizar_parecidos(pasta: Path) -> int:
    """Refaz os Parecidos de todo o Modo com o catálogo atual (mantém o resto do arquivo)."""
    arquivos = sorted(pasta.glob("*.yaml"))
    catalogo = {a.stem for a in arquivos}
    mudados = 0
    for arquivo in arquivos:
        texto = arquivo.read_text(encoding="utf-8")
        dados = yaml.safe_load(texto)
        deezer = (dados.get("fontes") or {}).get("deezer")
        if not deezer:
            continue
        novos = regras.parecidos(fontes.dz_relacionados(deezer), catalogo, arquivo.stem)
        if novos != (dados.get("parecidos") or []):
            dados["parecidos"] = novos
            cabecalho = "".join(l + "\n" for l in texto.splitlines() if l.startswith("#"))
            arquivo.write_text(cabecalho + yaml.safe_dump(dados, allow_unicode=True, sort_keys=False, width=120), encoding="utf-8")
            mudados += 1
    return mudados


def lista_inicial(modo: str, limite: int) -> list[str]:
    """Nacional: ranking de artistas do Deezer (localizado no Brasil). Internacional: artistas da playlist
    Top Mundial do Deezer, porque os rankings por gênero também vêm localizados no Brasil."""
    if modo == "nacional":
        return fontes.dz_ranking(0, limite)
    return fontes.dz_playlist_artistas(TOP_MUNDIAL)[:limite]  # brasileiros são barrados no `buscar`



def candidatos(raiz_catalogo: Path, modo: str, limite: int) -> list[str]:
    """Nomes ainda fora do catálogo, puxados dos relacionados do Deezer dos artistas do Modo."""
    existentes = {a.stem for m in ("nacional", "internacional") for a in (raiz_catalogo / m).glob("*.yaml")}
    relacionados = []
    for arquivo in sorted((raiz_catalogo / modo).glob("*.yaml")):
        deezer = (yaml.safe_load(arquivo.read_text(encoding="utf-8")).get("fontes") or {}).get("deezer")
        if deezer:
            relacionados.append(fontes.dz_relacionados_com_fas(deezer))
    return regras.ranquear_candidatos(relacionados, existentes, limite)


def preencher_fas(pasta: Path, todos: bool = False) -> int:
    """Preenche `fas` (número de fãs no Deezer, base da pista de Popularidade). Com `todos`, atualiza quem já tem."""
    feitos = 0
    for arquivo in sorted(pasta.glob("*.yaml")):
        texto = arquivo.read_text(encoding="utf-8")
        dados = yaml.safe_load(texto)
        deezer = (dados.get("fontes") or {}).get("deezer")
        if not deezer or ("fas" in dados and not todos):
            continue
        valor = fontes.dz_fas(deezer)
        novo = {}
        for chave, v in dados.items():  # fas logo após genero
            if chave == "fas":
                continue
            novo[chave] = v
            if chave == "genero":
                novo["fas"] = valor
        cabecalho = "".join(l + "\n" for l in texto.splitlines() if l.startswith("#"))
        arquivo.write_text(cabecalho + yaml.safe_dump(novo, allow_unicode=True, sort_keys=False, width=120), encoding="utf-8")
        feitos += 1
    return feitos


def preencher_generos(pasta: Path, modo: str) -> int:
    """Preenche `genero` onde falta. Se o gênero sair duvidoso, o artista volta para revisão."""
    feitos = 0
    for arquivo in sorted(pasta.glob("*.yaml")):
        texto = arquivo.read_text(encoding="utf-8")
        dados = yaml.safe_load(texto)
        deezer = (dados.get("fontes") or {}).get("deezer")
        if dados.get("genero") or not deezer:
            continue
        valor, aviso = regras.genero(fontes.dz_generos_albuns(deezer), modo)
        novo = {}
        for chave, v in dados.items():  # mantém a ordem do arquivo, com genero logo após formacao
            novo[chave] = v
            if chave == "formacao":
                novo["genero"] = valor
        if aviso or valor is None:
            novo["revisado"] = False
            novo["revisar"] = list(dados.get("revisar") or []) + [aviso or "gênero: preencher"]
        cabecalho = "".join(l + "\n" for l in texto.splitlines() if l.startswith("#"))
        arquivo.write_text(cabecalho + yaml.safe_dump(novo, allow_unicode=True, sort_keys=False, width=120), encoding="utf-8")
        feitos += 1
    return feitos
