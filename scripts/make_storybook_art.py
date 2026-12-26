"""Original watercolor-style art for TaskFlow. Run from the project root (needs Pillow)."""
import math, random
from PIL import Image, ImageDraw, ImageFilter, ImageChops

SAGE, MOSS, DEEP, CLAY, GOLD, BROWN, ROSE, CREAM, BLUE = '#8FA27C', '#6F8A5E', '#4B664C', '#B8795D', '#C5A66A', '#79634D', '#C9928C', '#F3EBDA', '#8FAFB0'

def rgba(h, a): return tuple(bytes.fromhex(h[1:])) + (a,)

def wash(im, pts, color, alpha=70, wobble=6, passes=3):
    """Layered translucent shapes with ragged edges and a pooled-pigment rim."""
    dense = []
    for i, (x, y) in enumerate(pts):
        nx, ny = pts[(i + 1) % len(pts)]
        dense += [(x + (nx - x) * t / 6, y + (ny - y) * t / 6) for t in range(6)]
    for _ in range(passes):
        layer = Image.new('RGBA', im.size)
        d = ImageDraw.Draw(layer)
        p = [(x + random.uniform(-wobble, wobble), y + random.uniform(-wobble, wobble)) for x, y in dense]
        d.polygon(p, fill=rgba(color, alpha))
        d.line(p + p[:1], fill=rgba(color, min(255, alpha + 35)), width=2)
        im.alpha_composite(layer.filter(ImageFilter.GaussianBlur(1.2)))

def oval(cx, cy, rx, ry, angle=0, n=14):
    c, s = math.cos(angle), math.sin(angle)
    return [(cx + rx * math.cos(t) * c - ry * math.sin(t) * s, cy + rx * math.cos(t) * s + ry * math.sin(t) * c)
            for t in (i * 2 * math.pi / n for i in range(n))]

def blob(im, cx, cy, rx, ry, color, alpha=70, angle=0): wash(im, oval(cx, cy, rx, ry, angle), color, alpha, max(1, rx * .08))

def stem(im, pts, color=DEEP, width=4):
    ImageDraw.Draw(im).line(pts, fill=rgba(color, 215), width=width, joint='curve')

def leaf(im, x, y, angle, length, color=MOSS):
    cx, cy = x + math.cos(angle) * length / 2, y + math.sin(angle) * length / 2
    blob(im, cx, cy, length / 2, length / 5, color, 80, angle)
    stem(im, [(x, y), (cx + math.cos(angle) * length * .3, cy + math.sin(angle) * length * .3)], DEEP, 2)

def flower(im, x, y, r, color, centre=GOLD, petals=5):
    for i in range(petals):
        a = i * 2 * math.pi / petals - math.pi / 2
        blob(im, x + math.cos(a) * r * .6, y + math.sin(a) * r * .6, r * .55, r * .36, color, 80, a)
    blob(im, x, y, r * .25, r * .25, centre, 150)

def save(path, im):
    grain = Image.effect_noise(im.size, 38).point(lambda v: min(255, 150 + v))
    im.putalpha(ImageChops.multiply(im.getchannel('A'), grain))
    im.save(path, optimize=True)

def icon(name, draw):
    random.seed(name)
    im = Image.new('RGBA', (256, 256))
    draw(im)
    save(f'assets/art/{name}.png', im)

