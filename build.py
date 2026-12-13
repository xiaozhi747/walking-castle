"""Build the self-contained offline game."""
from base64 import b64encode
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent
FILES = {
    "STYLE": "style.css", "LIBRARY": "vendor/three.js", "TRAVEL": "travel.js",
    "HILLS": "hills.js", "DECOR": "decor.js", "FIRE": "fire.js",
    "CABIN": "cabin.js", "MEADOW": "meadow.js", "CITY": "model.js",
    "WORLD": "world.js", "APP": "app.js",
}
MEDIA = {
    "ambience": "ambience.mp3", "day": "day.png",
    "dusk": "dusk.png", "peaks": "ranges.png",
}

def build():
    html = (ROOT / "frame.html").read_text(encoding="utf-8")
    for slot, filename in FILES.items():
        code = (ROOT / filename).read_text(encoding="utf-8")
        html = html.replace(f"/*{slot}*/", code.replace("</script", r"<\/script"))
    encoded = {
        key: b64encode((ROOT / "assets" / filename).read_bytes()).decode("ascii")
        for key, filename in MEDIA.items()
    }
    html = html.replace("/*MEDIAPOOL*/", "const MEDIA=" + json.dumps(encoded) + ";")
    license_text = (ROOT / "vendor/THREE-LICENSE.txt").read_text(encoding="utf-8")
    html = html.replace("</head>", f"<!-- Three.js license\n{license_text}\n-->\n</head>")
    output = ROOT / "index.html"
    output.write_text(html, encoding="utf-8")
    print(output.name)

if __name__ == "__main__":
    build()
