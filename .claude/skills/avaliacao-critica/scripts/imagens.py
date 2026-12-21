"""Converte o PDF da avaliação em uma imagem WebP por slide, para o visualizador do site.

Uso:
  python3 imagens.py <avaliacao.pdf> <pasta-de-saida> [--largura 1920] [--qualidade 80]

A pasta de saída costuma ser assets/img/jc-slides/<slug>/. Os arquivos saem como
01.webp, 02.webp… e qualquer .webp antigo da pasta é apagado antes, para não sobrar
slide de uma versão anterior. O site publica só essas imagens: o PDF não vai para o
repositório (que é público).

Precisa do pdftoppm (Poppler) e do Pillow com suporte a WebP.
"""

import argparse
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path


def gerar(pdf, pasta, largura=1920, qualidade=80):
    pdf, pasta = Path(pdf), Path(pasta)
    if not pdf.is_file():
        raise SystemExit(f"PDF não encontrado: {pdf}")
    if shutil.which("pdftoppm") is None:
        raise SystemExit("pdftoppm não está instalado (pacote poppler-utils).")
    try:
        from PIL import Image, features
    except ImportError:
        raise SystemExit("Pillow não está instalado (pip install pillow).")
    if not features.check("webp"):
        raise SystemExit("O Pillow instalado não tem suporte a WebP.")

    altura = round(largura * 9 / 16)
    pasta.mkdir(parents=True, exist_ok=True)
    for velho in pasta.glob("*.webp"):
        velho.unlink()

    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run(
            ["pdftoppm", "-png", "-scale-to-x", str(largura), "-scale-to-y", str(altura),
             str(pdf), str(Path(tmp) / "s")],
            check=True,
        )
        pngs = sorted(Path(tmp).glob("s-*.png"), key=lambda p: int(p.stem.split("-")[-1]))
        if not pngs:
            raise SystemExit("O pdftoppm não gerou nenhuma imagem.")
        casas = max(2, len(str(len(pngs))))
        saidas = []
        for i, png in enumerate(pngs, 1):
            destino = pasta / f"{i:0{casas}d}.webp"
            with Image.open(png) as im:
                im.convert("RGB").save(destino, "WEBP", quality=qualidade, method=6)
            saidas.append(destino)
    return saidas


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("pdf")
    ap.add_argument("pasta")
    ap.add_argument("--largura", type=int, default=1920)
    ap.add_argument("--qualidade", type=int, default=80)
    a = ap.parse_args(argv)
    saidas = gerar(a.pdf, a.pasta, a.largura, a.qualidade)
    total = sum(p.stat().st_size for p in saidas)
    print(f"{len(saidas)} imagens em {a.pasta} ({total // 1024} KB no total)")


if __name__ == "__main__":
    sys.exit(main())
