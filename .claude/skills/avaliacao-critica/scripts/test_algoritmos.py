"""Testes dos algoritmos: um caso por ramo das figuras oficiais (Anexo A do plano,
transcrito em references/*.md), mais uma varredura aleatória que confere que toda
combinação válida de respostas produz um nível válido ou pede uma resposta.

Rodar:  python3 test_algoritmos.py
"""

import random
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

import algoritmos as A  # noqa: E402
import ferramentas as F  # noqa: E402


def r(texto, dominio="D"):
    """'1.1=Y 1.2=PY' -> objeto R."""
    d = dict(par.split("=") for par in texto.split())
    return A.R(dominio, d)


def J(func, texto):
    return func(r(texto))


class RoB2Paralelo(unittest.TestCase):
    def test_d1(self):
        f = A.rob2_d1
        self.assertEqual(J(f, "1.2=Y 1.1=N"), "SC")
        self.assertEqual(J(f, "1.2=PY 1.1=PN"), "SC")
        self.assertEqual(J(f, "1.2=Y 1.1=Y 1.3=N"), "L")
        self.assertEqual(J(f, "1.2=Y 1.1=NI 1.3=NI"), "L")
        self.assertEqual(J(f, "1.2=Y 1.1=PY 1.3=PY"), "SC")
        self.assertEqual(J(f, "1.2=NI 1.1=Y 1.3=PN"), "SC")
        self.assertEqual(J(f, "1.2=NI 1.1=Y 1.3=NI"), "SC")
        self.assertEqual(J(f, "1.2=NI 1.1=Y 1.3=Y"), "H")
        self.assertEqual(J(f, "1.2=N 1.1=Y 1.3=N"), "H")
        self.assertEqual(J(f, "1.2=PN"), "H")

    def test_d2_atribuicao(self):
        f = A.rob2_d2_atribuicao
        self.assertEqual(J(f, "2.1=N 2.2=PN 2.6=Y"), "L")
        self.assertEqual(J(f, "2.1=N 2.2=PN 2.6=N 2.7=N"), "SC")
        self.assertEqual(J(f, "2.1=N 2.2=PN 2.6=NI 2.7=NI"), "H")
        self.assertEqual(J(f, "2.1=Y 2.2=N 2.3=N 2.6=Y"), "L")
        self.assertEqual(J(f, "2.1=Y 2.2=N 2.3=NI 2.6=Y"), "SC")
        self.assertEqual(J(f, "2.1=NI 2.2=N 2.3=Y 2.4=N 2.6=Y"), "SC")
        self.assertEqual(J(f, "2.1=Y 2.2=Y 2.3=Y 2.4=Y 2.5=Y 2.6=Y"), "SC")
        self.assertEqual(J(f, "2.1=Y 2.2=Y 2.3=Y 2.4=NI 2.5=PY 2.6=Y"), "SC")
        self.assertEqual(J(f, "2.1=Y 2.2=Y 2.3=PY 2.4=PY 2.5=N 2.6=Y"), "H")
        self.assertEqual(J(f, "2.1=Y 2.2=Y 2.3=PY 2.4=PY 2.5=NI 2.6=Y"), "H")
        # parte 1 baixa + parte 2 algumas preocupações
        self.assertEqual(J(f, "2.1=N 2.2=N 2.6=PN 2.7=PN"), "SC")
        # parte 1 SC + parte 2 L
        self.assertEqual(J(f, "2.1=Y 2.2=N 2.3=NI 2.6=PY"), "SC")
        # parte 1 H domina
        self.assertEqual(J(f, "2.1=Y 2.2=N 2.3=Y 2.4=Y 2.5=N 2.6=N 2.7=N"), "H")

    def test_d2_adesao(self):
        f = A.rob2_d2_adesao
        self.assertEqual(J(f, "2.1=N 2.2=N 2.3=NA 2.4=NA 2.5=PN"), "L")
        self.assertEqual(J(f, "2.1=N 2.2=N 2.3=NA 2.4=Y 2.5=N 2.6=Y"), "SC")
        self.assertEqual(J(f, "2.1=N 2.2=N 2.3=NA 2.4=N 2.5=NI 2.6=N"), "H")
        self.assertEqual(J(f, "2.1=Y 2.2=N 2.3=Y 2.4=N 2.5=N"), "L")
        self.assertEqual(J(f, "2.1=Y 2.2=N 2.3=NA 2.4=NA 2.5=NA"), "L")
        self.assertEqual(J(f, "2.1=Y 2.2=N 2.3=PY 2.4=PY 2.5=N 2.6=PY"), "SC")
        self.assertEqual(J(f, "2.1=Y 2.2=N 2.3=N 2.6=Y"), "SC")
        self.assertEqual(J(f, "2.1=PY 2.2=N 2.3=NI 2.6=NI"), "H")
        with self.assertRaises(A.FaltaResposta):
            J(f, "2.1=N 2.2=N 2.4=N")

    def test_d3(self):
        f = A.rob2_d3
        self.assertEqual(J(f, "3.1=Y"), "L")
        self.assertEqual(J(f, "3.1=N 3.2=PY"), "L")
        self.assertEqual(J(f, "3.1=NI 3.2=N 3.3=PN"), "L")
        self.assertEqual(J(f, "3.1=N 3.2=N 3.3=Y 3.4=N"), "SC")
        self.assertEqual(J(f, "3.1=N 3.2=N 3.3=NI 3.4=NI"), "H")
        self.assertEqual(J(f, "3.1=N 3.2=PN 3.3=PY 3.4=PY"), "H")
        with self.assertRaises(A.RespostaInvalida):
            J(f, "3.1=N 3.2=NI")

    def test_d4(self):
        f = A.rob2_d4
        self.assertEqual(J(f, "4.1=Y"), "H")
        self.assertEqual(J(f, "4.1=N 4.2=PY"), "H")
        # ramo A (4.2 N/PN)
        self.assertEqual(J(f, "4.1=N 4.2=N 4.3=N"), "L")
        self.assertEqual(J(f, "4.1=NI 4.2=PN 4.3=Y 4.4=N"), "L")
        self.assertEqual(J(f, "4.1=N 4.2=N 4.3=NI 4.4=Y 4.5=PN"), "SC")
        self.assertEqual(J(f, "4.1=N 4.2=N 4.3=Y 4.4=NI 4.5=NI"), "H")
        # ramo B (4.2 NI)
        self.assertEqual(J(f, "4.1=N 4.2=NI 4.3=N"), "SC")
        self.assertEqual(J(f, "4.1=N 4.2=NI 4.3=Y 4.4=PN"), "SC")
        self.assertEqual(J(f, "4.1=N 4.2=NI 4.3=Y 4.4=Y 4.5=N"), "SC")
        self.assertEqual(J(f, "4.1=N 4.2=NI 4.3=Y 4.4=Y 4.5=Y"), "H")

    def test_d5(self):
        f = A.rob2_d5
        self.assertEqual(J(f, "5.1=Y 5.2=Y 5.3=N"), "H")
        self.assertEqual(J(f, "5.1=Y 5.2=N 5.3=PY"), "H")
        self.assertEqual(J(f, "5.1=Y 5.2=NI 5.3=N"), "SC")
        self.assertEqual(J(f, "5.1=Y 5.2=N 5.3=PN"), "L")
        self.assertEqual(J(f, "5.1=N 5.2=N 5.3=N"), "SC")
        self.assertEqual(J(f, "5.1=NI 5.2=PN 5.3=N"), "SC")

    def test_geral(self):
        self.assertEqual(A.rob2_geral(["L"] * 5), "L")
        self.assertEqual(A.rob2_geral(["L", "SC", "L", "L", "L"]), "SC")
        self.assertEqual(A.rob2_geral(["L", "SC", "H", "L", "L"]), "H")


