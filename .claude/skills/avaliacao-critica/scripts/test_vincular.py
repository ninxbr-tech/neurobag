"""Testes de vincular.py num YAML temporário.  Rodar: python3 test_vincular.py"""

import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import vincular as V  # noqa: E402

YML = """# cabeçalho
#   avaliacao_pdf (opcional)

- titulo: Primeiro
  doi: 10.1/AAA
  pubmed: 111
  resumo: Um resumo: com dois-pontos.
  avaliacao_pdf:

- titulo: Segundo
  doi:
  pubmed: 222
  avaliacao_pdf: antigo.pdf
"""


class Vincular(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp()) / "jc.yml"
        self.tmp.write_text(YML, encoding="utf-8")

    def test_pmid(self):
        V.vincular(self.tmp, "novo.pdf", pmid="111")
        t = self.tmp.read_text(encoding="utf-8")
        self.assertIn("  avaliacao_pdf: novo.pdf\n\n- titulo: Segundo", t)
        self.assertEqual(t.replace("  avaliacao_pdf: novo.pdf", "  avaliacao_pdf:"), YML)

    def test_doi_maiusculas(self):
        V.vincular(self.tmp, "x.pdf", doi="10.1/aaa")
        self.assertIn("avaliacao_pdf: x.pdf", self.tmp.read_text(encoding="utf-8"))

    def test_recusa_troca(self):
        with self.assertRaises(SystemExit):
            V.vincular(self.tmp, "outro.pdf", pmid="222")
        V.vincular(self.tmp, "outro.pdf", pmid="222", forcar=True)
        self.assertIn("avaliacao_pdf: outro.pdf", self.tmp.read_text(encoding="utf-8"))

    def test_nao_encontrado(self):
        with self.assertRaises(SystemExit):
            V.vincular(self.tmp, "x.pdf", pmid="999")

    def test_doi_vazio_nao_casa(self):
        with self.assertRaises(SystemExit):
            V.vincular(self.tmp, "x.pdf", doi="")


if __name__ == "__main__":
    unittest.main(verbosity=1)
