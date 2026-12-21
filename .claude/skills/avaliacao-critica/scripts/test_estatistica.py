"""Testes de estatistica.py com valores de referência.

Fontes dos valores esperados:
- Newcombe, Stat Med 1998;17:857 (IC de Wilson) e 17:873 (método 10): exemplos
  81/263, 15/148, 0/20, 1/29, 56/70 - 48/80 e 9/10 - 3/10.
- VanderWeele & Ding, Ann Intern Med 2017;167:268: RR 3,9 (IC 1,8 a 8,7) -> E-value 7,26 e 3,0.
- Teste exato de Fisher, tabela [[3,1],[1,3]] ("lady tasting tea"): p = 0,4857.
- Quantis t de tabela (0,975): gl 1 = 12,706; 2 = 4,303; 5 = 2,571; 30 = 2,042.
- Metanálise BCG (13 ensaios, RR, DerSimonian-Laird): valores conferidos com
  statsmodels 0.15 (combine_effects, method_re='dl'): log RR -0,7141, tau² 0,3088,
  I² 92,1%, Q 152,23.

Rodar:  python3 test_estatistica.py
"""

import math
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import estatistica as E  # noqa: E402


class Referencias(unittest.TestCase):
    def ic(self, got, esperado, casas=4):
        for g, e in zip(got, esperado):
            self.assertAlmostEqual(g, e, places=casas)

    def test_wilson_newcombe(self):
        self.ic(E.wilson(81, 263)[1:], (0.2553, 0.3662))
        self.ic(E.wilson(15, 148)[1:], (0.0624, 0.1605))
        self.ic(E.wilson(0, 20)[1:], (0.0, 0.1611))
        self.ic(E.wilson(1, 29)[1:], (0.0061, 0.1718))
        self.assertEqual(E.wilson(20, 20)[2], 1.0)

    def test_diferenca_newcombe(self):
        self.ic(E.newcombe_diferenca(56, 70, 48, 80), (0.2000, 0.0524, 0.3339))
        self.ic(E.newcombe_diferenca(9, 10, 3, 10)[1:], (0.1705, 0.8090))

    def test_fisher(self):
        self.assertAlmostEqual(E.fisher_bicaudal(3, 1, 1, 3), 0.4857, places=4)

    def test_t_e_qui2(self):
        for gl, v in ((1, 12.706), (2, 4.303), (5, 2.571), (30, 2.042)):
            self.assertAlmostEqual(E.t_quantil(0.975, gl), v, places=3)
        self.assertAlmostEqual(E.qui2_sf(3.841459, 1), 0.05, places=5)

    def test_e_value(self):
        r = E.e_value(3.9, 1.8, 8.7)
        self.assertAlmostEqual(r["e_estimativa"], 7.26, places=2)
        self.assertAlmostEqual(r["e_ic"], 3.0, places=2)
        self.assertEqual(E.e_value(0.9, 0.7, 1.1)["e_ic"], 1.0)
        self.assertAlmostEqual(E.e_value(1 / 3.9)["e_estimativa"], 7.26, places=2)

    def test_bcg(self):
        tpos = [4, 6, 3, 62, 33, 180, 8, 505, 29, 17, 186, 5, 27]
        tneg = [119, 300, 228, 13536, 5036, 1361, 2537, 87886, 7470, 1699, 50448, 2493, 16886]
        cpos = [11, 29, 11, 248, 47, 372, 10, 499, 45, 65, 141, 3, 29]
        cneg = [128, 274, 209, 12619, 5761, 1079, 619, 87892, 7232, 1600, 27197, 2338, 17825]
        est = [{"eventos_int": a, "n_int": a + b, "eventos_ctrl": c, "n_ctrl": c + d}
               for a, b, c, d in zip(tpos, tneg, cpos, cneg)]
        m = E.metanalise(est, "RR")
        self.assertAlmostEqual(math.log(m["aleatorio"][0]), -0.7141, places=4)
        self.assertAlmostEqual(m["tau2"], 0.3088, places=4)
        self.assertAlmostEqual(m["i2"], 0.9212, places=4)
        self.assertAlmostEqual(m["q"], 152.233, places=3)
        self.assertAlmostEqual(math.log(m["aleatorio"][1]), -1.0644, places=4)
        self.assertAlmostEqual(math.log(m["fixo"][0]), -0.4303, places=4)
        self.assertEqual(m["k"], 13)
        self.assertIn("predicao", m)