class RoB2Cluster(unittest.TestCase):
    def test_d1a_d1b(self):
        self.assertEqual(J(lambda a: A.rob2_d1(a, "1a"), "1a.1=Y 1a.2=Y 1a.3=N"), "L")
        f = A.rob2_cluster_d1b
        self.assertEqual(J(f, "1b.1=Y"), "L")
        self.assertEqual(J(f, "1b.1=N 1b.2=Y"), "H")
        self.assertEqual(J(f, "1b.1=N 1b.2=N 1b.3=N"), "L")
        self.assertEqual(J(f, "1b.1=NI 1b.2=PN 1b.3=NI"), "L")
        self.assertEqual(J(f, "1b.1=PN 1b.2=N 1b.3=Y"), "SC")
        self.assertEqual(J(f, "1b.1=N 1b.2=NI 1b.3=N"), "SC")
        self.assertEqual(J(f, "1b.1=N 1b.2=NI 1b.3=NI"), "SC")
        self.assertEqual(J(f, "1b.1=N 1b.2=NI 1b.3=PY"), "H")

    def test_d2(self):
        f = A.rob2_cluster_d2_atribuicao
        self.assertEqual(J(f, "2.1a=N 2.2=N 2.6=Y"), "L")
        self.assertEqual(J(f, "2.1a=N 2.2=Y 2.3=N 2.6=Y"), "L")
        self.assertEqual(J(f, "2.1a=PN 2.2=NI 2.3=NI 2.6=Y"), "SC")
        self.assertEqual(J(f, "2.1a=Y 2.1b=N 2.2=N 2.6=Y"), "L")
        self.assertEqual(J(f, "2.1a=Y 2.1b=Y 2.2=N 2.3=Y 2.4=Y 2.5=N 2.6=Y"), "H")
        self.assertEqual(J(f, "2.1a=NI 2.1b=N 2.2=PY 2.3=Y 2.4=N 2.6=Y"), "SC")

    def test_d3(self):
        f = A.rob2_d3_cluster
        self.assertEqual(J(f, "3.1a=Y 3.1b=PY"), "L")
        self.assertEqual(J(f, "3.1a=Y 3.1b=N 3.2=Y"), "L")
        self.assertEqual(J(f, "3.1a=N 3.1b=Y 3.2=N 3.3=N"), "L")
        self.assertEqual(J(f, "3.1a=N 3.1b=Y 3.2=N 3.3=Y 3.4=N"), "SC")
        self.assertEqual(J(f, "3.1a=NI 3.1b=NI 3.2=N 3.3=Y 3.4=Y"), "H")
        with self.assertRaises(A.FaltaResposta):
            J(f, "3.1a=N 3.1b=Y")

    def test_d4(self):
        f = lambda a: A.rob2_d4(a, ("4.3a", "4.3b"))  # noqa: E731
        self.assertEqual(J(f, "4.1=N 4.2=N 4.3a=N"), "L")
        self.assertEqual(J(f, "4.1=N 4.2=N 4.3a=Y 4.3b=N"), "L")
        self.assertEqual(J(f, "4.1=N 4.2=N 4.3a=Y 4.3b=Y 4.4=N"), "L")
        self.assertEqual(J(f, "4.1=N 4.2=N 4.3a=Y 4.3b=Y 4.4=Y 4.5=N"), "SC")
        self.assertEqual(J(f, "4.1=N 4.2=NI 4.3a=N"), "SC")
        self.assertEqual(J(f, "4.1=N 4.2=NI 4.3a=NI 4.3b=PN"), "SC")
        self.assertEqual(J(f, "4.1=N 4.2=NI 4.3a=Y 4.3b=Y 4.4=Y 4.5=Y"), "H")