def soil(im): blob(im, 128, 220, 90, 22, BROWN, 85)
def plant(im, height, leaves, bloom=False):
    soil(im)
    top = 216 - height
    stem(im, [(128, 216), (122, 216 - height // 2), (130, top)])
    for i in range(leaves):
        leaf(im, 126, 205 - i * height // (leaves + 1), -.5 if i % 2 else math.pi + .5, 58, (MOSS, SAGE)[i % 2])
    if bloom: flower(im, 130, top, 38, ROSE)

def butterfly(im):
    for s in (-1, 1):
        blob(im, 128 + s * 52, 100, 54, 40, CLAY, 80, s * -.4)
        blob(im, 128 + s * 38, 162, 36, 30, GOLD, 80, s * .5)
        stem(im, [(128, 92), (128 + s * 26, 46)], BROWN, 3)
    blob(im, 128, 132, 9, 56, BROWN, 150)

def mushroom(im):
    soil(im)
    for x, y, r in ((108, 130, 66), (178, 172, 40)):
        blob(im, x, y + r * .8, r * .25, r * .65, CREAM, 190)
        wash(im, [(x - r, y + 8), (x - r * .7, y - r * .5), (x, y - r * .75), (x + r * .7, y - r * .5), (x + r, y + 8), (x, y + 18)], CLAY, 90, 4)
        for dx, dy in ((-.4, -.2), (.15, -.45), (.45, -.1)): blob(im, x + r * dx, y + r * dy, 6, 5, CREAM, 190)

def tree_art(im):
    stem(im, [(128, 232), (125, 150), (130, 110)], BROWN, 16)
    for x, y, r in ((128, 80, 62), (80, 118, 48), (178, 114, 50), (130, 130, 46)):
        blob(im, x, y, r, r * .8, random.choice([SAGE, MOSS]), 75)
    for _ in range(16): leaf(im, random.randint(55, 200), random.randint(50, 150), random.uniform(-3, 3), 26, DEEP)

def tulips(im):
    soil(im)
    for x, top, c in ((80, 96, ROSE), (132, 62, CLAY), (184, 108, ROSE)):
        stem(im, [(x, 214), (x, top)])
        leaf(im, x, 210, -1.9, 76)
        for dx, a in ((-16, -.3), (16, .3), (0, 0)): blob(im, x + dx, top - 12, 15, 32, c, 75, a)

def sunflowers(im):
    soil(im)
    for x, y, r in ((95, 92, 52), (176, 130, 38)):
        stem(im, [(x, 214), (x, y)])
        leaf(im, x, 180, -.5, 54)
        flower(im, x, y, r, GOLD, BROWN, 11)

def golden(im):
    for a in (-2.6, -.5, 2.5, .6): leaf(im, 128, 132, a, 112, SAGE)
    flower(im, 128, 118, 66, GOLD, CLAY, 8)

icon('stage0', lambda im: (soil(im), blob(im, 128, 205, 16, 22, BROWN, 140, .4)))
icon('stage1', lambda im: plant(im, 70, 2))
icon('stage2', lambda im: plant(im, 130, 4))
icon('stage3', lambda im: plant(im, 160, 5, True))
icon('stage4', tree_art)
for name, fn in (('tree', tree_art), ('tulip', tulips), ('mushroom', mushroom), ('sunflower', sunflowers), ('butterfly', butterfly), ('goldenBloom', golden)):
    icon(name, fn)

# ---- the cottage garden, in layers that stack in the app ----
W, H = 768, 576
def layer(name, draw):
    random.seed(name)
    im = Image.new('RGBA', (W, H))
    draw(im)
    save(f'assets/garden/{name}.png', im)

def paste_icon(im, name, x, y, size):
    im.alpha_composite(Image.open(f'assets/art/{name}.png').resize((size, size), Image.LANCZOS), (x, y))

def base(im):
    ImageDraw.Draw(im).rectangle([0, 0, W, H], fill=rgba('#EFE7D2', 255))
    blob(im, 380, 90, 460, 150, BLUE, 30)
    for x in range(0, W + 60, 80):
        blob(im, x, 250 + random.randint(-35, 25), 85, 95, random.choice([SAGE, MOSS, '#A7B394']), 55)
    wash(im, [(-20, 370), (200, 345), (470, 362), (790, 340), (790, 600), (-20, 600)], '#A9B27C', 90, 9)
    wash(im, [(362, 430), (406, 430), (470, 600), (300, 600)], '#D9C49A', 110, 7)
    wash(im, [(268, 250), (500, 250), (500, 436), (268, 436)], '#FBF4E2', 170, 3)
    wash(im, [(228, 268), (384, 118), (540, 268)], CLAY, 100, 5)
    wash(im, [(420, 130), (450, 130), (450, 205), (420, 180)], BROWN, 110, 2)
    wash(im, [(358, 436), (358, 360), (372, 342), (396, 342), (410, 360), (410, 436)], BROWN, 130, 2)
    for x in (294, 432):
        wash(im, oval(x + 20, 336, 24, 30), GOLD, 100, 2)
        stem(im, [(x + 20, 308), (x + 20, 364)], BROWN, 3); stem(im, [(x - 3, 336), (x + 43, 336)], BROWN, 3)
        for i in range(5): flower(im, x + i * 11 - 2, 374 + random.randint(-4, 4), 9, random.choice([ROSE, CREAM, CLAY]))
    for x, y in [(268 + random.randint(-8, 14), y) for y in range(260, 440, 17)] + [(x, 264 - min(x - 232, 532 - x) * .95) for x in range(250, 525, 26)]:
        leaf(im, x, y, random.uniform(0, 6), 30, random.choice([MOSS, DEEP, SAGE]))
    for x in (300, 470):
        blob(im, x, 430, 36, 24, MOSS, 80); blob(im, x, 452, 18, 15, CLAY, 140)
    for _ in range(240):
        x, y = random.randrange(W), random.randrange(380, H)
        stem(im, [(x, y), (x + random.randint(-5, 5), y - random.randint(6, 15))], random.choice([MOSS, DEEP, SAGE]), 2)

def fence(im):
    for a, b in ((0, 270), (505, 768)):
        for y in (448, 474): stem(im, [(a, y), (b, y)], BROWN, 7)
        for x in range(a + 14, b, 38): wash(im, [(x, 432), (x + 7, 420), (x + 14, 432), (x + 14, 498), (x, 498)], '#A98A67', 130, 2)

def pond(im):
    blob(im, 610, 515, 122, 44, '#A59C84', 90); blob(im, 610, 512, 102, 33, BLUE, 110)
    for x, y in ((565, 510), (645, 522)): blob(im, x, y, 22, 9, MOSS, 110); flower(im, x + 4, y - 6, 10, ROSE)

def lantern(im):
    for x in (322, 452):
        stem(im, [(x, 540), (x, 462)], BROWN, 6); blob(im, x, 448, 27, 30, GOLD, 40); blob(im, x, 449, 11, 15, GOLD, 180)

layer('base', base); layer('fence', fence); layer('pond', pond); layer('lantern', lantern)
layer('tree', lambda im: paste_icon(im, 'tree', -35, 100, 330))
layer('tulip', lambda im: [paste_icon(im, 'tulip', x, 440 + random.randint(-12, 12), 105) for x in (10, 75, 145)])
layer('sunflower', lambda im: [paste_icon(im, 'sunflower', x, 285, 150) for x in (545, 640)])
layer('mushroom', lambda im: paste_icon(im, 'mushroom', 215, 460, 105))
layer('butterfly', lambda im: [paste_icon(im, 'butterfly', x, y, s) for x, y, s in ((180, 220, 62), (560, 180, 52), (500, 420, 42))])
