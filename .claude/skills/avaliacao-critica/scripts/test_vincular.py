"""Testes de vincular.py num YAML temporário.  Rodar: python3 test_vincular.py"""

import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import vincular as V  # noqa: E402

YML = """# cabeçalho
#   avaliacao (opcional)

- titulo: Primeiro
  doi: 10.1/AAA
  pubmed: 111
  resumo: Um resumo: com dois-pontos.
  avaliacao:

- titulo: Segundo
  doi:
  pubmed: 222
  avaliacao: antigo-2020
  artigo_pdf:

- titulo: Terceiro
  pubmed: 333
"""

URL = "https://pagamento.exemplo/produto?id=12#x"


class Vincular(unittest.TestCase):
    def setUp(self):
        self.dir = Path(tempfile.mkdtemp())
        self.tmp = self.dir / "jc.yml"
        self.tmp.write_text(YML, encoding="utf-8")

    def ler(self):
        return self.tmp.read_text(encoding="utf-8")

    def test_slug_por_pmid(self):
        V.vincular(self.tmp, slug="novo-2024", pmid="111")
        t = self.ler()
        self.assertIn("  avaliacao: novo-2024\n\n- titulo: Segundo", t)
        self.assertEqual(t.replace("  avaliacao: novo-2024", "  avaliacao:"), YML)

    def test_slug_por_doi_maiusculas(self):
        V.vincular(self.tmp, slug="x-1", doi="10.1/aaa")
        self.assertIn("avaliacao: x-1", self.ler())

    def test_slug_invalido(self):
        for ruim in ["Point-2018", "a b", "../x", "x.pdf", "-x", ""]:
            with self.assertRaises(SystemExit, msg=ruim):
                V.vincular(self.tmp, slug=ruim, pmid="111")
        self.assertEqual(self.ler(), YML)

    def test_insere_campo_ausente(self):
        V.vincular(self.tmp, slug="terceiro-1", pmid="333")
        self.assertTrue(self.ler().endswith("  pubmed: 333\n  avaliacao: terceiro-1\n"))

    def test_recusa_troca(self):
        with self.assertRaises(SystemExit):
            V.vincular(self.tmp, slug="outro-1", pmid="222")
        V.vincular(self.tmp, slug="outro-1", pmid="222", forcar=True)
        self.assertIn("avaliacao: outro-1", self.ler())

    def test_compra_logo_depois_do_slug(self):
        V.vincular(self.tmp, compra=URL, pmid="222")
        self.assertIn(f'  avaliacao: antigo-2020\n  avaliacao_compra: "{URL}"\n  artigo_pdf:', self.ler())
        # mesma URL de novo: nada muda; outra URL: só com --forcar
        V.vincular(self.tmp, compra=URL, pmid="222")
        with self.assertRaises(SystemExit):
            V.vincular(self.tmp, compra="https://outro.exemplo/p", pmid="222")
        V.vincular(self.tmp, compra="https://outro.exemplo/p", pmid="222", forcar=True)
        t = self.ler()
        self.assertIn('avaliacao_compra: "https://outro.exemplo/p"', t)
        self.assertEqual(t.count("avaliacao_compra:"), 1)

    def test_compra_exige_https(self):
        for ruim in ["http://x.exemplo/p", "javascript:alert(1)", 'https://x.exemplo/"a', "https://x .exemplo", "ftp://x"]:
            with self.assertRaises(SystemExit, msg=ruim):
                V.vincular(self.tmp, compra=ruim, pmid="222")
        self.assertEqual(self.ler(), YML)

    def test_compra_exige_avaliacao(self):
        with self.assertRaises(SystemExit):
            V.vincular(self.tmp, compra=URL, pmid="111")
        V.vincular(self.tmp, slug="primeiro-1", compra=URL, pmid="111")
        self.assertIn(f'  avaliacao: primeiro-1\n  avaliacao_compra: "{URL}"\n', self.ler())

    def test_nao_encontrado(self):
        with self.assertRaises(SystemExit):
            V.vincular(self.tmp, slug="x-1", pmid="999")

    def test_doi_vazio_nao_casa(self):
        with self.assertRaises(SystemExit):
            V.vincular(self.tmp, slug="x-1", doi="")

    def test_cli_confere_imagens(self):
        args = ["--pmid", "111", "--slug", "novo-2024", "--yml", str(self.tmp), "--imagens", str(self.dir)]
        with self.assertRaises(SystemExit):
            V.main(args)
        (self.dir / "novo-2024").mkdir()
        (self.dir / "novo-2024" / "01.webp").write_bytes(b"RIFF")
        V.main(args)
        self.assertIn("avaliacao: novo-2024", self.ler())


if __name__ == "__main__":
    unittest.main(verbosity=1)
