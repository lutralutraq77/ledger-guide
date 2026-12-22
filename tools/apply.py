"""Put retaken screenshots into the guide.

    python3 apply.py shots shots-light                    # every screen that was taken
    python3 apply.py shots shots-light listings,review    # only some

Saves each screen's dark and light picture in ../images, in three widths, and
rewrites its picture size, callout boxes and legend in ../index.html from
shots/marks.json. The screen's <figure class="shot"> and its legend must already
be in index.html.
"""
import html
import json
import re
import sys
from pathlib import Path

from PIL import Image

WIDTHS = {'': 2560, '-1600': 1600, '-800': 800}

dark, light = Path(sys.argv[1]), Path(sys.argv[2])
only = sys.argv[3].split(',') if len(sys.argv) > 3 else None
guide = Path(__file__).resolve().parent.parent
page = guide / 'index.html'
text = page.read_text(encoding='utf8')


def callouts(name, marks, height):
    """The boxes and numbers over the picture, and the legend under it."""
    boxes, lines = [], []
    # The number sits just outside its box, so it doesn't cover a small button.
    left, up = 1.1, 1.1 * 1280 / height
    for i, m in enumerate(marks):
        key, number = f'{name}-{i}', i + 1
        # Keep the number inside the picture when its box touches an edge.
        x, y = max(m['x'] - left, 1.6), max(m['y'] - up, 1.6 * 1280 / height)
        boxes.append(
            f'<span class="hl" data-m="{key}" style="left:{m["x"]:.2f}%;top:{m["y"]:.2f}%;'
            f'width:{m["w"]:.2f}%;height:{m["h"]:.2f}%"></span>'
            f'<span class="mk" data-m="{key}" style="left:{x:.2f}%;top:{y:.2f}%">{number}</span>')
        lines.append(
            f'<li><button data-m="{key}"><span class="b">{number}</span>'
            f'<span>{html.escape(m["text"], quote=False)}</span></button></li>')
    return ''.join(boxes), ''.join(lines)


for name, shot in json.loads((dark / 'marks.json').read_text(encoding='utf8')).items():
    if only and name not in only:
        continue
    figure = re.compile(
        rf'(<figure class="shot"><img class="dk" src="images/{name}-1600\.webp"[^>]*>'
        rf'<img class="lt"[^>]*>).*?(</figure><ol class="legend">).*?(</ol>)')
    if len(figure.findall(text)) != 1:
        sys.exit(f'{name}: index.html needs exactly one figure for this screen')
    boxes, lines = callouts(name, shot['marks'], shot['h'])
    text = figure.sub(
        lambda f: re.sub(r'height="\d+"', f'height="{shot["h"]}"', f[1]) + boxes + f[2] + lines + f[3],
        text)
    for folder, theme in ((dark, ''), (light, '-light')):
        picture = Image.open(folder / f'{name}.png').convert('RGB')
        for size, width in WIDTHS.items():
            height = round(picture.height * width / picture.width)
            picture.resize((width, height), Image.LANCZOS).save(
                guide / 'images' / f'{name}{theme}{size}.webp', quality=80, method=6)
    print(name, 'updated')
page.write_text(text, encoding='utf8')
