# Drafts the wizard player's sheet (art/wiz.png) from Gage's design drawing (art/wizard-design.png): his front, back and
# side views as drawn, the diagonals turned from them, and every frame (walk, casting, sword out, swings) built from his pixels.
#   python3 tools/art/draft-wizard.py
# It is a one-time draft: once the sheet is edited by hand, the sheet is the player. Running it again overwrites hand edits.
# Painted only in key colours (art/README.md); the game lights it (src/player/wizard.js). Rows E, SE, S, SW, W, NW, N, NE
# (the game's eight facings in order), columns as COLS below; a swatch strip of the key runs under the last row.
import math,os
from PIL import Image
root=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
# key colours: one per material and tone (lit top / shadowed side at full light); must match WZ_RAMP in src/player/wizard.js
KEY={'K':'#000000','C':'#3a5e83','c':'#193441','L':'#7c533e','l':'#4e3022','B':'#c7acef','b':'#806bb8','E':'#655496','e':'#382f56',
     'S':'#bcbcbc','s':'#787878','O':'#d06a50'}
rgb=lambda h:tuple(int(h[i:i+2],16) for i in (1,3,5))
SRC={'K':(0,0,0),'C':(58,94,131),'c':(25,52,65),'L':(124,83,62),'B':(199,172,239),'b':(128,107,184),'F':(136,115,187),
     'E':(101,84,150),'e':(56,47,86),'O':(208,106,80),'.':(255,255,255)}
im=Image.open(os.path.join(root,'art','wizard-design.png')).convert('RGBA')
def code(p):
    if p[3]<128:return '.'
    k=min(SRC,key=lambda k:sum((a-b)**2 for a,b in zip(SRC[k],p[:3])))
    return 'b' if k=='F' else k   # the nose and the beard's shade are one tone
def grab(x0,y0):return [[code(im.getpixel((x,y))) for x in range(x0,x0+32)] for y in range(y0,y0+31)]
# his views (32 x 31, feet on the last row): the front, the side ones and the back holding the torch
BASE={'S':grab(37,79),'E':grab(70,79),'W':grab(4,79),'N':grab(36,44)}
# per view: the torch (its ball and shaft) inside this box (x0,y0,x1,y1), the split between the boots (front/back views),
# which way is forward, the hand's grip, and where the torch rides on the pack with the sword out (ball centre, mirrored, behind him)
# casting: the torch held out (2 then 3 px forward) and the other hand raised toward it to send the magic out (hand at each frame)
CAST={'S':[(21,20),(24,15)],'E':[(22,19),(25,16)],'W':[(9,19),(6,16)],'N':[(7,17),(5,12)]}
VIEW={'S':dict(tb=(25,11,31,18),split=15,fwd=(1,1),grip=(26,20),hold=((2,9),0,1)),
      'E':dict(tb=(25,14,31,19),fwd=(1,0),grip=(24,18),hand=1,hold=((2,8),0,1)),
      'W':dict(tb=(0,14,6,20),fwd=(-1,0),grip=(7,18),hand=1,hold=((29,8),0,1)),
      'N':dict(tb=(0,11,5,18),split=16,fwd=(0,-1),grip=(3,19),hold=((26,9),1,0))}
CW,CH,OX,OY=64,56,16,20          # cell size; where the 32 x 31 view sits in it (feet on row 50)
COLS=['idle']+['walk%d'%i for i in range(8)]+['cast0','cast1','sword']+['swalk%d'%i for i in range(8)]+['swing%d'%i for i in range(5)]
LIFT=[0,1,2,1,0,0,0,0]           # a foot's lift through the walk (the other foot half a cycle later)
BOB=[0,1,1,1,0,1,1,1]            # up a pixel while a foot swings
SCIS=[2,1,0,-1,-2,-1,0,1]        # side on, the legs scissor
# the sword: idle angle (screen degrees, 0 right, -90 up) and the five swing frames (hand offset, angle, length factor)
SWD={'S':dict(idle=-60,sw=[(-3,-5,-120,1),(-1,-8,-95,1),(0,-2,80,.6),(-4,0,160,.9),(-5,1,172,1)]),
     'E':dict(idle=-112,sw=[(-2,-5,-135,1),(-1,-7,-100,1),(3,-3,-10,1),(4,0,30,1),(3,1,55,1)]),
     'N':dict(idle=-100,sw=[(2,-2,10,1),(1,-5,-40,1),(0,-7,-90,.6),(-2,-4,-140,1),(-3,-2,-170,1)])}
