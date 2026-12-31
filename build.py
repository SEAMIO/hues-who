from pathlib import Path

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
