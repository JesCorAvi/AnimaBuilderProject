from pathlib import Path
import pymupdf

ROOT = Path(__file__).resolve().parents[2]
SCRATCH = Path(r"C:\Users\jesus\.gemini\antigravity\brain\a4c59a15-ba53-4295-a125-84b71b561f79\scratch")
SCRATCH.mkdir(parents=True, exist_ok=True)
doc = pymupdf.open(ROOT / "referencia/edoc.site_edg9108-anima-arcana-exxet.pdf")
# Render p.23 (Arcana Shephirah)
pix = doc[22].get_pixmap(dpi=180)
out_png = SCRATCH / "arcana_shephirah_p23.png"
pix.save(str(out_png))
print("Saved", out_png, pix.width, "x", pix.height)
print("=== p.22 (second half) ===")
print(doc[21].get_text()[1800:])
print("=== p.24 (first half) ===")
print(doc[23].get_text()[:2200])