class RoB2Crossover(unittest.TestCase):
    def test_ds(self):
        f = A.rob2_crossover_ds
        self.assertEqual(J(f, "S.3=N"), "H")
        self.assertEqual(J(f, "S.3=PN S.1=Y"), "H")
        self.assertEqual(J(f, "S.3=NI"), "SC")
        self.assertEqual(J(f, "S.3=Y S.1=Y"), "L")
        self.assertEqual(J(f, "S.3=PY S.1=N S.2=Y"), "L")
        self.assertEqual(J(f, "S.3=Y S.1=NI S.2=PN"), "SC")
        self.assertEqual(J(f, "S.3=Y S.1=PN S.2=NI"), "SC")

    def test_d5(self):
        f = A.rob2_funcoes("crossover", "atribuicao")["D5"]
        self.assertEqual(J(f, "5.1=Y 5.2=N 5.3=N 5.4=Y"), "H")
        self.assertEqual(J(f, "5.1=Y 5.2=N 5.3=N 5.4=NI"), "SC")
        self.assertEqual(J(f, "5.1=Y 5.2=N 5.3=PN 5.4=N"), "L")
        self.assertEqual(J(f, "5.1=PN 5.2=N 5.3=PN 5.4=N"), "SC")


class RobinsIV2(unittest.TestCase):
    def test_triagem(self):
        self.assertTrue(A.triagem(r("B1=N B2=Y B3=N"), ("B2", "B3")))
        self.assertTrue(A.triagem(r("B1=Y B2=NA B3=PY"), ("B2", "B3")))
        self.assertFalse(A.triagem(r("B1=Y B2=NA B3=N"), ("B2", "B3")))
        self.assertFalse(A.triagem(r("B1=PN B2=PN B3=N"), ("B2", "B3")))

    def test_d1_a(self):
        f = A.ri_d1_a
        self.assertEqual(J(f, "1.1=SN 1.4=N"), "S")
        self.assertEqual(J(f, "1.1=NI 1.4=PY"), "C")
        self.assertEqual(J(f, "1.1=Y 1.3=N 1.2=Y 1.4=N"), "LE")
        self.assertEqual(J(f, "1.1=PY 1.3=NI 1.2=PY 1.4=Y"), "S")
        self.assertEqual(J(f, "1.1=Y 1.3=PN 1.2=WN 1.4=PN"), "M")
        self.assertEqual(J(f, "1.1=Y 1.3=N 1.2=WN 1.4=Y"), "S")
        self.assertEqual(J(f, "1.1=Y 1.3=N 1.2=SN"), "S")
        self.assertEqual(J(f, "1.1=Y 1.3=N 1.2=NI"), "S")
        self.assertEqual(J(f, "1.1=WN 1.3=N 1.2=Y 1.4=N"), "M")
        self.assertEqual(J(f, "1.1=WN 1.3=NI 1.2=WN 1.4=N"), "M")
        self.assertEqual(J(f, "1.1=WN 1.3=N 1.2=PY 1.4=Y"), "S")
        self.assertEqual(J(f, "1.1=WN 1.3=N 1.2=SN"), "S")
        # 1.3 Y/PY (ajuste para variável pós-intervenção)
        self.assertEqual(J(f, "1.1=Y 1.3=Y 1.4=Y"), "C")
        self.assertEqual(J(f, "1.1=Y 1.3=Y 1.4=N 1.2=Y"), "S")
        self.assertEqual(J(f, "1.1=WN 1.3=PY 1.4=PN 1.2=WN"), "C")
        self.assertEqual(J(f, "1.1=WN 1.3=PY 1.4=N 1.2=NI"), "C")

    def test_d1_b(self):
        f = A.ri_d1_b
        self.assertEqual(J(f, "1.1=N 1.4=Y"), "C")
        self.assertEqual(J(f, "1.1=NI 1.4=N 1.5=N"), "S")
        self.assertEqual(J(f, "1.1=PN 1.4=NI 1.5=Y"), "C")
        self.assertEqual(J(f, "1.1=Y 1.2=SN 1.5=N"), "S")
        self.assertEqual(J(f, "1.1=Y 1.2=NI 1.5=Y"), "C")
        self.assertEqual(J(f, "1.1=Y 1.2=Y 1.3=Y 1.5=N"), "LE")
        self.assertEqual(J(f, "1.1=Y 1.2=Y 1.3=PY 1.5=Y"), "S")
        self.assertEqual(J(f, "1.1=Y 1.2=PY 1.3=WN 1.5=PN"), "M")
        self.assertEqual(J(f, "1.1=Y 1.2=PY 1.3=WN 1.5=Y"), "S")
        self.assertEqual(J(f, "1.1=Y 1.2=Y 1.3=SN"), "S")
        self.assertEqual(J(f, "1.1=PY 1.2=WN 1.3=Y 1.5=N"), "M")
        self.assertEqual(J(f, "1.1=PY 1.2=WN 1.3=WN 1.5=PY"), "S")
        self.assertEqual(J(f, "1.1=PY 1.2=WN 1.3=NI"), "S")

    def test_d2(self):
        f = A.ri_d2
        # caixa A
        self.assertEqual(J(f, "2.1=Y 2.4=N 2.5=N"), "L")
        self.assertEqual(J(f, "2.1=Y 2.4=PN 2.5=NI"), "M")
        self.assertEqual(J(f, "2.1=N 2.2=Y 2.4=WY 2.5=N"), "M")
        self.assertEqual(J(f, "2.1=N 2.2=PY 2.4=NI 2.5=Y"), "S")
        self.assertEqual(J(f, "2.1=NI 2.2=N 2.3=SY 2.4=SY 2.5=N"), "S")
        self.assertEqual(J(f, "2.1=NI 2.2=N 2.3=SY 2.4=SY 2.5=Y"), "C")
        # caixa B
        self.assertEqual(J(f, "2.1=N 2.2=N 2.3=WY 2.4=N 2.5=N"), "M")
        self.assertEqual(J(f, "2.1=N 2.2=N 2.3=NI 2.4=PN 2.5=PY"), "S")
        self.assertEqual(J(f, "2.1=N 2.2=NI 2.3=WY 2.4=WY 2.5=N"), "S")
        self.assertEqual(J(f, "2.1=N 2.2=NI 2.3=WY 2.4=NI 2.5=NI"), "C")
        self.assertEqual(J(f, "2.1=N 2.2=N 2.3=WY 2.4=SY"), "C")
        # caixa C
        self.assertEqual(J(f, "2.1=N 2.2=N 2.3=N 2.4=N 2.5=N"), "S")
        self.assertEqual(J(f, "2.1=N 2.2=N 2.3=PN 2.4=PN 2.5=Y"), "C")
        self.assertEqual(J(f, "2.1=N 2.2=N 2.3=N 2.4=WY"), "C")
        self.assertEqual(J(f, "2.1=N 2.2=N 2.3=N 2.4=NI"), "C")

    def test_d3(self):
        f = A.ri_d3
        self.assertEqual(J(f, "3.1=Y 3.2=N 3.3=N"), "L")
        self.assertEqual(J(f, "3.1=Y 3.2=NI 3.3=Y 3.4=N"), "L")
        self.assertEqual(J(f, "3.1=Y 3.2=Y 3.3=N"), "M")
        self.assertEqual(J(f, "3.1=WN 3.3=N"), "M")
        self.assertEqual(J(f, "3.1=NI 3.3=N"), "M")
        self.assertEqual(J(f, "3.1=Y 3.2=N 3.3=NI"), "M")
        self.assertEqual(J(f, "3.1=Y 3.2=N 3.3=Y 3.4=NI"), "M")
        self.assertEqual(J(f, "3.1=Y 3.2=N 3.3=Y 3.4=Y 3.5=N"), "M")
        # S em alguma parte -> 3.6 a 3.8
        self.assertEqual(J(f, "3.1=SN 3.3=N 3.6=Y"), "M")
        self.assertEqual(J(f, "3.1=SN 3.3=N 3.6=N 3.7=PY"), "M")
        self.assertEqual(J(f, "3.1=SN 3.3=N 3.6=NI 3.7=N 3.8=Y"), "C")
        self.assertEqual(J(f, "3.1=SN 3.3=N 3.6=N 3.7=NI 3.8=N"), "S")
        self.assertEqual(J(f, "3.1=Y 3.2=N 3.3=Y 3.4=Y 3.5=Y 3.6=N 3.7=N 3.8=NI"), "S")

    def test_d4(self):
        f = A.ri_d4
        self.assertEqual(J(f, "4.1=Y 4.2=Y 4.3=PY"), "L")
        self.assertEqual(J(f, "4.1=Y 4.2=N 4.3=Y 4.4=Y 4.5=N"), "L")
        self.assertEqual(J(f, "4.1=Y 4.2=N 4.3=Y 4.4=NI 4.5=Y 4.6=Y 4.11=Y"), "L")
        self.assertEqual(J(f, "4.1=Y 4.2=N 4.3=Y 4.4=Y 4.5=NI 4.6=PY 4.11=N"), "M")
        self.assertEqual(J(f, "4.1=Y 4.2=N 4.3=Y 4.4=Y 4.5=Y 4.6=WN 4.11=Y"), "M")
        self.assertEqual(J(f, "4.1=Y 4.2=N 4.3=Y 4.4=Y 4.5=Y 4.6=NI 4.11=PN"), "S")
        self.assertEqual(J(f, "4.1=Y 4.2=N 4.3=Y 4.4=Y 4.5=Y 4.6=SN 4.11=Y"), "S")
        self.assertEqual(J(f, "4.1=Y 4.2=N 4.3=Y 4.4=Y 4.5=Y 4.6=SN 4.11=N"), "C")
        # imputação
        self.assertEqual(J(f, "4.1=N 4.2=Y 4.3=Y 4.4=N 4.7=Y 4.8=N"), "S")
        self.assertEqual(J(f, "4.1=N 4.2=Y 4.3=Y 4.4=N 4.7=Y 4.8=NI"), "S")
        self.assertEqual(J(f, "4.1=N 4.2=Y 4.3=Y 4.4=PN 4.7=PY 4.8=Y 4.9=Y"), "L")
        self.assertEqual(J(f, "4.1=N 4.2=Y 4.3=Y 4.4=N 4.7=Y 4.8=Y 4.9=WN 4.11=Y"), "M")
        self.assertEqual(J(f, "4.1=N 4.2=Y 4.3=Y 4.4=N 4.7=Y 4.8=Y 4.9=SN 4.11=N"), "C")
        # outro método
        self.assertEqual(J(f, "4.1=N 4.2=Y 4.3=Y 4.4=N 4.7=N 4.10=PY"), "L")
        self.assertEqual(J(f, "4.1=N 4.2=Y 4.3=Y 4.4=N 4.7=NI 4.10=NI 4.11=N"), "S")
        self.assertEqual(J(f, "4.1=N 4.2=Y 4.3=Y 4.4=N 4.7=PN 4.10=SN 4.11=Y"), "S")

    def test_d5(self):
        f = A.ri_d5
        self.assertEqual(J(f, "5.1=Y"), "S")
        self.assertEqual(J(f, "5.1=N 5.2=N"), "L")
        self.assertEqual(J(f, "5.1=N 5.2=Y 5.3=N"), "L")
        self.assertEqual(J(f, "5.1=N 5.2=NI 5.3=WY"), "M")
        self.assertEqual(J(f, "5.1=PN 5.2=Y 5.3=NI"), "M")
        self.assertEqual(J(f, "5.1=N 5.2=Y 5.3=SY"), "S")
        self.assertEqual(J(f, "5.1=NI 5.2=N"), "M")
        self.assertEqual(J(f, "5.1=NI 5.2=Y 5.3=N"), "M")
        self.assertEqual(J(f, "5.1=NI 5.2=Y 5.3=WY"), "M")
        self.assertEqual(J(f, "5.1=NI 5.2=NI 5.3=SY"), "S")

    def test_d6(self):
        f = A.ri_d6
        self.assertEqual(J(f, "6.1=Y"), "L")
        self.assertEqual(J(f, "6.1=N 6.2=N 6.3=PN 6.4=N"), "L")
        self.assertEqual(J(f, "6.1=N 6.2=Y 6.3=PY 6.4=N"), "C")
        self.assertEqual(J(f, "6.1=NI 6.2=Y 6.3=N 6.4=N"), "S")
        self.assertEqual(J(f, "6.1=N 6.2=NI 6.3=NI 6.4=NI"), "S")
        self.assertEqual(J(f, "6.1=N 6.2=NI 6.3=N 6.4=N"), "M")

    def test_geral(self):
        self.assertEqual(A.robins_geral(["LE", "L", "L", "L", "L", "L"]), "LE")
        self.assertEqual(A.robins_geral(["LE", "M", "L", "L", "L", "L"]), "M")
        self.assertEqual(A.robins_geral(["S", "M", "L", "C", "L", "L"]), "C")


