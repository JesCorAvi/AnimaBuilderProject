import json
from pathlib import Path
import pymupdf

ROOT = Path(__file__).resolve().parents[2]
doc = pymupdf.open(ROOT / "referencia/edoc.site_edg9108-anima-arcana-exxet.pdf")
for term in ("Bucle", "Alta Magia", "Zeón ilimitado", "Doble daño", "Sentir la magia", "Árbol", "METAMAGIA", "Esfera"):
    hits = [i + 1 for i, p in enumerate(doc) if term.lower() in p.get_text().lower()]
    if hits:
        print(f"Term {term!r}: pages {hits[:15]}")
print("\nSample p.1..5 TOC:")
for i in range(0, 6):
    t = doc[i].get_text()
    if "meta" in t.lower() or "índice" in t.lower() or "indice" in t.lower() or "contenido" in t.lower() or "arcana" in t.lower():
        print(f"--- p.{i+1} ---")
        print(t[:1200])

# Also check if any other PDF mentions Bucle existencial / Metamagia
for pdf in sorted((ROOT / "referencia").glob("*.pdf")):
    d = pymupdf.open(pdf)
    hits = [i + 1 for i, p in enumerate(d) if "bucle existencial" in p.get_text().lower() or "doble conjuro innato" in p.get_text().lower()]
    if hits:
        print(f"PDF {pdf.name} has Metamagia terms on pages: {hits[:15]}")
