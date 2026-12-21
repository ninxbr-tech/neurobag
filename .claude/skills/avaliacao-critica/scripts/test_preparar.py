"""Testes de preparar.py (validação, julgamentos pelos algoritmos) e da geração dos arquivos.

    python3 test_preparar.py            # tudo: PDF, imagens do site e PPT editável de cada ferramenta
    SEM_PDF=1 python3 test_preparar.py  # só a parte em Python

O PPTX só é testado se o pptxgenjs estiver instalado na pasta da skill (npm install) e é
conferido com python-pptx quando ele existe.
"""

import copy
import json
import os
import random
import re
import shutil
import subprocess
import sys
import tempfile
import unittest
import zipfile
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI))

import algoritmos as A  # noqa: E402
import imagens as I  # noqa: E402
import ferramentas as F  # noqa: E402
import preparar as P  # noqa: E402

SKILL = AQUI.parent


def _resp(r):
    return {"resposta": r, "evidencia": "Trecho curto do artigo.", "fonte": "Métodos"}


def _responder(perguntas, rnd):
    """Responde todas as perguntas com uma opção válida diferente de NA."""
    return {p["id"]: _resp(rnd.choice([o for o in p["opcoes"] if o != "NA"])) for p in perguntas}


def base(tipo, ferramenta):
    return {
        "slug": "teste", "preparado_em": "01/01/2026",
        "artigo": {"titulo": "Artigo de teste", "autores": "Autor A et al.", "revista": "Rev Teste", "ano": 2024,
                   "fonte_texto": "PDF de teste"},
        "desenho": {"tipo": tipo, "descricao": "Descrição."},
        "ficha": {"populacao": "Adultos.", "desfechos": "Desfecho X."},
        "avaliacao": {"ferramenta": ferramenta, "dominios": {}},
        "estatistica": {
            "binarios": [{"nome": "Desfecho X", "eventos_int": 20, "n_int": 200, "eventos_ctrl": 35, "n_ctrl": 200,
                          "publicado": {"medida": "RR", "estimativa": 0.57, "ic_inf": 0.34, "ic_sup": 0.96, "p": 0.03}}],
            "revisao_metodos": [{"item": "Cálculo amostral", "status": "ok", "comentario": "Adequado."}],
            "leitura_clinica": "Leitura de teste.",
        },
        "discussao": ["Ponto 1."],
    }


try:
    from pptx import Presentation  # python-pptx, só para conferir o PPTX gerado
except ImportError:
    Presentation = None
TEM_PPTXGENJS = (AQUI.parent / "node_modules" / "pptxgenjs").is_dir()


def montar(tipo, semente=1, **extra):
    """Avaliação completa e válida para o desenho, com respostas aleatórias e julgamentos do algoritmo."""
    rnd = random.Random(semente)
    ferr, var = P.FERRAMENTA_DO_DESENHO[tipo]
    av = base(tipo, ferr)
    aval = av["avaliacao"]
    aval.update(extra)
    if ferr == "rob2":
        aval["variante"] = var
        efeito = aval.setdefault("efeito", "atribuicao")
        for d in F.dominios_de("rob2", var, efeito):
            aval["dominios"][d["id"]] = {"respostas": _responder(d["perguntas"], rnd), "justificativa": "Justificativa."}
        aval["geral"] = {"justificativa": "Geral."}
    elif ferr in ("robins-i-v2", "robins-e"):
        eh_i = ferr == "robins-i-v2"
        T = F.ROBINS_I if eh_i else F.ROBINS_E
        aval["triagem"] = {p["id"]: _resp("N") for p in T["triagem"]}
        aval["confundidores"] = ["idade", "gravidade"]
        d1 = aval.setdefault("d1", "A" if eh_i else "a")
        d2 = aval.setdefault("d2", "a")
        for d in F.dominios_de(ferr, d1=d1, d2=d2):
            ent = {"respostas": _responder(d["perguntas"], rnd), "justificativa": "Justificativa."}
            if not eh_i:
                ent["ameaca_conclusoes"] = "Não"
            aval["dominios"][d["id"]] = ent
        aval["geral"] = {"justificativa": "Geral."}
    elif ferr in ("quadas-3", "robis"):
        T = F.QUADAS3 if ferr == "quadas-3" else F.ROBIS
        for d in T["dominios"]:
            resp = _responder(d["perguntas"], rnd)
            ent = {"respostas": resp, "justificativa": "Justificativa."}
            incerto = "II" if ferr == "quadas-3" else "U"
            if A.sugestao_por_sinal(A.R(d["id"], resp), [p["id"] for p in d["perguntas"]], incerto) is None:
                ent["julgamento"] = "H"
            if ferr == "quadas-3" and d["id"] in T["aplicabilidade"]:
                ent.update(aplicabilidade="L", aplicabilidade_justificativa="Aplicável.")
            aval["dominios"][d["id"]] = ent
        if ferr == "robis":
            aval["fase3"] = {k: _resp("Y") for k in ("A", "B", "C")}
            aval["geral"] = {"julgamento": "H", "justificativa": "Geral."}
        else:
            aval["geral"] = {"justificativa": "Geral."}
    return av