class RobinsE(unittest.TestCase):
    def test_d1_a(self):
        f = A.re_d1_a
        self.assertEqual(J(f, "1.1=SN"), "H")
        self.assertEqual(J(f, "1.1=NI"), "H")
        self.assertEqual(J(f, "1.1=Y 1.3=N 1.2=Y 1.4=N"), "LE")
        self.assertEqual(J(f, "1.1=Y 1.3=NI 1.2=PY 1.4=Y"), "H")
        self.assertEqual(J(f, "1.1=Y 1.3=N 1.2=WN 1.4=N"), "SC")
        self.assertEqual(J(f, "1.1=Y 1.3=N 1.2=WN 1.4=PY"), "H")
        self.assertEqual(J(f, "1.1=Y 1.3=N 1.2=SN"), "H")
        self.assertEqual(J(f, "1.1=WN 1.3=N 1.2=Y 1.4=N"), "SC")
        self.assertEqual(J(f, "1.1=WN 1.3=N 1.2=WN 1.4=Y"), "H")
        self.assertEqual(J(f, "1.1=WN 1.3=N 1.2=NI"), "H")
        self.assertEqual(J(f, "1.1=Y 1.3=Y 1.4=Y"), "VH")
        self.assertEqual(J(f, "1.1=Y 1.3=Y 1.4=N 1.2=PY"), "H")
        self.assertEqual(J(f, "1.1=WN 1.3=PY 1.4=N 1.2=WN"), "VH")

    def test_d1_b(self):
        f = A.re_d1_b
        self.assertEqual(J(f, "1.1=N 1.4=Y"), "VH")
        self.assertEqual(J(f, "1.1=NI 1.4=N 1.5=N"), "H")
        self.assertEqual(J(f, "1.1=PN 1.4=NI 1.5=Y"), "VH")
        self.assertEqual(J(f, "1.1=Y 1.2=SN"), "H")
        self.assertEqual(J(f, "1.1=Y 1.2=NI"), "H")
        self.assertEqual(J(f, "1.1=Y 1.2=Y 1.3=Y 1.5=N"), "LE")
        self.assertEqual(J(f, "1.1=Y 1.2=Y 1.3=Y 1.5=Y"), "H")
        self.assertEqual(J(f, "1.1=Y 1.2=Y 1.3=WN 1.5=N"), "SC")
        self.assertEqual(J(f, "1.1=Y 1.2=Y 1.3=NI"), "H")
        self.assertEqual(J(f, "1.1=Y 1.2=WN 1.3=WN 1.5=N"), "SC")
        self.assertEqual(J(f, "1.1=Y 1.2=WN 1.3=Y 1.5=Y"), "H")
        self.assertEqual(J(f, "1.1=Y 1.2=WN 1.3=SN"), "H")

    def test_d2(self):
        f = A.re_d2
        # caixa E sozinha (via 2.1 Y, 2.2 WY: identidade)
        self.assertEqual(J(f, "2.1=Y 2.2=WY 2.3=SY"), "H")
        self.assertEqual(J(f, "2.1=Y 2.2=WY 2.3=N 2.4=N"), "L")
        self.assertEqual(J(f, "2.1=Y 2.2=WY 2.3=PN 2.4=WY"), "SC")
        self.assertEqual(J(f, "2.1=Y 2.2=WY 2.3=N 2.4=NI"), "SC")
        self.assertEqual(J(f, "2.1=Y 2.2=NI 2.3=N 2.4=SY"), "H")
        self.assertEqual(J(f, "2.1=Y 2.2=WY 2.3=WY 2.4=N"), "SC")
        self.assertEqual(J(f, "2.1=Y 2.2=WY 2.3=NI 2.4=SY"), "H")
        # 2.1 Y/PY
        self.assertEqual(J(f, "2.1=Y 2.2=N"), "L")
        self.assertEqual(J(f, "2.1=PY 2.2=SY 2.3=N 2.4=N"), "SC")
        self.assertEqual(J(f, "2.1=PY 2.2=SY 2.3=WY 2.4=N"), "H")
        self.assertEqual(J(f, "2.1=PY 2.2=SY 2.3=SY"), "VH")
        # 2.1 WN/NI
        self.assertEqual(J(f, "2.1=WN 2.2=PN"), "SC")
        self.assertEqual(J(f, "2.1=WN 2.2=WY 2.3=N 2.4=N"), "SC")
        self.assertEqual(J(f, "2.1=NI 2.2=WY 2.3=WY 2.4=N"), "H")
        self.assertEqual(J(f, "2.1=NI 2.2=NI 2.3=SY"), "H")
        self.assertEqual(J(f, "2.1=WN 2.2=SY 2.3=N 2.4=N"), "H")
        self.assertEqual(J(f, "2.1=WN 2.2=SY 2.3=N 2.4=WY"), "VH")
        # 2.1 SN
        self.assertEqual(J(f, "2.1=SN 2.2=N"), "H")
        self.assertEqual(J(f, "2.1=SN 2.2=WY 2.3=N 2.4=N"), "H")
        self.assertEqual(J(f, "2.1=SN 2.2=WY 2.3=N 2.4=WY"), "VH")
        self.assertEqual(J(f, "2.1=SN 2.2=SY"), "VH")

    def test_d3(self):
        f = A.re_d3
        self.assertEqual(J(f, "3.1=Y 3.3=N"), "L")
        self.assertEqual(J(f, "3.1=NI 3.3=N"), "SC")
        self.assertEqual(J(f, "3.1=N 3.2=Y 3.3=N"), "SC")
        self.assertEqual(J(f, "3.1=N 3.2=NI 3.3=N"), "SC")
        self.assertEqual(J(f, "3.1=Y 3.3=NI"), "SC")
        self.assertEqual(J(f, "3.1=Y 3.3=Y 3.4=N"), "L")
        self.assertEqual(J(f, "3.1=Y 3.3=Y 3.4=NI"), "SC")
        self.assertEqual(J(f, "3.1=Y 3.3=Y 3.4=Y 3.5=N"), "SC")
        # H em alguma parte
        self.assertEqual(J(f, "3.1=N 3.2=N 3.3=N 3.6=Y"), "SC")
        self.assertEqual(J(f, "3.1=N 3.2=PN 3.3=N 3.6=N 3.7=PY"), "SC")
        self.assertEqual(J(f, "3.1=N 3.2=N 3.3=N 3.6=NI 3.7=WN"), "H")
        self.assertEqual(J(f, "3.1=Y 3.3=Y 3.4=Y 3.5=Y 3.6=N 3.7=SN"), "VH")

    def test_d4(self):
        f = A.re_d4
        self.assertEqual(J(f, "4.1=N"), "L")
        self.assertEqual(J(f, "4.1=NI"), "SC")
        self.assertEqual(J(f, "4.1=Y 4.2=Y"), "SC")
        self.assertEqual(J(f, "4.1=PY 4.2=NI"), "H")

    def test_d5(self):
        f = A.re_d5
        self.assertEqual(J(f, "5.1=Y 5.2=Y 5.3=Y"), "L")
        self.assertEqual(J(f, "5.1=N 5.2=Y 5.3=Y 5.4=Y 5.5=N 5.6=SY"), "L")
        self.assertEqual(J(f, "5.1=N 5.2=Y 5.3=Y 5.4=NI 5.5=PN 5.6=WY"), "SC")
        self.assertEqual(J(f, "5.1=N 5.2=Y 5.3=Y 5.4=Y 5.5=N 5.6=NI"), "SC")
        self.assertEqual(J(f, "5.1=N 5.2=Y 5.3=Y 5.4=Y 5.5=N 5.6=PN"), "H")
        self.assertEqual(J(f, "5.1=N 5.2=Y 5.3=Y 5.4=Y 5.5=WY 5.10=Y"), "SC")
        self.assertEqual(J(f, "5.1=N 5.2=Y 5.3=Y 5.4=Y 5.5=NI 5.10=N"), "H")
        self.assertEqual(J(f, "5.1=N 5.2=Y 5.3=Y 5.4=Y 5.5=SY 5.10=PY"), "SC")
        self.assertEqual(J(f, "5.1=N 5.2=Y 5.3=Y 5.4=Y 5.5=SY 5.10=PN"), "VH")
        self.assertEqual(J(f, "5.1=N 5.2=Y 5.3=Y 5.4=N 5.7=Y 5.8=Y"), "SC")
        self.assertEqual(J(f, "5.1=N 5.2=Y 5.3=Y 5.4=N 5.7=Y 5.8=WN 5.10=N"), "H")
        self.assertEqual(J(f, "5.1=N 5.2=Y 5.3=Y 5.4=N 5.7=PY 5.8=NI 5.10=Y"), "SC")
        self.assertEqual(J(f, "5.1=N 5.2=Y 5.3=Y 5.4=N 5.7=Y 5.8=SN 5.10=N"), "VH")
        self.assertEqual(J(f, "5.1=N 5.2=Y 5.3=Y 5.4=PN 5.7=N 5.9=PY"), "SC")
        self.assertEqual(J(f, "5.1=N 5.2=Y 5.3=Y 5.4=N 5.7=PN 5.9=SN 5.10=Y"), "SC")
        self.assertEqual(J(f, "5.1=N 5.2=Y 5.3=Y 5.4=N 5.7=N 5.9=SN 5.10=PN"), "VH")

    def test_d6(self):
        f = A.re_d6
        self.assertEqual(J(f, "6.1=Y"), "H")
        self.assertEqual(J(f, "6.1=N 6.2=N"), "L")
        self.assertEqual(J(f, "6.1=N 6.2=Y 6.3=PN"), "L")
        self.assertEqual(J(f, "6.1=N 6.2=NI 6.3=WY"), "SC")
        self.assertEqual(J(f, "6.1=N 6.2=Y 6.3=SY"), "H")
        self.assertEqual(J(f, "6.1=NI 6.2=N"), "SC")
        self.assertEqual(J(f, "6.1=NI 6.2=Y 6.3=N"), "SC")
        self.assertEqual(J(f, "6.1=NI 6.2=Y 6.3=SY"), "H")

    def test_d7(self):
        f = A.re_d7
        self.assertEqual(J(f, "7.1=Y"), "L")
        self.assertEqual(J(f, "7.1=N 7.2=N 7.3=N 7.4=PN 7.5=N"), "L")
        self.assertEqual(J(f, "7.1=N 7.2=NI 7.3=N 7.4=N 7.5=N"), "SC")
        self.assertEqual(J(f, "7.1=NI 7.2=Y 7.3=N 7.4=N 7.5=N"), "H")
        self.assertEqual(J(f, "7.1=NI 7.2=Y 7.3=PY 7.4=N 7.5=N"), "H")
        self.assertEqual(J(f, "7.1=NI 7.2=Y 7.3=PY 7.4=Y 7.5=N"), "VH")

    def test_ameaca(self):
        self.assertEqual(A.ameaca_conclusoes(["Não", "Sim", "Não sei"]), "Sim")
        self.assertEqual(A.ameaca_conclusoes(["Não", "Não sei"]), "Não sei")
        self.assertEqual(A.ameaca_conclusoes(["Não", "Não"]), "Não")


