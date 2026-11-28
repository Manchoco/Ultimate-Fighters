"""Construit l'atlas d'effets visuels du jeu à partir du « Particle Pack » de Kenney (CC0).
Usage : python3 -I tools/fx_atlas.py "<dossier PNG (Black background) du pack>"
Sortie : public/assets/fx/fx.webp + fx.json (format atlas JSON de Phaser).
Les textures sont blanches : le jeu les teinte à la couleur de chaque combattant."""
import json, sys, os
from PIL import Image

SRC = sys.argv[1]
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'assets', 'fx')
SIZE = 128
# nom dans le jeu  <-  fichier du pack
PICK = {
    'star': 'star_06', 'starHeavy': 'star_08', 'starBurst': 'star_09', 'ring': 'circle_02', 'splash': 'scorch_01',
    'streak': 'trace_06', 'slash': 'slash_03', 'smoke': 'smoke_04', 'cloud': 'smoke_07', 'electric': 'spark_02',
    'flame': 'flame_05', 'halo': 'light_01', 'glint': 'magic_05', 'dot': 'circle_05', 'debris': 'dirt_01',
}
COLS = 4
os.makedirs(OUT, exist_ok=True)
rows = (len(PICK) + COLS - 1) // COLS
sheet = Image.new('RGBA', (COLS * SIZE, rows * SIZE), (0, 0, 0, 0))
frames = {}
for i, (key, name) in enumerate(PICK.items()):
    # version « fond noir » : la luminosité devient la transparence, la couleur devient blanc pur
    # (le jeu teinte ensuite l'effet), puis on recadre sur le dessin pour qu'il remplisse sa case
    lum = Image.open(os.path.join(SRC, name + '.png')).convert('L')
    lum = lum.point(lambda v: min(255, int((v / 255) ** 0.8 * 255 * 1.15)))  # un peu plus dense
    bbox = lum.point(lambda v: 255 if v > 12 else 0).getbbox() or (0, 0, lum.width, lum.height)
    w, h = bbox[2] - bbox[0], bbox[3] - bbox[1]; side = int(max(w, h) * 1.06)
    cx, cy = (bbox[0] + bbox[2]) // 2, (bbox[1] + bbox[3]) // 2
    sq = Image.new('L', (side, side), 0); sq.paste(lum.crop(bbox), ((side - w) // 2, (side - h) // 2))
    a = sq.resize((SIZE, SIZE), Image.LANCZOS)
    im = Image.merge('RGBA', (Image.new('L', a.size, 255),) * 3 + (a,))
    x, y = (i % COLS) * SIZE, (i // COLS) * SIZE
    sheet.paste(im, (x, y))
    frames[key] = {'frame': {'x': x, 'y': y, 'w': SIZE, 'h': SIZE}, 'rotated': False, 'trimmed': False,
                   'spriteSourceSize': {'x': 0, 'y': 0, 'w': SIZE, 'h': SIZE}, 'sourceSize': {'w': SIZE, 'h': SIZE}}
sheet.save(os.path.join(OUT, 'fx.webp'), 'WEBP', quality=85, method=6)
json.dump({'frames': frames, 'meta': {'image': 'fx.webp', 'size': {'w': sheet.width, 'h': sheet.height}, 'scale': '1',
           'source': 'Kenney Particle Pack (CC0) — kenney.nl'}}, open(os.path.join(OUT, 'fx.json'), 'w'), indent=1)
print('atlas', sheet.size, os.path.getsize(os.path.join(OUT, 'fx.webp')), 'octets')
