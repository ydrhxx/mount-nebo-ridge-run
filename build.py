"""Bundle the offline game. Run with --test-page to add a browser test page."""
from pathlib import Path
import argparse

root = Path(__file__).resolve().parent
modules = [
    "route-core", "engine", "scene", "car", "physics", "display",
    "route-map", "basic", "route-ui", "main",
]


def read(path):
    return (root / path).read_text(encoding="utf-8-sig")


def build():
    html = read("src/base.html").replace("__PATH__", read("maps/path.json"))
    css = read("src/route.css")
    js = "\n".join(read(f"src/{name}.js") for name in modules)
    html = html.replace("</style>", css + "\n</style>")
    html = html.replace("__CODE__", js).replace("__DATA__", read("maps/mount-nebo.geojson"))
    return html


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--test-page", action="store_true")
    args = parser.parse_args()
    page = build()
    # Preserve the distributed HTML bytes on every platform.
    (root / "index.html").write_bytes(page.replace("\n", "\r\n").encode("utf-8"))
    print("Built index.html")
    if args.test_page:
        tests = read("tests/browser.js").replace("</script", r"<\/script")
        qa = page.replace("</body>", "<script>" + tests + "</script></body>")
        (root / "browser-tests.html").write_bytes(qa.encode("utf-8"))
        print("Built browser-tests.html")