SWD['W']=dict(idle=180-SWD['E']['idle'],sw=[(-dx,dy,180-a,f) for dx,dy,a,f in SWD['E']['sw']])
BLADE=12

def copy(g):return [r[:] for r in g]
def torch_px(v,g):
    x0,y0,x1,y1=VIEW[v]['tb'];return [(x,y,g[y][x]) for y in range(y0,y1+1) for x in range(x0,x1+1) if g[y][x] in 'Oc']
def body_of(v,g):
    b=copy(g)
    for x,y,_ in torch_px(v,g):b[y][x]='.'
    return b
def turn(g,q,rows=(3,28),lo=2,hi=24):
    """the diagonals: everything inside the outline slides q px (the face turns), the outline stays"""
    out=copy(g)
    for y in range(*rows):
        xs=[x for x in range(lo,hi+1) if g[y][x]!='.']
        if not xs:continue
        l,r=xs[0]+2,xs[-1]-2
        for x in range(l,r+1):
            s=x-q;out[y][x]=g[y][s] if l<=s<=r else 'C'
    return out
def mirror(g):return [r[::-1] for r in g]

def put(cell,x,y,c):
    if 0<=x<CW and 0<=y<CH and c!='.':cell[y][x]=c
def stamp(cell,px,dx,dy,flip=False,ring=False,cx=0):
    pts=[((cx-x) if flip else x,y,c) for x,y,c in px]  # cx: twice the mirror line
    for x,y,c in pts:put(cell,x+dx+OX,y+dy+OY,c)
    if ring:
        cs=[(x,y) for x,y,c in pts if c=='c'];yb=max(y for x,y in cs)-1;xs=[x for x,y in cs if y==yb]
        for x in range(min(xs)-1,max(xs)+2):put(cell,x+dx+OX,yb+dy+OY,'K')
def shaft(cell,px,dx,dy):
    """the torch moved off the hand: its shaft is drawn out along the way, so it stays one piece"""
    n=max(abs(dx),abs(dy))
    for i in range(n):
        ex,ey=round(dx*i/n),round(dy*i/n)
        for x,y,c in px:
            if c=='c':put(cell,x+ex+OX,y+ey+OY,c)
def body(cell,b,bob,lean,split,lifts,scis):
    # the boots (the last two rows), lifted or scissored, then the body over them, bobbing and leaning
    for half in (0,1):
        for y in (29,30):
            for x in range(32):
                c=b[y][x]
                if c=='.':continue
                if split is not None:
                    if (x<split)!=(half==0):continue
                    put(cell,x+OX,y-lifts[half]+OY,c)
                else:
                    s=scis if half else -scis
                    put(cell,x+s+OX,y-lifts[half]+OY,c)
    for y in range(29):
        for x in range(32):
            c=b[y][x]
            if c=='.':continue
            ly=y-bob if y<28 else y
            lx=x+(lean if y<21 else 0)
            put(cell,lx+OX,ly+OY,c)
            if bob and y==28:put(cell,lx+OX,27+OY,c)
def blade(cell,hx,hy,ang,f):
    a=math.radians(ang);ca,sa=math.cos(a),math.sin(a);L=max(4,round(BLADE*f));pts={}
    nx,ny=-sa,ca
    for k2 in range(-4,2*L+1):
        k=k2/2;x,y=round(hx+ca*k),round(hy+sa*k)
        if k<0:pts[(x,y)]='l'
        elif k<1:pts[(x,y)]='L'
        else:
            pts[(x,y)]='S' if k<L-.5 else 's'
            if 1.5<=k<L-2:
                ox,oy=(1,0) if abs(sa)>abs(ca)*.6 else (0,1)
                pts.setdefault((x+ox,y+oy),'s')
    gx,gy=hx+ca*1.2,hy+sa*1.2
    for q in (-2,-1,1,2):pts[(round(gx+nx*q),round(gy+ny*q))]='s'
    for (x,y) in list(pts):
        for ex,ey in ((1,0),(-1,0),(0,1),(0,-1)):
            if (x+ex,y+ey) not in pts:put(cell,x+ex+OX,y+ey+OY,'K')
    for (x,y),c in pts.items():put(cell,x+OX,y+OY,c)
