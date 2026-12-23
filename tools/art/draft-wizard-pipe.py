# Drafts the wizard sitting with his pipe (art/wiz-pipe.png) from his own front view (art/wiz-bare.png): the hood, face and beard are the
# sheet's pixels set lower, the lap, boots, pipe and the torch stood in the ground beside him are drawn here. One row (facing us), columns:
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
DROP=6;CUT=39                     # how much lower his head sits; the last row of the standing view that is kept
# the lap from row 42 down: the cloak spread round his crossed legs, a boot sole out at each side (window columns from 7)
LAP=[(42,'...KCCCccccccccccccccccccCCCK...'),
     (43,'..KCCCCcccccccccccccccccCCCCCK..'),
     (44,'.KCCCCCCccccccccccccccccCCCCCCK.'),
     (45,'.KCCCCCCCCccccccccccccCCCCCCCCK.'),
     (46,'KCCKKKKKCCCccccccccccCCCKKKKKCCK'),
     (47,'KCKLLLLLKCCCCccccccCCCCKLLLLLKCK'),
     (48,'KcKLLLLLKcCCCCCccCCCCCcKLLLLLKcK'),
     (49,'.KKlLLLlKcccccccccccccccKlLLLlK.'),
     (50,'..KKlllKKKKKKKKKKKKKKKKKKKlllKK.')]
def put(c,x,y,k):
    if k!='.' and 0<=x+X0<CW and 0<=y<CH:c[y][x+X0]=k
def art(c,x,y,rows):
    for j,r in enumerate(rows):
        for i,k in enumerate(r):put(c,x+i,y+j,k)
# the pipe: a short stem from his mouth, the bowl with its ember, his hand (a brown ball) round it
PIPE=['.....KKKK.',
      '.....KRRK.',
      'KKKKKKLlK.',
      'LLLLLLLlK.',
      'KKKKKKllK.',
      '....KKKKKK',
      '....KLLLLK',
      '....KLLLlK',
      '.....KllK.',
      '......KK..']
# the torch stood in the ground at his left side: the ball the game sets the flame on, the stone handle, a little heap at its foot
TORCH=['.OO..','OOOO.','OOOO.','KOOK.','KWwK.','KWwK.','KWwK.','KWwK.','KWwK.','KWwK.','KWwKK','KKKlK','KllLK','.KKK.']
def frame(out,torch):
    c=[['.']*CW for _ in range(CH)]
    for y in range(20,CUT+1):
        for x in range(52):put(c,x,y+DROP,src(x,y))
    for y,r in LAP:
        for i,k in enumerate(r):put(c,7+i,y,k)
    for y,x0,x1 in ((42,17,29),(43,17,29),(44,17,29),(45,17,29),(46,18,28),(47,19,27),(48,21,25),(49,22,24)):   # the beard goes on down over his lap, to its point
        for x in range(x0,x1+1):put(c,x,y,'b' if x in (x0,x1) else 'B')
    if torch:art(c,41,37,TORCH)
    if out:art(c,30,41,[r[4:] for r in PIPE])   # held away from his mouth while he breathes out
    else:art(c,25,38,PIPE)
    return c
cells=[frame(0,1),frame(1,1),frame(0,0),frame(1,0)]
im=Image.new('RGBA',(CW*len(cells),CH),(0,0,0,0));P=im.load()
for q,c in enumerate(cells):
    for y in range(CH):
        for x in range(CW):
            if c[y][x]!='.':P[q*CW+x,y]=rgb(KEY[c[y][x]])+(255,)
im.save(os.path.join(root,'art','wiz-pipe.png'));print('art/wiz-pipe.png',im.size)
