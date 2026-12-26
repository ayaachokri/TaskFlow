"""Original TaskFlow garden art. Run from the project root: python scripts/make_garden_art.py (needs Pillow)."""
import random
from PIL import Image, ImageDraw
W,H,S=192,144,5
rgb=lambda h:tuple(bytes.fromhex(h))+(255,)
LEAF=['1f3d34','2f5a43','47774d','6a975a','95b86c']
def layer():
    im=Image.new('RGBA',(W,H));return im,ImageDraw.Draw(im)
def R(d,x,y,w,h,c): d.rectangle([x,y,x+w-1,y+h-1],fill=rgb(c))
def bush(d,cx,cy,rx,ry,tones=LEAF):
    """Leaf clusters, lit from the upper left."""
    for _ in range(int(rx*ry*.55)):
        x,y=random.uniform(-1,1),random.uniform(-1,1)
        if x*x+y*y>1: continue
        i=min(4,max(0,int(2.2-(x*.9+y*1.6)+random.random()-.5)))
        px,py=int(cx+x*rx),int(cy+y*ry)
        R(d,px,py,3,2,tones[i]);R(d,px+1,py-1,1,1,tones[i])
def flower(d,x,y,c):
    R(d,x,y,1,4,'2f5a43');R(d,x-1,y-1,3,1,c);R(d,x,y-2,1,3,c);R(d,x,y-1,1,1,'f2d27a')
def save(name,im): im.resize((W*S,H*S),Image.NEAREST).save(f'assets/garden/{name}.png',optimize=True)

random.seed(7)
im,d=layer()
R(d,0,0,W,H,'3f7d6e')
for x in range(8,W,26): bush(d,x,40+random.randint(-12,8),22,20,['1f4a45','28584e','336a58','427c62','599270'])
for x in range(2,W,17): bush(d,x,86+random.randint(-7,4),16,14,['28584e','336a58','427c62','599270','74a878'])
R(d,0,92,W,52,'6f9550')
for _ in range(900):
    R(d,random.randrange(W),random.randrange(93,H),1,random.choice([1,2]),random.choice(['86ab5c','5c8246','9dbb68']))
for y in range(108,H,7):                      # stepping stones
    for x in range(-1,2): R(d,90+x*9+random.randint(-2,2),y+random.randint(-1,1),8,5,random.choice(['c6a579','b59069','d4b98d']))
R(d,58,62,76,46,'eadfce');R(d,58,62,76,4,'b9a6ac');R(d,124,62,10,46,'c9b8bd')
for x in (58,95,132): R(d,x,62,2,46,'6b4033')
R(d,86,82,20,26,'6b4033');R(d,88,84,16,24,'9a6247');R(d,95,84,1,24,'6b4033');R(d,100,96,2,2,'f2d27a')
for x in (65,111):
    R(d,x,76,16,15,'6b4033');R(d,x+2,78,12,11,'f5c96b');R(d,x+7,78,2,11,'6b4033');R(d,x+2,83,12,1,'6b4033');R(d,x-2,91,20,3,'8a5a3c')
    for i in range(x-1,x+18,4): flower(d,i,89,random.choice(['d98ca0','e9e2c8','c97b5a']))
R(d,120,22,9,20,'8d6a62');R(d,118,21,13,3,'b08a78')
d.polygon([(46,66),(96,24),(146,66)],fill=rgb('6b4033'))
d.polygon([(52,63),(96,27),(140,63)],fill=rgb('47774d'))
for _ in range(620):                          # moss thatch
    y=random.randrange(29,66);half=int((y-27)*1.2)
    if half<2: continue
    x=96+random.randint(-half,half)
    R(d,x,y,2,random.choice([2,3,4]),random.choice(LEAF[2:] if x<96 else LEAF[1:4]))
R(d,89,44,14,13,'6b4033');R(d,91,46,10,9,'f5c96b');R(d,95,46,1,9,'6b4033')
for x in (60,132):                            # climbing vines
    for y in range(66,106,4): bush(d,x+random.randint(-2,2),y,4,4)
for x,y in ((52,107),(78,108),(114,108),(140,107)): bush(d,x,y,9,6)
for x in (72,116): R(d,x,108,9,3,'d08a62');R(d,x+1,111,7,6,'a9603f');bush(d,x+4,104,6,5)
save('base',im)

random.seed(11)
def extra(name,draw):
    im,d=layer();draw(d);save(name,im)
def tree(d):
    R(d,22,62,8,48,'5a382c');R(d,23,62,2,48,'8a5a3c')
    for x,y,r in ((26,40,22),(14,58,15),(40,56,15)): bush(d,x,y,r,r*.75)
def tulip(d):
    for x in range(8,62,5): flower(d,x,122+random.randint(-4,5),random.choice(['d98ca0','c97b5a','e9b1bd']))
def sunflower(d):
    for x in (152,164,176,186):
        y=92+random.randint(-4,6);R(d,x,y,1,22,'47774d');R(d,x-4,y+10,4,2,'6a975a')
        R(d,x-3,y-3,7,5,'e8b84a');R(d,x-2,y-4,5,7,'f2d27a');R(d,x-1,y-2,3,3,'6b4033')
def mushroom(d):
    for x,y in ((40,134),(49,138),(33,139)):
        R(d,x,y-3,3,5,'eadfce');R(d,x-3,y-6,9,3,'b8564a');R(d,x-1,y-8,5,2,'b8564a');R(d,x-1,y-6,1,1,'f5ecd8');R(d,x+3,y-7,1,1,'f5ecd8')
def butterfly(d):
    for x,y in ((44,76),(150,68),(128,118)):
        R(d,x-3,y-2,3,4,'e08a3c');R(d,x+1,y-2,3,4,'e08a3c');R(d,x-2,y-1,1,1,'f2d27a');R(d,x+2,y-1,1,1,'f2d27a');R(d,x,y-2,1,5,'3a2a22')
def fence(d):
    for a,b in ((0,70),(122,192)):
        R(d,a,113,b-a,2,'b08358');R(d,a,119,b-a,2,'8a5a3c')
        for x in range(a+2,b,9): R(d,x,108,3,16,'b08358');R(d,x,108,1,16,'d4ab78')
def pond(d):
    d.ellipse([124,119,184,142],fill=rgb('8d8a78'));d.ellipse([128,121,180,139],fill=rgb('4f8f96'))
    for _ in range(18): R(d,random.randrange(136,170),random.randrange(125,136),4,1,'8fc4bd')
    for x,y in ((140,128),(166,133)): R(d,x,y,6,3,'6a975a');R(d,x+2,y-1,2,2,'e9b1bd')
def lantern(d):
    for x in (68,122):
        R(d,x,108,2,18,'4a3328');R(d,x-2,103,6,7,'4a3328');R(d,x-1,104,4,5,'f9d77e')
for f in (tree,tulip,sunflower,mushroom,butterfly,fence,pond,lantern): extra(f.__name__,f)
