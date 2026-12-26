# Drafts the wizard player's sheet (art/wiz.png) from Gage's design drawing (art/wizard-design.png): his front, back and
# side views as drawn, the diagonals turned from them, and the frames moved the way the exterminator moves (src/render/draw-player.js):
# the walk's foot lifts (0,2,3,2), the bob while a foot swings, the cloak's hem swaying and its tatters flicking; casting in a
# planted stance (feet apart, a pixel lower) with the torch held out and the free arm raised behind it, sleeve and all.
# The sword is not in the sheet: it is the exterminator's own blade and swing, drawn by the game; the sword frames carry his body
# with the torch put away in a ring on the side of the pack. The torch stays in his left hand in every facing (no row is mirrored).
#   python3 tools/art/draft-wizard.py   (then draft-wizard-look.py, which adds the looking-up column)
# A draft: once the sheet is edited by hand, the sheet is the player. Running it again overwrites hand edits.
# Painted only in key colours (art/README.md); the game lights it (src/player/wizard.js). Rows E, SE, S, SW, W, NW, N, NE
# (the game's eight facings, P.d8), columns as COLS below; a swatch strip of the key runs under the last row.
import math,os
from PIL import Image
root=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
# key colours (lit / shadowed side at full light), a little darker than the drawing (Gage: too bright in game); WZ_RAMP must match
KEY={'K':'#000000','C':'#2f4d80','c':'#182a4a','L':'#654332','l':'#3f271b','B':'#a890d0','b':'#6b5a9c','E':'#544680','e':'#2e2747',
     'W':'#5e5e66','w':'#3a3a40','O':'#d06a50','T':'#876d49'}
# trial (Dec 22): 5 colours and the flame: black, the cloak's two blues, one lavender, one brown; the other shades fold into them
for _k,_v in (('b','B'),('l','L'),('E','B'),('e','c'),('W','L'),('w','L')):KEY[_k]=KEY[_v]
rgb=lambda h:tuple(int(h[i:i+2],16) for i in (1,3,5))
SRC={'K':(0,0,0),'C':(58,94,131),'c':(25,52,65),'L':(124,83,62),'B':(199,172,239),'b':(128,107,184),'F':(136,115,187),
     'E':(101,84,150),'T':(165,133,89),'t':(206,175,130),'e':(56,47,86),'O':(208,106,80),'.':(255,255,255)}
im=Image.open(os.path.join(root,'art','wizard-design.png')).convert('RGBA')
def code(p):
    if p[3]<128:return '.'
    k=min(SRC,key=lambda k:sum((a-b)**2 for a,b in zip(SRC[k],p[:3])))
    return 'b' if k=='F' else 'T' if k=='t' else k   # the nose and the beard's shade are one tone
def grab(x0,y0):return [[code(im.getpixel((x,y))) for x in range(x0,x0+32)] for y in range(y0,y0+31)]
BASE={'S':grab(37,79),'E':grab(70,79),'W':grab(4,79),'N':grab(36,44)}   # 32 x 31, boots on rows 29-30
# per view: tb the torch's box (its ball and handle), hand the torch hand's box, split the column between the boots (front/back),
# fwd which way is forward, hold where the ball rides on the pack with the sword out (ball centre, flipped, behind him),
# arm the free arm when casting: shoulder and hand at the wind-up and at the cast
VIEW={'S':dict(tb=(25,11,31,18),hand=(23,18,28,22),split=15,fwd=(1,1),cpos=[(16,18),(16,21)],hold=((2,9),0,1),arm=[((9,22),(18,20)),((9,21),(21,16))]),
      'E':dict(tb=(25,14,31,19),fwd=(1,0),hold=((2,8),0,1),arm=[((18,16),(21,16)),((18,16),(23,15))]),
      'W':dict(tb=(0,14,6,20),fwd=(-1,0),hold=((29,8),0,1),arm=[((13,16),(10,16)),((13,16),(8,15))]),
      'N':dict(tb=(0,11,5,18),hand=(0,17,5,22),split=16,fwd=(0,-1),cpos=[(16,8),(16,6)],hold=((26,9),1,0),arm=[((13,16),(10,15)),((13,15),(10,12))])}