class QuadasRobis(unittest.TestCase):
    def test_sinal(self):
        ids = ("1.1", "1.2")
        self.assertEqual(A.sugestao_por_sinal(r("1.1=Y 1.2=PY"), ids, "II"), "L")
        self.assertIsNone(A.sugestao_por_sinal(r("1.1=Y 1.2=N"), ids, "II"))
        self.assertEqual(A.sugestao_por_sinal(r("1.1=Y 1.2=NI"), ids, "II"), "II")
        self.assertEqual(A.sugestao_por_sinal(r("1.1=Y 1.2=NA"), ids, "II"), "L")
        with self.assertRaises(A.FaltaResposta):
            A.sugestao_por_sinal(r("1.1=Y"), ids, "II")

    def test_geral(self):
        self.assertEqual(A.quadas_geral(["L", "L", "L", "L"]), "L")
        self.assertEqual(A.quadas_geral(["L", "II", "L", "L"]), "II")
        self.assertEqual(A.quadas_geral(["H", "II", "L", "L"]), "H")
        self.assertEqual(A.robis_geral_sugerido(["L"] * 4, ["Y", "PY", "Y"]), "L")
        self.assertIsNone(A.robis_geral_sugerido(["L", "H", "L", "L"], ["Y", "Y", "Y"]))


