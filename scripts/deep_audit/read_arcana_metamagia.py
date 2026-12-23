from pathlib import Path
import pymupdf

ROOT = Path(__file__).resolve().parents[2]
doc = pymupdf.open(ROOT / "referencia/edoc.site_edg9108-anima-arcana-exxet.pdf")
for pnum in (11, 22, 23, 24, 129, 130):
    print(f"=== ARCANA EXXET PDF p.{pnum} ===")
    print(doc[pnum - 1].get_text()[:2200])