class Propriedades(unittest.TestCase):
    def test_fragilidade(self):
        fi = E.indice_fragilidade(10, 100, 25, 100)
        self.assertTrue(fi["aplicavel"])
        k = fi["indice"]
        # com k-1 eventos somados ainda é significativo; com k deixa de ser
        self.assertLess(E.fisher_bicaudal(10 + k - 1, 90 - k + 1, 25, 75), 0.05)
        self.assertGreaterEqual(E.fisher_bicaudal(10 + k, 90 - k, 25, 75), 0.05)
        self.assertFalse(E.indice_fragilidade(20, 100, 22, 100)["aplicavel"])

    def test_nnt(self):
        r = E.binario(10, 100, 25, 100, desfecho_ruim=True)
        self.assertEqual(r["nnt"]["tipo"], "NNT")
        self.assertAlmostEqual(r["nnt"]["valor"], 1 / 0.15, places=6)
        self.assertFalse(r["nnt"]["ic"]["cruza_zero"])
        cruza = E.binario(20, 100, 22, 100)["nnt"]["ic"]
        self.assertTrue(cruza["cruza_zero"])
        dano = E.binario(30, 100, 10, 100)["nnt"]
        self.assertEqual(dano["tipo"], "NNH")

    def test_coerencia(self):
        ok = E.coerencia(0.8, 0.7, 0.914, 0.001)
        self.assertTrue(ok["ic_exclui_nulo"])
        self.assertFalse(any("discordam" in a for a in ok["alertas"]))
        ruim = E.coerencia(0.8, 0.7, 0.914, 0.20)
        self.assertTrue(any("discordam" in a for a in ruim["alertas"]))
        lo, hi = E.ic_de_p(0.8, E.p_de_ic(0.8, 0.7, 0.914)[0])
        self.assertAlmostEqual(lo, 0.7, places=3)
        self.assertAlmostEqual(hi, 0.914, places=3)

    def test_acuracia(self):
        a = E.acuracia(90, 20, 10, 180)
        self.assertAlmostEqual(a["sensibilidade"][0], 0.9)
        self.assertAlmostEqual(a["rv_pos"][0], 9.0)
        self.assertAlmostEqual(a["pos_teste_positivo"], a["vpp"][0])

    def test_continuo(self):
        r = E.diferenca_medias(10, 4, 30, 8, 5, 35)
        self.assertAlmostEqual(r["p"], 0.0782, places=4)

    def test_analisar(self):
        out = E.analisar({"binarios": [{"nome": "x", "eventos_int": 10, "n_int": 100, "eventos_ctrl": 25,
                                        "n_ctrl": 100, "publicado": {"medida": "RR", "estimativa": 0.4,
                                                                     "ic_inf": 0.21, "ic_sup": 0.78, "p": 0.006}}],
                          "estimativas": [{"nome": "y", "medida": "HR", "estimativa": 0.75, "ic_inf": 0.6,
                                           "ic_sup": 0.94, "p": 0.01, "s_controle": 0.8}]})
        b = out["binarios"][0]["resultado"]
        self.assertAlmostEqual(b["rr"][0], 0.4)
        self.assertNotIn("alerta", b["comparacao"])
        self.assertIn("nnt_tempo", out["estimativas"][0]["resultado"])


if __name__ == "__main__":
    unittest.main(verbosity=1)
