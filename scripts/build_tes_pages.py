#!/usr/bin/env python3
"""Bangun halaman tes per materi dari scripts/tes_template.html.

Hasil: tes/<slug>/index.html untuk tiap materi, plus tes/index.html (daftar link untuk coach).
Pre atau post dipilih lewat query ?tes=pre / ?tes=post. Jalankan ulang setelah template berubah.
"""
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TPL = (ROOT / "scripts" / "tes_template.html").read_text(encoding="utf-8")
OUT = ROOT / "tes"

MATERI = [
    ("BD1", "Builder Day 1", "builder-day-1"),
    ("BD2", "Builder Day 2", "builder-day-2"),
    ("ED1", "Engineer Day 1", "engineer-day-1"),
    ("ED2", "Engineer Day 2", "engineer-day-2"),
]

for code, label, slug in MATERI:
    html = TPL.replace("__MATERI__", code).replace("__MATERI_LABEL__", label).replace("__ASSETS__", "../assets/")
    d = OUT / slug
    d.mkdir(parents=True, exist_ok=True)
    (d / "index.html").write_text(html, encoding="utf-8")

rows = "".join(
    f'<tr><th>{label}</th><td><a href="{slug}/?tes=pre">Pre-test</a></td><td><a href="{slug}/?tes=post">Post-test</a></td></tr>'
    for _, label, slug in MATERI
)
(OUT / "index.html").write_text(f"""<!DOCTYPE html>
<html lang="id"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Link tes Holiday Program</title>
<style>
body{{font-family:system-ui,sans-serif;background:#F6F4EF;color:#0F172A;margin:0;padding:32px 16px}}
main{{max-width:560px;margin:0 auto;background:#fff;border:3px solid #144A8C;border-radius:20px;padding:24px}}
h1{{font-size:1.3rem;color:#0B3566;margin:0 0 6px}} p{{color:#5B6779;margin:0 0 18px}}
table{{width:100%;border-collapse:collapse}} th{{text-align:left;padding:12px 8px;color:#0B3566}} td{{padding:8px 4px}}
a{{display:block;text-align:center;padding:12px;border-radius:999px;background:#144A8C;color:#fff;font-weight:700;text-decoration:none}}
</style></head><body><main>
<h1>Link tes Holiday Program</h1>
<p>Halaman untuk coach. Anak membuka link pre-test atau post-test sesuai materinya.</p>
<table>{rows}</table>
</main></body></html>
""", encoding="utf-8")
print("selesai:", ", ".join(s for _, _, s in MATERI))
