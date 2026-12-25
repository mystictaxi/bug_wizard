// ELEMENTS: what an element stone makes of his magic. A stone names its element (GEAR_IT's el, src/player/gear.js); with none in the torch it is plain fire (flame-stream.js).
// The torch's own flame always burns, in the element's colours, and the attack comes out of it; from there each element has its own shot, its own burst where it lands and its own sound,
// never fire in another colour. Everything his magic throws carries its element (c on what is drawn, el on the jets that hit), so all of it is looked up here. A new element is one entry:
//   pal    its four flat colours, dark to light (src/render/crt-shader.js leaves them as drawn: they go in FJ_FP too)
//   hit    the colour a creature turns while it is held on it;  sheen: every so many art pixels a pale glint across it (0 = it flickers, as fire does)
//   snd    [pitch, loudness] of the stream's noise, the fire's being [760, 1]
//   drop   how high over the floor its shot ends (tiles): it falls to there, where fire rises
//   drift  how its loose cloud moves: fire's climbs at 1, below nothing sinks and spreads on the floor;  rest: how long that lies there (s)
//   shard  how much of the shot is solid pieces, len: how long they are (art pixels)
//   thr    how thick its cloud must be for each colour step, heat(v,x,y,ns): the grain that cuts it (v: how much is there; x,y in screen pixels fixed to the ground)
//   splash where it strikes a big body
const ELEM={
  /* frost: a blast of ice needles in a cold powder that sinks and rolls out along the floor; what it strikes throws splinters */
  cold:{pal:[[20,80,160],[40,112,240],[80,164,255],[224,240,255]],hit:[88,160,255],sheen:9,snd:[2700,.55],drop:.4,drift:-.4,rest:.26,shard:.3,len:[5,9],
    thr:[.1,.34,.52,.76,2,2],
    heat(v,x,y,ns){const c=Math.cos(P.aim),s=Math.sin(P.aim),u=x*c+y*s,w=y*c-x*s/* long streaks down the shot */;return v*(.2+1.15*(fjN(u*ns*.35-t*3,w*ns*1.7)*.65+fjN(x*ns*2.6,y*ns*2.6)*.35))},
    splash(s,f,cx,cy,R,u,box,C){/* a star of splinters flying apart, then dropping */
      if(f<.4){const a=(f<.2?4:2.5)*R;box(cx,cy,1.6*R,C[2]);for(const[i,j]of[[1,0],[-1,0],[0,1],[0,-1]])for(let d=0;d<=a;d+=u)box(cx+i*d,cy+j*d,u/2,d>a*.6?C[1]:C[0])}
      for(let i=0;i<9;i++){const a=s.sd+i*.698+Math.sin(s.sd+i*5.1)*.25,ca=Math.cos(a),sa=Math.sin(a),d=(2+f*9)*R*(.65+.35*Math.abs(Math.sin(s.sd*3+i))),n=Math.max(1,Math.round((1-f)*4*R/u));
        for(let k=0;k<n;k++)box(cx+ca*(d+k*u),cy+sa*(d+k*u)*.8+f*f*6*R,u/2,k===n-1&&f<.7?C[0]:k?C[1]:C[2])}}}};
for(const k in ELEM)ELEM[k].hex=ELEM[k].pal.map(c=>'#'+c.map(v=>v.toString(16).padStart(2,'0')).join(''));
/* the element of the stone in his torch, or null: plain fire. Two in at once: the first socket's */
const elOn=()=>{if(!BOTH()||!gearOn('torch'))return null;for(const s of GEAR.stones)if(s&&GEAR_IT[s].el)return GEAR_IT[s].el;return null},coldOn=()=>elOn()==='cold';
/* loose splinters knocked off at x,y,h (tiles), flying roughly along vx,vy; they drop and skip on the floor */
function elChips(c,x,y,h,vx,vy,n){for(let i=0;i<n;i++)FJ.sp.push({c,x,y,h,vx:vx+rnd(-1.6,1.6),vy:vy+rnd(-1,1),vh:rnd(.6,2.6),age:0,life:rnd(.25,.5),nb:1})}
