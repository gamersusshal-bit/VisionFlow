# Rebuild the 720x1280 watermark overlay at /mnt/files/jj/wm.png (Composio workbench).
# Diagonal tiled "VISION FLOW" (low alpha) + bottom panel with the AI-sample disclosure.
import os
from PIL import Image, ImageDraw, ImageFont


def _font(size):
    for p in ['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',
              '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf']:
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def make_watermark(path='/mnt/files/jj/wm.png', w=720, h=1280):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    tile = Image.new('RGBA', (w * 2, h * 2), (0, 0, 0, 0))
    d = ImageDraw.Draw(tile)
    f = _font(44)
    for y in range(0, h * 2, 170):
        for x in range(-200 + (y // 170 % 2) * 180, w * 2, 420):
            d.text((x, y), 'VISION FLOW', font=f, fill=(255, 255, 255, 46))
    tile = tile.rotate(30, resample=Image.BICUBIC)
    left, top = (tile.width - w) // 2, (tile.height - h) // 2
    img = tile.crop((left, top, left + w, top + h))
    d = ImageDraw.Draw(img)
    d.rectangle([0, h - 130, w, h], fill=(0, 0, 0, 150))
    d.text((w // 2, h - 92), 'VISION FLOW · @visionflow.blr', font=_font(30), fill=(255, 255, 255, 235), anchor='mm')
    d.text((w // 2, h - 48), 'AI-generated concept sample · not for publishing', font=_font(22),
           fill=(255, 255, 255, 210), anchor='mm')
    img.save(path)
    return path


if __name__ == '__main__' or 'run_composio_tool' in globals():
    make_watermark() if not os.path.exists('/mnt/files/jj/wm.png') else None
