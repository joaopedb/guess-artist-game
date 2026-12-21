from PIL import Image

from whosing_curadoria.buscar import (
    casar_preview, cor_dominante, filtrar_faixas, formacao, montar_yaml, origem, parecidos,
)

GEO = {"regiaoDaUf": {"PE": "Nordeste", "DF": "Centro-Oeste"},
       "paises": {"GB": {"nome": "Reino Unido", "continente": "Europa"}, "US": {"nome": "EUA", "continente": "América do Norte"}}}


# formacao
def test_pessoa_e_solo():
    assert formacao("Person", 0, "Alceu Valença") == ("solo", None)


def test_grupo_de_dois_integrantes_e_dupla():
    assert formacao("Group", 2, "Anavitória") == ("dupla", None)


def test_nome_com_e_comercial_ou_e_e_dupla():
    assert formacao("Group", 0, "Jorge & Mateus")[0] == "dupla"
    assert formacao("Group", 0, "Henrique e Juliano")[0] == "dupla"


def test_grupo_maior_e_banda():
    assert formacao("Group", 5, "Titãs") == ("banda", None)


def test_grupo_sem_integrantes_cadastrados_e_banda_duvidosa():
    forma, aviso = formacao("Group", 0, "Legião Urbana")
    assert forma == "banda" and aviso


def test_tipo_desconhecido_vira_solo_duvidoso():
    forma, aviso = formacao(None, 0, "Fulano")
    assert forma == "solo" and aviso


# origem: cadeia de áreas do MusicBrainz, da mais específica para a mais ampla
RECIFE = [{"name": "Recife"}, {"name": "Pernambuco", "iso-3166-2-codes": ["BR-PE"]}, {"name": "Brazil", "iso-3166-1-codes": ["BR"]}]
LONDRES = [{"name": "London"}, {"name": "England", "iso-3166-2-codes": ["GB-ENG"]}, {"name": "United Kingdom", "iso-3166-1-codes": ["GB"]}]


def test_nacional_usa_a_uf():
    assert origem(RECIFE, "nacional", GEO) == ("PE", None)


def test_internacional_usa_o_pais():
    assert origem(LONDRES, "internacional", GEO) == ("GB", None)


def test_nacional_sem_uf_fica_para_revisao():
    valor, aviso = origem([{"name": "Brazil", "iso-3166-1-codes": ["BR"]}], "nacional", GEO)
    assert valor is None and aviso


def test_pais_fora_da_geografia_fica_para_revisao():
    valor, aviso = origem([{"name": "Iceland", "iso-3166-1-codes": ["IS"]}], "internacional", GEO)
    assert valor is None and "IS" in aviso


# filtrar_faixas
def t(titulo):
    return {"titulo": titulo}


def test_remove_ao_vivo_remix_feat_e_acustico():
    faixas = [t("Tempo Perdido"), t("Tempo Perdido (Ao Vivo)"), t("Será - Remix"), t("Índios (feat. Fulano)"),
              t("Pais e Filhos ft. X"), t("Faroeste Caboclo (Acústico)"), t("Eduardo e Mônica - Live")]
    assert [f["titulo"] for f in filtrar_faixas(faixas)] == ["Tempo Perdido"]


def test_remove_repetidas_ignorando_acento_maiusculas_e_versao():
    faixas = [t("Índios"), t("indios"), t("Índios (Remasterizado)"), t("Será")]
    assert [f["titulo"] for f in filtrar_faixas(faixas)] == ["Índios", "Será"]


def test_no_maximo_vinte_na_ordem_original():
    faixas = [t(f"Faixa {i}") for i in range(30)]
    assert [f["titulo"] for f in filtrar_faixas(faixas)] == [f"Faixa {i}" for i in range(20)]


# casar_preview
def resultado(faixa, artista, preview="https://audio/p.m4a"):
    return {"trackName": faixa, "artistName": artista, "previewUrl": preview,
            "artworkUrl100": "https://img/x/100x100bb.jpg"}


def test_escolhe_mesmo_titulo_e_artista_e_aumenta_a_capa():
    resultados = [resultado("Tempo Perdido", "Outro"), resultado("Tempo Perdido (2003 Remaster)", "Legião Urbana", "https://audio/certo.m4a")]
    assert casar_preview("Tempo Perdido", "Legião Urbana", resultados) == {
        "titulo": "Tempo Perdido", "preview": "https://audio/certo.m4a", "capa": "https://img/x/600x600bb.jpg"}


def test_sem_correspondencia_devolve_none():
    assert casar_preview("Tempo Perdido", "Legião Urbana", [resultado("Será", "Legião Urbana")]) is None


def test_ignora_resultado_sem_preview():
    r = resultado("Será", "Legião Urbana")
    del r["previewUrl"]
    assert casar_preview("Será", "Legião Urbana", [r]) is None


