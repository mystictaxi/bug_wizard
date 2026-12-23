# Drafts the wizard sitting with his pipe (art/wiz-pipe.png) from his own front view (art/wiz-bare.png): the hood, face and beard are the
# sheet's pixels set a little lower; the lap, the boots hanging, the pipe and the torch in his hand are drawn here. One row (facing us), columns:
# pipe at his mouth, breathing out; then the same two without the torch. Key colours as art/README.md, plus the pipe's ember.
#   python3 tools/art/draft-wizard-pipe.py
# A draft: once the sheet is edited by hand, the sheet is the art. Running it again overwrites hand edits.
import os
from PIL import Image
root=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
KEY={'K':'#000000','C':'#2f4d80','c':'#182a4a','L':'#654332','l':'#3f271b','B':'#a890d0','b':'#6b5a9c','E':'#544680','e':'#2e2747',
     'W':'#5e5e66','w':'#3a3a40','O':'#d06a50','T':'#876d49','R':'#b8401c'}
# trial (Dec 22): 5 colours and the flame: black, the cloak's two blues, one lavender, one brown; the other shades fold into them
for _k,_v in (('b','B'),('l','L'),('E','B'),('e','c'),('W','L'),('w','L')):KEY[_k]=KEY[_v]
rgb=lambda h:tuple(int(h[i:i+2],16) for i in (1,3,5))
CW,CH,X0=64,56,8                  # the cell; the drawing's left edge in it
bare=Image.open(os.path.join(root,'art','wiz-bare.png')).convert('RGBA');INV={rgb(h):k for k,h in KEY.items()}
def src(x,y):
    p=bare.getpixel((x+X0,2*CH+y));return INV.get(p[:3],'.') if p[3]>127 else '.'
DROP=2;CUT=39                     # how much lower his head sits than standing; the last row of the standing view that is kept
# from row 42 down: the cloak over his thighs, coming toward us, his knees at its front edge, and under them two short boots hanging free
# with a gap between (what he sits on shows there). Window columns from 9
LAP=[(42,'.KKCCCCCCCCCCCCCCCCCCCCCCKK.'),
     (43,'KCCCCCCCCCCCCCCCCCCCCCCCCCCK'),
     (44,'KCCCCCCCCCCcCCCCcCCCCCCCCCCK'),
     (45,'KcCCCCCCCCccCCCCccCCCCCCCCcK'),
     (46,'.KccccccccKccccccKccccccccK.'),
     (47,'..KKKLLLLLKKKKKKKKLLLLLKKK..'),
     (48,'....KLLLLLK......KLLLLLK....'),
     (49,'...KLLLLLLK......KLLLLLLK...'),
     (50,'...KKKKKKK........KKKKKKK...')]
BEARD=((42,17,29),(43,18,28),(44,19,27),(45,20,26),(46,22,24))   # the beard goes on down over his lap, to its point
def put(c,x,y,k):
    if k!='.' and 0<=x+X0<CW and 0<=y<CH:c[y][x+X0]=k
def art(c,x,y,rows):
    for j,r in enumerate(rows):
        for i,k in enumerate(r):put(c,x+i,y+j,k)
# the pipe: a short stem from his mouth out to his right, the bowl with its ember, his hand (a brown ball) round it
PIPE=[r[::-1] for r in
     ['.....KKKK.',
      '.....KRRK.',
      'KKKKKKLlK.',
      'LLLLLLLlK.',
      'KKKKKKllK.',
      '....KKKKKK',
      '....KLLLLK',
      '....KLLLlK',
      '.....KllK.',
      '......KK..']]
# the torch in his left hand, its foot resting on his knee: the ball the game sets the flame on, the handle, his hand round it
TORCH=['.OO..','OOOO.','OOOO.','KOOK.','KWwK.','KWwK.','KWwK.','KWwK.','KWwK.','KKKKK','KLLLK','KLLLK','KLLLK','.KKK.','KWwK.','.KK..']
def frame(out,torch):
    c=[['.']*CW for _ in range(CH)]
    for y in range(20,CUT+1):
        for x in range(52):put(c,x,y+DROP,src(x,y))
    for y,r in LAP:
        for i,k in enumerate(r):put(c,9+i,y,k)
    for y,x0,x1 in BEARD:
        for x in range(x0,x1+1):put(c,x,y,'K' if x in (x0,x1) else 'B')
    if torch:art(c,34,29,TORCH)
    if out:art(c,8,37,[r[:6] for r in PIPE])   # held away from his mouth while he breathes out
    else:art(c,12,34,PIPE)
    return c
cells=[frame(0,1),frame(1,1),frame(0,0),frame(1,0)]
im=Image.new('RGBA',(CW*len(cells),CH),(0,0,0,0));P=im.load()
for q,c in enumerate(cells):
    for y in range(CH):
        for x in range(CW):
            if c[y][x]!='.':P[q*CW+x,y]=rgb(KEY[c[y][x]])+(255,)
im.save(os.path.join(root,'art','wiz-pipe.png'));print('art/wiz-pipe.png',im.size)
