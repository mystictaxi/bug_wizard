# Drafts the wizard's looking-up frames, one for each facing, as the last column ("look") of art/wiz.png and art/wiz-bare.png:
# his standing frame with the head tipped back. From the front the hood's crown is foreshortened, his face is higher and his chin and
# beard stick out below it; side on the whole head is tipped, the hood's point hanging behind him; from behind the hood is lower and
# rounder, its point fallen toward us.
#   python3 tools/art/draft-wizard-look.py          (after draft-wizard.py, which draws the other columns)
# A draft: running it again overwrites hand edits to that column only. Key colours only (art/README.md).
import os
from PIL import Image
root=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
W,H,X0=64,56,14          # the cell; the heads below start at its column X0
KEY={'#':(0,0,0),'c':(47,77,128),'l':(101,67,50),'b':(168,144,208),'t':(135,109,73)}
CLOTH=(20,34)            # the rows a head takes up; the standing frame carries on below
FRONT={22:'.............######.................',
       23:'...........##cccccc##...............',
       24:'..........#cccccccccc#..............',
       25:'.........#cccc####cccc#.............',
       26:'.........#cc########ccc#............',
       27:'........#cc####lll###ccc#...........',
       28:'........#c###l##ttt##l#cc#..........',
       29:'........#c###t##ttt##t#cc#..........',
       30:'.......#cc###tt#t#tt###cc#..........',
       31:'.......#cc##bbbbbbbbb##ccc#.........',
       32:'.......#cc#bbbbblbbbbb#ccc#.........',
       33:'......##c##bbbblblbbbb##cc#.........',
       34:'......l#c#bbbbbbbbbbbbb#cc#.........'}
SIDE={21:'..............####..................',
      22:'...........###cccc##................',
      23:'.........##ccccccccc###.............',
      24:'.......##cccccccccc######...........',
      25:'......#ccccccccccc####ll#...........',
      26:'.....#cccccccccccc##l##tt#..........',
      27:'.....#ccccccccccc###t##ttt#.........',
      28:'....#cccc#ccccccc###tttttt#.........',
      29:'....#ccc##ccccccc###bbttbb#.........',
      30:'....#cc##.#cccccc##bbbbbbbb#........',
      31:'.....##...#cccccc##bbbbbbbbb#.......',
      32:'......#####cccccc##bbbbbbbbb#.......',
      33:'.....#llll##cccccc##bbbbbbbb#.......',
      34:'....#lllll###cccccc##bbbbbbb#.......'}
BACK={23:'..............#####.................',
      24:'............##ccccc##...............',
      25:'...........#ccccccccc#..............',
      26:'..........#ccccccccccc#.............',
      27:'.........#ccccccccccccc#............',
      28:'.........#ccc#cccccc#ccc#...........',
      29:'.........#cccc##cccc##cccc#.........'}
# turned away to one side (his right; his left is this mirrored): the hood's point has fallen back over his other shoulder and the brim is lifted
BACKSIDE={22:'.................#####..............',
      23:'...............##ccccc#.............',
      24:'............###cccccccc#............',
      25:'..........##cccccccccccc#...........',
      26:'.........#cccccccccccccc#...........',
      27:'........#cc##cccccccccccc#..........',
      28:'........#cc#cccccc#cccccc#..........',
      29:'.........###cccc##ccccccc#..........'}
def flip(D,s):return {y:''.join(r[s-x] if 0<=s-x<len(r) else '.' for x in range(len(r))) for y,r in D.items()}
def turn(D,q):
    """a diagonal: what is inside the outline slides q px, the outline stays (as draft-wizard.py turns the other frames)"""
    out={}
    for y,r in D.items():
        xs=[x for x,c in enumerate(r) if c!='.'];l,h=xs[0]+2,xs[-1]-2;o=list(r)
        for x in range(l,h+1):o[x]=r[x-q] if l<=x-q<=h else 'c'
        out[y]=''.join(o)
    return out
HEADS=[SIDE,turn(FRONT,2),FRONT,turn(FRONT,-3),flip(SIDE,34),flip(BACKSIDE,35),BACK,BACKSIDE]
def look(cell,D,keep):
    """cell: his standing frame; the head drawn over it. keep(x, y): his torch, hand and pack, which stay as they are"""
    o=cell.copy();p=o.load()
    for y in range(CLOTH[0],max(D)+1):
        r=D.get(y,'.'*36)
        for i,c in enumerate(r):
            x=X0+i
            if keep(x,y):continue
            p[x,y]=KEY[c]+(255,) if c!='.' else (0,0,0,0)
    for y in range(35,38):      # his mouth has gone up with his chin
        for x in range(W):
            if p[x,y][:3]==KEY['l'] and p[x,y][3] and all(p[x+a,y+b][:3] in (KEY['b'],KEY['l']) for a,b in ((1,0),(-1,0),(0,1),(0,-1))) and any(p[x+a,y][:3]==KEY['b'] for a in (1,-1)):p[x,y]=KEY['b']+(255,)
    return o
def sheet(name,cols,bare):
    f=os.path.join(root,'art',name);s=Image.open(f).convert('RGBA');out=Image.new('RGBA',(W*(cols+1),s.size[1]),(0,0,0,0));out.paste(s.crop((0,0,W*cols,s.size[1])),(0,0))
    done=[]
    for d,D in enumerate(HEADS):
        idle=s.crop((0,d*H,W,d*H+H));q=idle.load()
        if bare and d==4:done.append(done[0].transpose(Image.FLIP_LEFT_RIGHT));continue      # facing left is facing right mirrored, as in the rest of that sheet
        orange=[(x,y) for y in range(H) for x in range(W) if q[x,y][:3]==(208,106,80) and q[x,y][3]]
        near=lambda x,y:any(abs(x-a)<=1 and abs(y-b)<=1 for a,b in orange)
        pack={3:lambda x,y:y>=31 and x>=X0+(24 if y>31 else 25)}.get(d,lambda x,y:False)
        done.append(look(idle,D,lambda x,y:near(x,y) or pack(x,y)))
    for d,c in enumerate(done):out.paste(c,(cols*W,d*H))
    out.save(f);print('art/'+name,out.size,'looking up in column',cols)
if __name__=='__main__':
    sheet('wiz.png',28,False);sheet('wiz-bare.png',9,True)