CW,CH,OX,OY=64,56,16,20          # cell size; where the 32 x 31 view sits in it (boots' soles on row 50)
COLS=['idle']+['walk%d'%i for i in range(8)]+['cast0','cast1','sword']+['swalk%d'%i for i in range(8)]+['cwalk%d'%i for i in range(8)]   # cwalk: casting on the move, the torch held out, the legs walking
LIFT=[0,2,3,2,0,0,0,0]           # the exterminator's foot lift through the walk (the other foot half a cycle later)
BOB=[0,1,1,1,0,1,1,1]            # up a pixel while a foot swings
SCIS=[2,1,0,-1,-2,-1,0,1]        # side on, the legs scissor
TAT=[1,0,-1,0,1,-1,0,0,-1,1]     # the hem's tatters: a pixel longer or shorter, flicking as he walks
HEM=(23,29)                      # the cloak's hem rows (above the boots)
BODY='CcLlBbEeTK'

def copy(g):return [r[:] for r in g]
def inbox(x,y,b):return b[0]<=x<=b[2] and b[1]<=y<=b[3]
def torch_px(V,g):
    px=[(x,y,'O' if g[y][x]=='O' else 'W') for y in range(31) for x in range(32) if inbox(x,y,V['tb']) and g[y][x] in 'Oc']
    if not px and V is VIEW['S']:   # the front is drawn with nothing in his hands: the torch is the back view's, carried across to his left hand's side
        N=VIEW['N'];px=[(x+24,y,c) for x,y,c in torch_px(N,BASE['N'])]
    return px
def hand_px(V,g):
    return [(x,y,g[y][x]) for y in range(31) for x in range(32) if 'hand' in V and inbox(x,y,V['hand']) and g[y][x]=='L']
def erase(g,pts):
    for x,y,_ in pts:g[y][x]='.'
    # what was under them is open now: outline the body where it meets it, drop outline left hanging in the air
    for x,y,_ in pts:
        for dx,dy in ((1,0),(-1,0),(0,1),(0,-1)):
            X,Y=x+dx,y+dy
            if 0<=X<32 and 0<=Y<31 and g[Y][X]=='K' and not any(0<=X+a<32 and 0<=Y+b<31 and g[Y+b][X+a] in BODY[:-1] for a,b in ((1,0),(-1,0),(0,1),(0,-1))):g[Y][X]='.'
    for x,y,_ in pts:
        if g[y][x]=='.' and any(0<=x+a<32 and 0<=y+b<31 and g[y+b][x+a] in BODY[:-1] for a,b in ((1,0),(-1,0),(0,1),(0,-1))):g[y][x]='K'
def turn(g,q,lo=2,hi=24):
    """the diagonals: inside the outline everything slides q px (the face or the pack turns), the outline stays"""
    out=copy(g)
    for y in range(3,29):
        xs=[x for x in range(lo,hi+1) if g[y][x]!='.']
        if not xs:continue
        l,r=xs[0]+2,xs[-1]-2
        for x in range(l,r+1):
            s=x-q;out[y][x]=g[y][s] if l<=s<=r else 'C'
    return out
def hem(g,f,side,back):
    """the exterminator's hem: front and back it sways side to side, side on it trails; the tatters flick (TAT)"""
    sway=round(math.sin(f/8*2*math.pi)*1.6) if not side else round((1 if back else -1)*(1-1.6*math.sin(f/8*2*math.pi)))   # side on: trails behind, and swings forward and back with the stride (smoothly: a flicker every frame read as a stutter)
    out=copy(g)
    for y in range(HEM[0],HEM[1]+1):
        s=sway if y>=HEM[0]+3 else (round(sway/2) if y>=HEM[0]+1 else 0)
        if not s:continue
        row=g[y];out[y]=['.']*32
        for x in range(32):
            if row[x]!='.' and 0<=x+s<32:out[y][x+s]=row[x]
    fl=f*6//8
    for x in range(32):
        ys=[y for y in range(HEM[0],HEM[1]+1) if out[y][x]!='.']
        if not ys:continue
        r=ys[-1];d=TAT[(x+fl*(1 if x&1 else -1))%len(TAT)]
        if out[r][x]!='K':continue
        if d>0 and r+1<=HEM[1] and out[r+1][x]=='.':out[r][x]='c';out[r+1][x]='K'
        elif d<0 and r-1>=HEM[0] and out[r-1][x] in 'Cc':out[r][x]='.';out[r-1][x]='K'
    return out