class Valida(unittest.TestCase):
    def test_todos_os_desenhos_passam(self):
        for tipo in P.DESENHOS:
            for semente in range(1, 6):
                with self.subTest(tipo=tipo, semente=semente):
                    saida, erros = P.preparar(montar(tipo, semente))
                    self.assertEqual(erros, [], erros)
                    for d in saida["avaliacao"]["dominios_lista"]:
                        if d["sugerido"] is not None and not d["sobrescrito"]:
                            self.assertEqual(d["final"], d["sugerido"])

    def test_variantes_robins(self):
        for tipo, extra in (("nrsi", {"d1": "B"}), ("coorte_exposicao", {"d1": "b", "d2": "b"}),
                            ("coorte_exposicao", {"d1": "a", "d2": "c"})):
            with self.subTest(tipo=tipo, extra=extra):
                _, erros = P.preparar(montar(tipo, 3, **extra))
                self.assertEqual(erros, [], erros)

    def test_rob2_adesao(self):
        for tipo in ("ecr", "ecr_cluster", "ecr_crossover"):
            with self.subTest(tipo=tipo):
                _, erros = P.preparar(montar(tipo, 2, efeito="adesao"))
                self.assertEqual(erros, [], erros)

    def test_ferramenta_errada(self):
        av = montar("ecr")
        av["avaliacao"]["ferramenta"] = "robins-i-v2"
        _, erros = P.preparar(av)
        self.assertTrue(any("pede a ferramenta 'rob2'" in e for e in erros))

    def test_evidencia_obrigatoria(self):
        av = montar("ecr")
        av["avaliacao"]["dominios"]["D1"]["respostas"]["1.1"]["evidencia"] = ""
        _, erros = P.preparar(av)
        self.assertTrue(any("1.1 precisa de evidência" in e for e in erros))

    def test_resposta_invalida(self):
        av = montar("ecr")
        av["avaliacao"]["dominios"]["D1"]["respostas"]["1.1"]["resposta"] = "SY"
        _, erros = P.preparar(av)
        self.assertTrue(any("inválida para 1.1" in e for e in erros))

    def test_falta_resposta_do_caminho(self):
        av = montar("ecr")
        av["avaliacao"]["dominios"]["D1"]["respostas"].pop("1.2")
        _, erros = P.preparar(av)
        self.assertTrue(erros)

    def test_justificativa_obrigatoria(self):
        av = montar("ecr")
        av["avaliacao"]["dominios"]["D2"]["justificativa"] = " "
        _, erros = P.preparar(av)
        self.assertTrue(any("D2: falta a justificativa" in e for e in erros))

    def test_sobrescrever_marca(self):
        av = montar("ecr")
        saida, _ = P.preparar(av)
        d1 = saida["avaliacao"]["dominios_lista"][0]
        outro = next(n for n in ("L", "SC", "H") if n != d1["sugerido"])
        av["avaliacao"]["dominios"]["D1"]["julgamento"] = outro
        saida, erros = P.preparar(av)
        self.assertEqual(erros, [])
        d1 = saida["avaliacao"]["dominios_lista"][0]
        self.assertTrue(d1["sobrescrito"])
        self.assertEqual(d1["final"], outro)

    def test_rob2_geral_so_sobe_de_sc_para_h(self):
        av = montar("ecr")
        saida, _ = P.preparar(av)
        sug = saida["avaliacao"]["geral"]["sugerido"]
        for alvo in ("L", "SC", "H"):
            if alvo == sug:
                continue
            a2 = copy.deepcopy(av)
            a2["avaliacao"]["geral"]["julgamento"] = alvo
            _, erros = P.preparar(a2)
            permitido = sug == "SC" and alvo == "H"
            self.assertEqual(not any("só pode subir" in e for e in erros), permitido, (sug, alvo, erros))

    def test_robins_geral_nao_melhora(self):
        av = montar("nrsi", 4)
        saida, _ = P.preparar(av)
        sug = saida["avaliacao"]["geral"]["sugerido"]
        melhores = [n for n in F.ROBINS_I["niveis"] if A.GRAVIDADE[n] < A.GRAVIDADE[sug]]
        if melhores:
            av["avaliacao"]["geral"]["julgamento"] = melhores[0]
            _, erros = P.preparar(av)
            self.assertTrue(any("não pode ser melhor" in e for e in erros))

    def test_triagem_corta(self):
        av = montar("nrsi")
        av["avaliacao"]["triagem"]["B1"] = _resp("N")
        av["avaliacao"]["triagem"]["B2"] = _resp("Y")
        av["avaliacao"]["dominios"] = {}
        saida, erros = P.preparar(av)
        self.assertEqual(erros, [], erros)
        self.assertEqual(saida["avaliacao"]["geral"]["final"], "C")
        self.assertTrue(saida["avaliacao"]["geral"]["triagem_corta"])

    def test_robins_e_exige_ameaca(self):
        av = montar("coorte_exposicao")
        av["avaliacao"]["dominios"]["D3"].pop("ameaca_conclusoes")
        _, erros = P.preparar(av)
        self.assertTrue(any("ameaça as conclusões" in e for e in erros))

    def test_quadas_geral_fixo(self):
        av = montar("acuracia")
        saida, _ = P.preparar(av)
        sug = saida["avaliacao"]["geral"]["sugerido"]
        av["avaliacao"]["geral"]["julgamento"] = "L" if sug != "L" else "H"
        _, erros = P.preparar(av)
        self.assertTrue(any("regra fixa" in e for e in erros))

    def test_estatistica_obrigatoria(self):
        av = montar("ecr")
        av["estatistica"].pop("leitura_clinica")
        av.pop("discussao")
        _, erros = P.preparar(av)
        self.assertTrue(any("leitura_clinica" in e for e in erros))
        self.assertTrue(any("discussao" in e for e in erros))

    def test_esqueleto_vazio_so_gera_erros(self):
        import perguntas as Q
        for tipo in P.DESENHOS:
            with self.subTest(tipo=tipo):
                _, erros = P.preparar(Q.esqueleto(tipo, "atribuicao", None, None))
                self.assertTrue(erros)

    def test_esqueleto_preenchido_passa(self):
        """O esqueleto, preenchido com as respostas de montar(), é aceito sem erro."""
        import perguntas as Q
        for tipo in ("ecr", "nrsi", "coorte_exposicao", "acuracia", "revisao_sistematica"):
            with self.subTest(tipo=tipo):
                sk = Q.esqueleto(tipo, "atribuicao", None, None)
                sk["slug"] = "teste-2026"
                pronto = montar(tipo, 7)
                for chave in ("artigo", "ficha", "estatistica", "discussao"):
                    sk[chave] = pronto[chave]
                for did, ent in pronto["avaliacao"]["dominios"].items():
                    sk["avaliacao"]["dominios"][did].update(ent)
                for chave in ("triagem", "fase3", "confundidores", "geral"):
                    if chave in pronto["avaliacao"]:
                        sk["avaliacao"][chave] = pronto["avaliacao"][chave]
                _, erros = P.preparar(sk)
                self.assertEqual(erros, [], erros)

    def test_avaliacoes_publicadas(self):
        """Toda avaliação em avaliacoes/ continua válida."""
        for arq in sorted((SKILL / "avaliacoes").glob("*.json")):
            with self.subTest(arquivo=arq.name):
                _, erros = P.preparar(json.loads(arq.read_text(encoding="utf-8")))
                self.assertEqual(erros, [], erros)


