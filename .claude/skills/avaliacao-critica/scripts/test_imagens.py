"""Testes de imagens.py com um PDF sintético.  Rodar: python3 test_imagens.py"""

import shutil
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import imagens as I  # noqa: E402

try:
    from PIL import Image
except ImportError:  # pragma: no cover
    Image = None


@unittest.skipIf(Image is None or not shutil.which("pdftoppm"), "precisa de Pillow e pdftoppm")
class Imagens(unittest.TestCase):
    def setUp(self):
        self.dir = Path(tempfile.mkdtemp())
        self.pdf = self.dir / "deck.pdf"
        paginas = [Image.new("RGB", (1280, 720), c) for c in ("white", "navy", "orange")]
        paginas[0].save(self.pdf, save_all=True, append_images=paginas[1:], resolution=72)

    def test_uma_webp_por_pagina(self):
        pasta = self.dir / "slides"
        saidas = I.gerar(self.pdf, pasta)
        self.assertEqual([p.name for p in saidas], ["01.webp", "02.webp", "03.webp"])
        for p in saidas:
            with Image.open(p) as im:
                self.assertEqual(im.format, "WEBP")
                self.assertEqual(im.size, (1920, 1080))

    def test_apaga_slides_antigos(self):
        pasta = self.dir / "slides"
        pasta.mkdir()
        (pasta / "09.webp").write_bytes(b"velho")
        (pasta / "leia.txt").write_text("fica")
        I.gerar(self.pdf, pasta)
        self.assertFalse((pasta / "09.webp").exists())
        self.assertTrue((pasta / "leia.txt").exists())
        self.assertEqual(len(list(pasta.glob("*.webp"))), 3)

    def test_largura(self):
        saidas = I.gerar(self.pdf, self.dir / "p", largura=1280)
        with Image.open(saidas[0]) as im:
            self.assertEqual(im.size, (1280, 720))

    def test_pdf_inexistente(self):
        with self.assertRaises(SystemExit):
            I.gerar(self.dir / "nao-existe.pdf", self.dir / "x")


if __name__ == "__main__":
    unittest.main(verbosity=1)