class Varredura(unittest.TestCase):
    """Para cada domínio, sorteia combinações válidas de respostas: o resultado
    tem de ser um nível da ferramenta ou um pedido de resposta (FaltaResposta)."""

    def _varre(self, dominios, funcoes, niveis, n=4000):
        rnd = random.Random(20251120)
        for d in dominios:
            f = funcoes[d["id"]]
            for _ in range(n):
                resp = {p["id"]: rnd.choice(p["opcoes"]) for p in d["perguntas"]}
                try:
                    out = f(A.R(d["id"], resp))
                except A.FaltaResposta as e:
                    self.assertIn(e.pergunta, resp)
                    continue
                except A.RespostaInvalida:
                    continue
                self.assertIn(out, niveis, f"{d['id']} {resp} -> {out}")

    def test_rob2(self):
        for var in ("paralelo", "cluster", "crossover"):
            for ef in ("atribuicao", "adesao"):
                self._varre(F.dominios_de("rob2", var, ef), A.rob2_funcoes(var, ef), {"L", "SC", "H"})

    def test_robins_i(self):
        for v in ("A", "B"):
            self._varre(F.dominios_de("robins-i-v2", d1=v), A.robins_i_funcoes(v), {"LE", "L", "M", "S", "C"})

    def test_robins_e(self):
        for v1 in ("a", "b"):
            for v2 in ("a", "b", "c"):
                self._varre(F.dominios_de("robins-e", d1=v1, d2=v2), A.robins_e_funcoes(v1), {"LE", "L", "SC", "H", "VH"}, n=1500)

    def test_completas_dao_nivel(self):
        """Com todas as perguntas respondidas sem NA, nunca falta resposta."""
        rnd = random.Random(7)
        casos = [(F.dominios_de("rob2", "paralelo", "atribuicao"), A.rob2_funcoes("paralelo", "atribuicao")),
                 (F.dominios_de("robins-i-v2", d1="A"), A.robins_i_funcoes("A")),
                 (F.dominios_de("robins-e", d1="b", d2="c"), A.robins_e_funcoes("b"))]
        for doms, funcs in casos:
            for d in doms:
                for _ in range(2000):
                    resp = {p["id"]: rnd.choice([o for o in p["opcoes"] if o != "NA"]) for p in d["perguntas"]}
                    try:
                        funcs[d["id"]](A.R(d["id"], resp))
                    except A.RespostaInvalida:
                        pass


class Estrutura(unittest.TestCase):
    def test_ids_unicos_e_funcoes(self):
        for var in ("paralelo", "cluster", "crossover"):
            for ef in ("atribuicao", "adesao"):
                doms = F.dominios_de("rob2", var, ef)
                self.assertEqual({d["id"] for d in doms}, set(A.rob2_funcoes(var, ef)))
                for d in doms:
                    ids = [p["id"] for p in d["perguntas"]]
                    self.assertEqual(len(ids), len(set(ids)))
        self.assertEqual(sum(len(d["perguntas"]) for d in F.QUADAS3["dominios"]), 20)
        self.assertEqual([len(d["perguntas"]) for d in F.ROBIS["dominios"]], [5, 5, 5, 6])

    def test_validacao(self):
        d = F.dominios_de("rob2")[0]
        self.assertEqual(A.validar_respostas("D1", d["perguntas"], {"1.1": "Y"}), [])
        self.assertTrue(A.validar_respostas("D1", d["perguntas"], {"1.1": "SY"}))
        self.assertTrue(A.validar_respostas("D1", d["perguntas"], {"9.9": "Y"}))


if __name__ == "__main__":
    unittest.main(verbosity=1)