def hand(cell,x,y):
    for yy in range(y-1,y+3):
        for xx in range(x-1,x+3):put(cell,xx+OX,yy+OY,'K')
    for yy in (y,y+1):
        for xx in (x,x+1):put(cell,xx+OX,yy+OY,'L')

def frame(v,g,col,mir=False,q=0):
    V=VIEW[v];cell=[['.']*CW for _ in range(CH)];tp=torch_px(v,g);b=body_of(v,g);sw=None;bob=lean=0;lifts=[0,0];scis=0
    if q:b=turn(b,q)
    if col.startswith('walk') or col.startswith('swalk'):
        f=int(col[-1]);bob=BOB[f]
        if V.get('split') is not None:lifts=[LIFT[f],LIFT[(f+4)%8]]
        else:scis=SCIS[f];lifts=[LIFT[f],LIFT[(f+4)%8]]
    fx,fy=V['fwd']
    if col in('cast0','cast1'):k=2 if col=='cast0' else 3;lean=fx if v in 'EW' else 0;tdx,tdy=k*fx,k*fy
    else:tdx=tdy=0
    sword=col.startswith('s') and col!='swalk' and (col=='sword' or col.startswith('swalk') or col.startswith('swing'))
    if col.startswith('swing'):
        i=int(col[-1]);dx,dy,ang,fl=SWD[v]['sw'][i];lean=(-fx if i<2 else fx) if v in 'EW' else 0;sw=(V['grip'][0]+dx+lean,V['grip'][1]+dy-bob,ang,fl)
    elif sword:sw=(V['grip'][0],V['grip'][1]-bob,SWD[v]['idle'],1)
    back=sword and v=='N' and sw[2]<-60  # cut away from us: the blade goes behind his head
    if sword:
        (hx,hy),flip,behind=V['hold'];bx=sum(x for x,y,c in tp if c=='O')/max(1,sum(1 for x,y,c in tp if c=='O'))
        by=sum(y for x,y,c in tp if c=='O')/max(1,sum(1 for x,y,c in tp if c=='O'));cx=round(2*bx) if flip else 0
        ddx=round(hx-(cx-bx if flip else bx));ddy=round(hy-by)-bob
        if behind:stamp(cell,tp,ddx,ddy,flip,True,cx)
    if back:blade(cell,*sw)
    body(cell,b,bob,lean,V.get('split'),lifts,scis)
    if sword:
        if not behind:stamp(cell,tp,ddx,ddy,flip,True,cx)
        if V.get('hand'):hand(cell,sw[0],sw[1])
        if not back:blade(cell,*sw)
    else:
        tb=[(x+lean,y-bob,c) for x,y,c in tp]
        shaft(cell,tb,tdx,tdy);stamp(cell,tb,tdx,tdy)
        if col.startswith('cast'):hx,hy=CAST[v][int(col[-1])];hand(cell,hx+lean+q,hy)
    if mir:cell=[r[::-1] for r in cell]
    return cell

ROWS=[('E','E',0,0),('S','SE',0,1),('S','S',0,0),('S','SW',1,1),('W','W',0,0),('N','NW',1,-1),('N','N',0,0),('N','NE',0,-1)]
sheet=Image.new('RGBA',(CW*len(COLS),CH*len(ROWS)+12),(0,0,0,0));P=sheet.load()
for r,(v,name,mir,q) in enumerate(ROWS):
    g=BASE[v]
    for ci,col in enumerate(COLS):
        cell=frame(v,g,col,False,q)
        if mir:cell=[row[::-1] for row in cell]
        for y in range(CH):
            for x in range(CW):
                c=cell[y][x]
                if c!='.':P[ci*CW+x,r*CH+y]=rgb(KEY[c])+(255,)
for i,k in enumerate(KEY):
    for y in range(CH*len(ROWS)+2,CH*len(ROWS)+10):
        for x in range(i*10+2,i*10+10):P[x,y]=rgb(KEY[k])+(255,)
sheet.save(os.path.join(root,'art','wiz.png'))
print('art/wiz.png',sheet.size,len(ROWS),'rows x',len(COLS),'columns:',' '.join(COLS))
