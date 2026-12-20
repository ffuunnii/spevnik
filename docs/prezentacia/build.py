"""Builds spevnik-wordpress.html: fragment.html with every img/*.png inlined as WebP.

WordPress's "Vlastné HTML" block can't reference files next to it, so the screenshots go inside
the page as data URLs. Phone shots are scaled to 480 px wide, the projector shot to 1000 px.
Usage: python docs/prezentacia/build.py   (needs Pillow)
"""
import base64
import io
import re
from pathlib import Path

from PIL import Image

HERE = Path(__file__).parent


def webp_data_url(path: Path) -> str:
    image = Image.open(path).convert("RGB")
    width = 1000 if image.width > image.height else 480
    if image.width > width:
        image = image.resize((width, round(image.height * width / image.width)), Image.LANCZOS)
    buffer = io.BytesIO()
    image.save(buffer, "WEBP", quality=74, method=6)
    return "data:image/webp;base64," + base64.b64encode(buffer.getvalue()).decode()


def main() -> None:
    html = (HERE / "fragment.html").read_text(encoding="utf-8")
    cache: dict[str, str] = {}

    def inline(match: re.Match) -> str:
        name = match.group(1)
        if name not in cache:
            cache[name] = webp_data_url(HERE / name)
        return f'src="{cache[name]}"'

    html = re.sub(r'src="(img/[^"]+\.png)"', inline, html)
    out = HERE / "spevnik-wordpress.html"
    out.write_text(html, encoding="utf-8", newline="\n")
    print(f"{out.name}: {len(html) // 1024} KB, {len(cache)} images")


if __name__ == "__main__":
    main()