def put(cell,x,y,c):
    if 0<=x<CW and 0<=y<CH and c!='.':cell[y][x]=c
def stamp(cell,px,dx,dy,flip=False,cx=0):
    for x,y,c in px:put(cell,(cx-x if flip else x)+dx+OX,y+dy+OY,c)
def ring(cell,px,dx,dy,flip,cx):
    hs=[((cx-x if flip else x),y) for x,y,c in px if c=='W']
    yb=max(y for x,y in hs)-1;xs=[x for x,y in hs if y==yb]
    for x in range(min(xs)-1,max(xs)+2):put(cell,x+dx+OX,yb+dy+OY,'K')
def shaft(cell,px,dx,dy):
    n=max(abs(dx),abs(dy))
    for i in range(n):
        for x,y,c in px:
            if c=='W':put(cell,x+round(dx*i/n)+OX,y+round(dy*i/n)+OY,c)
def tube(cell,a,b,w=3,hand=True):
    """a sleeve from a to b: cloth with a black outline, a darker cuff, the hand (2 x 2) out of its end"""
    (x0,y0),(x1,y1)=a,b;n=max(1,round(math.hypot(x1-x0,y1-y0)*2));pts={}
    for i in range(n+1):
        cx,cy=x0+(x1-x0)*i/n,y0+(y1-y0)*i/n
        for oy in range(-(w//2),w-w//2):
            for ox in range(-(w//2),w-w//2):pts[(round(cx+ox),round(cy+oy))]='c' if i>n*.75 else 'C'
    hx,hy=round(x1+(x1-x0)/max(1,math.hypot(x1-x0,y1-y0))*2),round(y1+(y1-y0)/max(1,math.hypot(x1-x0,y1-y0))*2)
    if hand:
        for p in ((hx,hy),(hx+1,hy),(hx,hy+1),(hx+1,hy+1)):pts[p]='L'
    for (x,y) in list(pts):
        for ex,ey in ((1,0),(-1,0),(0,1),(0,-1)):
            if (x+ex,y+ey) not in pts:put(cell,x+ex+OX,y+ey+OY,'K')
    for (x,y),c in pts.items():put(cell,x+OX,y+OY,c)
def side_boot(cell,cx,lift,fx,far):
    """side on, one boot: a heel and a toe pointing the way he walks (5 px long, 2 high), outlined; the far one a shade darker"""
    L='l' if far else 'L';px={}
    for i in range(-2,3):px[(cx+i*fx,30-lift)]=L
    for i in range(-2,2):px[(cx+i*fx,29-lift)]='c' if i==-2 else L
    for (x,y),c in list(px.items()):
        for ex,ey in ((1,0),(-1,0),(0,1),(0,-1)):
            if (x+ex,y+ey) not in px:put(cell,x+ex+OX,y+ey+OY,'K')
    for (x,y),c in px.items():put(cell,x+OX,y+OY,c)
def boots_and_body(cell,b,bob,split,lifts,scis,drop=(0,0),fx=1):
    if split is None and (scis or any(lifts)):   # side on, walking: two boots that step out from under the hem (one copy of the drawn boot, slid, read as a shuffle)
        for half in (1,0):side_boot(cell,15+(scis if half else -scis)+fx,lifts[half],fx,half==1)
        for y in range(29):
            for x in range(32):
                c=b[y][x]
                if c!='.':put(cell,x+OX,(y-bob if y<28 else y)+OY,c)
                if c!='.' and bob>0 and y==28:put(cell,x+OX,27+OY,c)
        return
    for half in (0,1):
        for y in (29,30):
            for x in range(32):
                c=b[y][x]
                if c=='.':continue
                if split is not None:
                    if (x<split)!=(half==0):continue
                    put(cell,x+(-1 if half==0 else 1)*abs(drop[half])+OX,y-lifts[half]+drop[half]+OY,c)
                else:put(cell,x+(scis if half else -scis)+OX,y-lifts[half]+OY,c)
    for y in range(29):
        for x in range(32):
            c=b[y][x]
            if c=='.':continue
            put(cell,x+OX,(y-bob if y<28 else y)+OY,c)
            if bob>0 and y==28:put(cell,x+OX,27+OY,c)

PACK=[-1,1,0,0,-1,1,0,0]         # what he carries (pack, torch and its hand, and in the game the sword) lags the body's bob: left up as he drops, left down as he rises
def pack(g,dy):
    """the pack (the biggest patch of brown above the boots) and its outline, slid dy px; what it uncovers is cloak, or air at his edge"""
    if not dy:return g
    seen=set();best=[];comps=[]
    for y in range(28):
        for x in range(32):
            if g[y][x] in 'Ll' and (x,y) not in seen:
                st=[(x,y)];comp=[];seen.add((x,y))
                while st:
                    a,b2=st.pop();comp.append((a,b2))
                    for ex,ey in ((1,0),(-1,0),(0,1),(0,-1)):
                        X,Y=a+ex,b2+ey
                        if 0<=X<32 and 0<=Y<28 and (X,Y) not in seen and g[Y][X] in 'Ll':seen.add((X,Y));st.append((X,Y))
                comps.append(comp)
                if len(comp)>len(best):best=comp
    # the whole pack: the biggest brown patch and every patch within 3 px of it, in turn (its strap lines split it into pieces),
    # not his hands out at his side
    keep=[best];rest=[c2 for c2 in comps if c2 is not best];grew=True
    while grew:
        grew=False
        for c2 in rest[:]:
            if any(abs(a-x)<=3 and abs(b2-y)<=3 for a,b2 in c2 for k in keep for x,y in k):keep.append(c2);rest.remove(c2);grew=True
    P_=set(q for c2 in keep for q in c2);pk=set(P_)
    for a,b2 in pk:
        for ex,ey in ((1,0),(-1,0),(0,1),(0,-1),(1,1),(-1,1),(1,-1),(-1,-1)):
            X,Y=a+ex,b2+ey
            if 0<=X<32 and 0<=Y<28 and g[Y][X]=='K':P_.add((X,Y))
    out=copy(g)
    nb=lambda a,b2,cs:any(0<=a+ex<32 and 0<=b2+ey<31 and g[b2+ey][a+ex] in cs and (a+ex,b2+ey) not in P_ for ex,ey in ((1,0),(-1,0),(0,1),(0,-1)))
    for a,b2 in P_:out[b2][a]='C' if nb(a,b2,'Cc') else '.' if nb(a,b2,'.') or not 0<a<31 else 'K'   # inside his outline a gap is outline, never a hole
    for a,b2 in P_:
        if 0<=b2+dy<28:out[b2+dy][a]=g[b2][a]
    return out
def hand_ball(cell,cx,cy):
    """a hand: a brown ball, 4 px round with a darker underside, in a black outline"""
    px={}
    for y,row in enumerate(('.LL.','LLLL','LLll','.ll.')):
        for x,c in enumerate(row):
            if c!='.':px[(cx-2+x,cy-2+y)]=c
    for (x,y) in list(px):
        for ex,ey in ((1,0),(-1,0),(0,1),(0,-1)):
            if (x+ex,y+ey) not in px:put(cell,x+ex+OX,y+ey+OY,'K')
    for (x,y),c in px.items():put(cell,x+OX,y+OY,c)
HANDLE=4   # px the torch's handle runs on below the drawing's: his hand closes round its middle and its end shows under the hand
def longer(tp):
    """the torch's handle carried on down HANDLE px, outlined"""
    W=[(x,y) for x,y,c in tp if c=='W'];yb=max(y for x,y in W);xs=[x for x,y in W if y==yb]
    ext=[(x,yb+i) for i in range(1,HANDLE+1) for x in xs];have=set((x,y) for x,y,c in tp)|set(ext)
    ol=set((x+a,y+b) for x,y in ext for a,b in ((1,0),(-1,0),(0,1)) if (x+a,y+b) not in have)
    return [(x,y,'K') for x,y in sorted(ol)]+tp+[(x,y,'W') for x,y in ext]
def grip(tp,dx,dy):
    """where the hand holds the torch: round the handle's middle, its end showing below"""
    wx,wy=max(((x,y) for x,y,c in tp if c=='W'),key=lambda p:(p[1],-p[0]));return wx+dx,wy+dy-HANDLE
def side_pack():
    """the pack as the side view (facing left) draws it, with its outline"""
    g=BASE['W'];L=set((x,y) for y in range(28) for x in range(19,32) if g[y][x] in 'Ll')
    K=set((x+a,y+b) for x,y in L for a in (-1,0,1) for b in (-1,0,1) if 0<=x+a<32 and 0<=y+b<31 and (x+a,y+b) not in L and g[y+b][x+a]=='K')
    return [(x,y,'K') for x,y in K]+[(x,y,g[y][x]) for x,y in L]
BACKPACK=side_pack()
def frame(v,col,q,ts=(0,0),bare=False):
    V=VIEW[v];g=BASE[v];cell=[['.']*CW for _ in range(CH)]
    if col=='sword' or col.startswith('swalk'):col='idle' if col=='sword' else col[1:]   # torch and sword are held together (the sword is drawn by the game in his other hand)
    tp=torch_px(V,g);hp=hand_px(V,g);b=copy(g);erase(b,tp);tp=longer(tp)
    side=V.get('split') is None;back=v=='N'
    sword=col=='sword' or col.startswith('swalk');cwalk=col.startswith('cwalk');cast=col.startswith('cast') or cwalk;K=1 if cwalk else int(col[-1]) if cast else 0
    erase(b,hp)   # the drawn hand goes: a hand ball grips the torch wherever it is
    if q:b=turn(b,q)
    bob=0;lifts=[0,0];scis=0;drop=(0,0)
    if 'walk' in col:
        f=int(col[-1]);bob=BOB[f];lifts=[LIFT[f],LIFT[(f+4)%8]];scis=round(SCIS[f]*2.5)*V['fwd'][0] if side else 0   # the lifted foot swings forward, whichever way he faces
        b=hem(b,f,side,v=='W');b=pack(b,PACK[f])
    fx,fy=V['fwd']
    if cast and not cwalk:
        bob=-1   # crouched into it: a pixel lower, feet planted wide, the leading one forward
        if side:scis=3
        else:drop=(1,-1) if v=='S' else (-1,1)
    if sword:
        (hx,hy),flip,behind=V['hold'];ob=[(x,y) for x,y,c in tp if c=='O'];bx=sum(x for x,y in ob)/len(ob);by=sum(y for x,y in ob)/len(ob)
        cx=round(2*bx) if flip else 0;ddx=round(hx-(cx-bx if flip else bx))+q;ddy=round(hy-by)-bob
        if behind:stamp(cell,tp,ddx,ddy,flip,cx);ring(cell,tp,ddx,ddy,flip,cx)
    def centred(k):
        ob=[(x,y) for x,y,c in tp if c=='O'];bx=sum(x for x,y in ob)/len(ob);by=sum(y for x,y in ob)/len(ob);T=V['cpos'][k]
        return round(T[0]+q-bx),round(T[1]-by)-bob
    if cast and 'cpos' in V and back:
        cdx,cdy=centred(K);stamp(cell,tp,cdx,cdy)   # held out in front of him: his body hides it, the fire rises over his head
    def carry():
        if bare:return   # nothing in his hands: hands in his sleeves
        cb=PACK[int(col[-1])] if 'walk' in col else 0;tb=[(x,y-bob+cb,c) for x,y,c in tp];gp=grip(tb,*ts)
        if v=='S' and q<0:tube(cell,(21,14-bob+cb),(gp[0]+1,gp[1]-1),4,False)   # turned toward his left, the torch carried across to his middle: its sleeve comes with it from his shoulder
        stamp(cell,tb,*ts);hand_ball(cell,*gp)   # a diagonal carries the torch part way to where the side view holds it
    far=v=='E' and not cast   # facing right his torch hand is the far one: the torch goes behind his beard, only what sticks out past him shows
    if far:carry()
    if v=='S' and q<0:   # turned toward his left, his back to the right: the pack shows past his shoulder, behind him (the side view's)
        cb=PACK[int(col[-1])] if 'walk' in col else 0;stamp(cell,BACKPACK,0,cb-bob)
    boots_and_body(cell,b,bob,V.get('split'),lifts,scis,drop,fx)
    if sword:
        if not behind:stamp(cell,tp,ddx,ddy,flip,cx);ring(cell,tp,ddx,ddy,flip,cx)
    elif cast and 'cpos' in V:
        if not back:   # from the front: the torch brought to his middle and held out at us, both hands on it, short wide sleeves
            cdx,cdy=centred(K);wx,wy=max(((x,y) for x,y,c in tp if c=='W'),key=lambda p:p[1]);hx,hy=wx+cdx,wy+cdy
            ob=[(x+cdx,y+cdy) for x,y,c in tp if c=='O'];bx=round(sum(x for x,y in ob)/len(ob));by=round(sum(y for x,y in ob)/len(ob))
            tube(cell,(22+q,20-bob),(hx+2,hy),4,False)   # his torch hand only: the other holds the sword
            stamp(cell,tp,cdx,cdy)
            hand_ball(cell,hx+1,hy+1-HANDLE)
    elif cast:
        n=2+K;tdx,tdy=n*fx+q,n*fy-bob
        # (no pushing hand: his other hand holds the sword)
        if hp:   # the torch hand goes out with it, gripping the handle's foot, its sleeve following from where the hand was
            hcx=round(sum(x for x,y,c in hp)/len(hp));hcy=round(sum(y for x,y,c in hp)/len(hp))
            wx,wy=max(((x,y) for x,y,c in tp if c=='W'),key=lambda p:p[1]);gx,gy=wx+tdx,wy+tdy+1-HANDLE
            tube(cell,(hcx-fx+q,hcy-bob),(gx-fx,gy-fy),3,False)
        shaft(cell,tp,tdx,tdy);stamp(cell,tp,tdx,tdy)
        if hp:hand_ball(cell,gx,gy)
        else:hand_ball(cell,*grip(tp,tdx,tdy))
    elif not far:carry()
    return cell

def outline_handle(cell):
    # the torch's handle ringed in black on its own, over empty cells and cloth (never the hand or the flame's ball)
    H=len(cell);Wd=len(cell[0]);ring=[]
    for y in range(H):
        for x in range(Wd):
            if cell[y][x]=='W':
                for ex,ey in ((1,0),(-1,0),(0,1),(0,-1)):
                    X,Y=x+ex,y+ey
                    if 0<=X<Wd and 0<=Y<H and cell[Y][X] in '.CcBbEe':ring.append((X,Y))
    for X,Y in ring:cell[Y][X]='K'
    return cell
# the diagonals: turned 3 px (1 px read as the straight view), the torch carried part way toward the side view's (SW: half way, in front of him; NE: held out beside him, clear of his body)
ROWS=[('E',0,(0,0)),('S',3,(0,1)),('S',0,(0,0)),('S',-3,(-12,1)),('W',0,(0,0)),('N',3,(0,1)),('N',0,(0,0)),('N',-3,(0,1))]
sheet=Image.new('RGBA',(CW*len(COLS),CH*len(ROWS)+12),(0,0,0,0));P=sheet.load()
for r,(v,q,ts) in enumerate(ROWS):
    for ci,col in enumerate(COLS):
        cell=outline_handle(frame(v,col,q,ts))
        for y in range(CH):
            for x in range(CW):
                c=cell[y][x]
                if c!='.':P[ci*CW+x,r*CH+y]=rgb(KEY[c])+(255,)
for i,k in enumerate(KEY):
    for y in range(CH*len(ROWS)+2,CH*len(ROWS)+10):
        for x in range(i*10+2,i*10+10):P[x,y]=rgb(KEY[k])+(255,)
sheet.save(os.path.join(root,'art','wiz.png'))
print('art/wiz.png',sheet.size,len(ROWS),'rows x',len(COLS),'columns:',' '.join(COLS))
# nothing equipped (no torch, no sword): his hands in his sleeves; standing and walking only
BCOLS=COLS[:9];bs=Image.new('RGBA',(CW*len(BCOLS),CH*len(ROWS)),(0,0,0,0));P=bs.load()
for r,(v,q,ts) in enumerate(ROWS):
    for ci,col in enumerate(BCOLS):
        cell=[row[::-1] for row in frame('E',col,q,ts,True)] if v=='W' else frame(v,col,q,ts,True)   # facing left is facing right mirrored: the left view was drawn with a hand up for the torch
        for y in range(CH):
            for x in range(CW):
                c=cell[y][x]
                if c!='.':P[ci*CW+x,r*CH+y]=rgb(KEY[c])+(255,)
bs.save(os.path.join(root,'art','wiz-bare.png'))
print('art/wiz-bare.png',bs.size,len(ROWS),'rows x',len(BCOLS),'columns:',' '.join(BCOLS))