# parecidos
def test_so_liga_a_quem_ja_esta_no_catalogo():
    relacionados = ["Titãs", "Paralamas do Sucesso", "Banda Desconhecida"]
    catalogo = {"titas", "os-paralamas-do-sucesso", "paralamas-do-sucesso", "legiao-urbana"}
    assert parecidos(relacionados, catalogo, "legiao-urbana") == ["titas", "paralamas-do-sucesso"]


def test_nao_liga_a_si_mesmo():
    assert parecidos(["Legião Urbana"], {"legiao-urbana"}, "legiao-urbana") == []


# cor_dominante
def test_cor_e_a_mais_vibrante_ignorando_preto_e_branco():
    img = Image.new("RGB", (100, 100), (0, 0, 0))
    img.paste((255, 255, 255), (0, 0, 100, 30))
    img.paste((200, 30, 40), (0, 70, 100, 100))
    r, g, b = (int(cor_dominante(img)[i:i + 2], 16) for i in (1, 3, 5))
    assert r > 150 and g < 80 and b < 80


def test_imagem_cinza_ainda_devolve_uma_cor():
    assert cor_dominante(Image.new("RGB", (10, 10), (90, 90, 90))).startswith("#")


# montar_yaml
def test_monta_rascunho_nao_revisado_com_avisos():
    dados = montar_yaml(nome="Legião Urbana", estreia=1985, origem="DF", formacao="banda",
                        parecidos=["titas"], faixas=[{"titulo": "T", "preview": "https://a", "capa": "https://c"}],
                        cor="#aabbcc", avisos=["formação: confirmar"], fontes={"deezer": 1})
    assert dados["revisado"] is False
    assert dados["revisar"] == ["formação: confirmar"]
    assert dados["cor"] == "#aabbcc" and dados["fontes"] == {"deezer": 1}
    assert list(dados)[0] == "nome"


# genero: gênero mais frequente nos álbuns do Deezer, convertido para a lista fechada do Modo
from whosing_curadoria.buscar import genero  # noqa: E402

ROCK, POP, SERTANEJO, RAP_FUNK_BR, AXE_FORRO, METAL, JAZZ = 152, 132, 80, 472, 76, 464, 129


def test_genero_mais_frequente_nos_albuns():
    assert genero([ROCK, ROCK, POP], "nacional") == ("Rock", None)


def test_mesmo_id_vira_generos_diferentes_por_modo():
    assert genero([METAL], "nacional") == ("Rock", None)
    assert genero([METAL], "internacional") == ("Metal", None)


def test_generos_ambiguos_do_deezer_pedem_revisao():
    valor, aviso = genero([RAP_FUNK_BR], "nacional")
    assert valor == "Funk" and "Rap" in aviso
    valor, aviso = genero([AXE_FORRO], "nacional")
    assert valor == "Forró/Piseiro" and "Axé" in aviso


def test_empate_pede_revisao():
    valor, aviso = genero([ROCK, SERTANEJO], "nacional")
    assert valor in ("Rock", "Sertanejo") and "empate" in aviso


def test_genero_fora_da_lista_ou_sem_albuns_fica_vazio_para_revisao():
    assert genero([JAZZ], "nacional")[0] is None
    assert genero([], "internacional")[0] is None
    assert genero([-1, 0], "internacional")[0] is None


def test_validar_exige_genero_da_lista_do_modo():
    from whosing_curadoria.validar import validar
    geo = {"regiaoDaUf": {"DF": "Centro-Oeste"}, "paises": {}}
    base = {"nome": "Legião Urbana", "estreia": 1985, "origem": "DF", "formacao": "banda", "fas": 1000}
    generos = {"nacional": ["Rock"], "internacional": ["Metal"]}
    assert validar([("nacional", "legiao-urbana", {**base, "genero": "Rock"})], geo, generos) == []
    assert validar([("nacional", "legiao-urbana", {**base, "genero": "Metal"})], geo, generos) == [
        "nacional/legiao-urbana: genero 'Metal' não está na lista do Modo (generos.json)"]


MPB, SOUL_FUNK = 78, 169


def test_pop_e_o_padrao_do_deezer_e_pesa_menos():
    # Caetano no Deezer: 43 álbuns "Pop", 39 "MPB" → MPB
    assert genero([POP] * 43 + [MPB] * 39, "nacional") == ("MPB", None)
    # Capital Inicial: 20 "Pop", 10 "Rock" → Rock
    assert genero([POP] * 20 + [ROCK] * 10, "nacional")[0] == "Rock"
    # Jota Quest: 74 "Pop", 3 "Rock" → Pop de verdade
    assert genero([POP] * 74 + [ROCK] * 3, "nacional") == ("Pop", None)


def test_disputa_apertada_pede_revisao():
    valor, aviso = genero([POP] * 40 + [SOUL_FUNK] * 14, "nacional")  # Anitta
    assert valor == "Pop" and aviso
