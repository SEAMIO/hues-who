from pathlib import Path

from ar import AR

page = Path("page.html").read_text()
for marker, filename in (
    ("CORE", "core.js"),
    ("COMBINATIONS", "combinations.js"),
    ("PRINTS", "prints.js"),
    ("GALLERY_CSS", "gallery.css"),
    ("GALLERY_JS", "gallery.js"),
):
    token = "/*" + marker + "*/"
    assert page.count(token) == 1, token
    page = page.replace(token, Path(filename).read_text())

Path("public/index.html").write_text(page)

for english, arabic in AR:
    assert english in page, "ar.py is out of date: " + english
    page = page.replace(english, arabic)
Path("public/ar").mkdir(exist_ok=True)
Path("public/ar/index.html").write_text(page)
