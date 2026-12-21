from whosing_curadoria.validar import validar

GEO = {"regiaoDaUf": {"DF": "Centro-Oeste", "SP": "Sudeste"}, "paises": {"GB": {"nome": "Reino Unido", "continente": "Europa"}}}
FAIXA = {"titulo": "T", "preview": "https://audio.exemplo/a.m4a", "capa": "https://img.exemplo/a.jpg"}


def artista(**muda):
    base = {"nome": "Legião Urbana", "estreia": 1985, "origem": "DF", "formacao": "banda", "fas": 1000, "parecidos": [], "faixas": []}
    return {**base, **muda}


def test_catalogo_valido_nao_tem_erros():
    entradas = [
        ("nacional", "legiao-urbana", artista(parecidos=["titas"], faixas=[FAIXA] * 8)),
        ("nacional", "titas", artista(nome="Titãs", estreia=1984, origem="SP", parecidos=["legiao-urbana"])),
        ("internacional", "queen", artista(nome="Queen", estreia=1973, origem="GB")),
    ]
    assert validar(entradas, GEO) == []


def test_campos_obrigatorios_e_valores_permitidos():
    erros = validar([("nacional", "x", {"nome": "X", "estreia": "1985", "origem": "ZZ", "formacao": "trio"})], GEO)
    assert "nacional/x: estreia deve ser um ano inteiro" in erros
    assert "nacional/x: origem 'ZZ' não é uma UF conhecida" in erros
    assert "nacional/x: formacao deve ser solo, dupla ou banda" in erros
    assert "nacional/x: fas deve ser um inteiro >= 0 (rode `preencher-fas`)" in erros


def test_pais_precisa_estar_na_tabela_de_geografia():
    erros = validar([("internacional", "legiao-urbana", artista(origem="XX"))], GEO)
    assert erros == ["internacional/legiao-urbana: origem 'XX' não é um país conhecido (geografia.json)"]


def test_parecidos_so_apontam_para_artistas_do_mesmo_modo():
    entradas = [
        ("nacional", "legiao-urbana", artista(parecidos=["queen", "legiao-urbana"])),
        ("internacional", "queen", artista(nome="Queen", origem="GB")),
    ]
    erros = validar(entradas, GEO)
    assert "nacional/legiao-urbana: parecido 'queen' não existe no Modo nacional" in erros
    assert "nacional/legiao-urbana: não pode ser parecido de si mesmo" in erros


def test_id_e_o_nome_do_arquivo_e_deve_bater_com_o_nome():
    erros = validar([("nacional", "legiao", artista())], GEO)
    assert erros == ["nacional/legiao: o arquivo deveria se chamar 'legiao-urbana.yaml'"]


def test_faixa_precisa_de_titulo_e_urls_https():
    erros = validar([("nacional", "legiao-urbana", artista(faixas=[{"titulo": "", "preview": "http://x", "capa": "https://y"}]))], GEO)
    assert "nacional/legiao-urbana: faixa 1 sem título" in erros
    assert "nacional/legiao-urbana: faixa 1 com preview que não é https" in erros


def test_artista_nao_revisado_e_recusado():
    erros = validar([("nacional", "legiao-urbana", artista(revisado=False))], GEO)
    assert erros == ["nacional/legiao-urbana: ainda não revisado (revisado: false)"]


def test_cor_precisa_ser_hex():
    erros = validar([("nacional", "legiao-urbana", artista(cor="vermelho"))], GEO)
    assert erros == ["nacional/legiao-urbana: cor deve ser hex #rrggbb"]
    assert validar([("nacional", "legiao-urbana", artista(cor="#a1b2c3", revisado=True))], GEO) == []