class Slug(unittest.TestCase):
    def test_slug_invalido(self):
        for ruim in ["POINT 2018", "point_2018", "../x", "-x"]:
            av = montar("ecr", 3)
            av["slug"] = ruim
            _, erros = P.preparar(av)
            self.assertTrue(any("slug" in e for e in erros), ruim)


@unittest.skipIf(os.environ.get("SEM_PDF") or not shutil.which("node"), "geração de PDF desligada")
class GeraPdf(unittest.TestCase):
    def test_pdf_imagens_e_pptx_de_cada_ferramenta(self):
        casos = {"ecr": {}, "ecr_cluster": {}, "ecr_crossover": {}, "nrsi": {}, "coorte_exposicao": {},
                 "acuracia": {}, "revisao_sistematica": {}, "outro": {}}
        with tempfile.TemporaryDirectory() as tmp:
            for tipo, extra in casos.items():
                with self.subTest(tipo=tipo):
                    av = montar(tipo, 5, **extra)
                    if tipo == "acuracia":
                        av["estatistica"] = {**av["estatistica"], "binarios": [],
                                             "acuracia": [{"nome": "Teste índice", "vp": 90, "fp": 20, "fn": 10, "vn": 180}]}
                    if tipo == "revisao_sistematica":
                        av["estatistica"]["metanalise"] = [{"nome": "Desfecho X", "medida": "RR", "estudos": [
                            {"nome": "Estudo 1", "eventos_int": 10, "n_int": 100, "eventos_ctrl": 20, "n_ctrl": 100},
                            {"nome": "Estudo 2", "eventos_int": 15, "n_int": 150, "eventos_ctrl": 18, "n_ctrl": 150},
                            {"nome": "Estudo 3", "eventos_int": 8, "n_int": 90, "eventos_ctrl": 16, "n_ctrl": 95}]}]
                    saida, erros = P.preparar(av)
                    self.assertEqual(erros, [], erros)
                    entrada = Path(tmp) / f"{tipo}.pronta.json"
                    entrada.write_text(json.dumps(saida, ensure_ascii=False), encoding="utf-8")
                    pdf = Path(tmp) / f"{tipo}.pdf"
                    r = subprocess.run(["node", str(AQUI / "gerar_pdf.js"), str(entrada), str(pdf)],
                                       capture_output=True, text=True, timeout=180)
                    self.assertEqual(r.returncode, 0, r.stderr)
                    self.assertTrue(pdf.read_bytes().startswith(b"%PDF"))
                    paginas = int(re.search(r"\((\d+) slides\)", r.stdout).group(1))

                    # imagens do site: uma por página
                    if shutil.which("pdftoppm"):
                        pasta = Path(tmp) / f"{tipo}-slides"
                        I.gerar(pdf, pasta)
                        self.assertEqual(len(list(pasta.glob("*.webp"))), paginas)

                    # PPT editável: mesmos slides, texto e tabelas de verdade
                    if not TEM_PPTXGENJS:
                        continue
                    pptx = Path(tmp) / f"{tipo}.pptx"
                    r = subprocess.run(["node", str(AQUI / "gerar_pptx.js"), str(entrada), str(pptx)],
                                       capture_output=True, text=True, timeout=180)
                    self.assertEqual(r.returncode, 0, r.stderr)
                    if Presentation is None:
                        continue
                    deck = Presentation(str(pptx))
                    self.assertEqual(len(deck.slides), paginas)
                    texto = "\n".join(sh.text_frame.text for sl in deck.slides for sh in sl.shapes if sh.has_text_frame)
                    self.assertIn(" ".join(saida["artigo"]["titulo"].split()), " ".join(texto.split()))
                    tabelas = sum(1 for sl in deck.slides for sh in sl.shapes if sh.has_table)
                    self.assertGreater(tabelas, 0)
                    self.assertFalse(any(n.endswith("/") for n in zipfile.ZipFile(pptx).namelist()))


if __name__ == "__main__":
    unittest.main(verbosity=1)
