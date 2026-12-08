// pixel-art flame tongues: layered teardrops with ragged, flickering edges, rasterized once per size/frame/lean
// giant centipede sprites: chitin plates with hard black outlines, bone highlights, pink joint flesh, hooked legs
const CTSPR=new Map();
function centSprite(r,type,st,ai,fr){const key=((((r*3+type)*4+st)*16+ai)*4+fr);let c=CTSPR.get(key);if(c)return c;const S=r*5+4;c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d');g.translate(S/2,S/2);g.rotate(ai/16*6.283);
  // built like an armoured shell: each piece is a wide domed plate of shingled chitin rows, a curved spike either side; the legs are drawn live, under the plates
  const OUT='#020205',RIM='#5a5474',BONE='#3c3850',PL='#1d1928',PL2='#0d0b13',SEAM='#000',RED='#ff2a2a',FL='#8a2a52',FL2='#c0507a',SPK='#8a86a0',SPKD='#2a2838',CREST='#2a2638',LIP='#6a6488',LIP2='#a29cc0';
  const ell=(x,y,rx,ry,col)=>{g.fillStyle=col;g.beginPath();g.ellipse(x,y,Math.max(.5,rx),Math.max(.5,ry),0,0,6.283);g.fill()};
  const line=(pts,col,w)=>{g.strokeStyle=col;g.lineWidth=w;g.lineCap='square';g.lineJoin='miter';g.beginPath();g.moveTo(pts[0],pts[1]);for(let q=2;q<pts.length;q+=2)g.lineTo(pts[q],pts[q+1]);g.stroke()};
  const spike=(sd,x0,len)=>{g.fillStyle=OUT;g.beginPath();g.moveTo(x0+r*.22,sd*r*.78);g.quadraticCurveTo(x0-r*.05,sd*r*(1.05+len*.3),x0-r*len,sd*r*(1.1+len*.35));g.quadraticCurveTo(x0-r*.05,sd*r*.95,x0-r*.2,sd*r*.72);g.closePath();g.fill();
    g.fillStyle=SPK;g.beginPath();g.moveTo(x0+r*.14,sd*r*.82);g.quadraticCurveTo(x0-r*.05,sd*r*(1.02+len*.28),x0-r*(len-.1),sd*r*(1.07+len*.33));g.quadraticCurveTo(x0-r*.02,sd*r*.95,x0-r*.12,sd*r*.8);g.closePath();g.fill();
    g.fillStyle=SPKD;g.fillRect(Math.round(x0-r*(len*.6)),Math.round(sd>0?r*(1.0+len*.2):-r*(1.0+len*.2)-1),Math.max(1,Math.round(r*.25)),1)};
  // a plate: dark rim, then shingled rows from the rear forward (each row's lit front lip over the one behind), a crest down the middle
  const plate=(hl,hw,rows)=>{ell(0,0,hl+1.5,hw+1.5,OUT);ell(0,0,hl,hw,PL2);
    for(let q=0;q<rows;q++){const f=q/(rows-1||1),x=-hl*.62+f*hl*1.15,w2=hw*(.98-f*.22),l2=hl*.42;ell(x,0,l2,w2,PL);ell(x+l2*.42,0,l2*.42,w2*.94,LIP);ell(x+l2*.3,0,l2*.42,w2*.9,BONE);ell(x+l2*.1,0,l2*.42,w2*.84,PL);g.fillStyle=LIP2;g.fillRect(Math.round(x+l2*.78),Math.round(-w2*.35),1,Math.max(1,Math.round(w2*.7)));g.fillStyle=SEAM;g.fillRect(Math.round(x-l2*.75),Math.round(-w2*.8),1,Math.round(w2*1.6))}
    g.fillStyle=CREST;g.fillRect(Math.round(-hl*.8),Math.round(-hw*.06),Math.round(hl*1.6),Math.max(1,Math.round(hw*.12)));
    g.fillStyle='rgba(0,0,0,.45)';g.fillRect(Math.round(-hl),Math.round(hw*.55),Math.round(hl*2),Math.max(1,Math.round(hw*.18)))};
  if(type===1){// head: a big armoured dome, heavy hooked mandibles, red eyes, feelers
    const op=st===2?1:st===1?.45:0;if(op>0){ell(r*.95,0,r*(.22+op*.2),r*(.18+op*.32),OUT);ell(r*.95,0,r*(.16+op*.18),r*(.12+op*.28),'#3a0a14');ell(r*1.0,0,r*(.08+op*.1),r*(.06+op*.16),'#7a1a2a')}
    for(const sd of[-1,1]){const jaw=(e,col)=>{g.fillStyle=col;g.beginPath();g.moveTo(r*.7,sd*(r*.22-e));g.quadraticCurveTo(r*(1.55-op*.1),sd*(r*(.85+op*.45)+e),r*(1.78-op*.12)+e,sd*r*(.04+op*.62));g.lineTo(r*(1.6-op*.1)-e,sd*(r*(.14+op*.6)+e*.3));g.quadraticCurveTo(r*1.3,sd*(r*(.52+op*.35)-e),r*.72,sd*(r*.5+e));g.closePath();g.fill()};jaw(1.5,OUT);jaw(0,SPK);g.fillStyle=SPKD;g.fillRect(Math.round(r*1.15),Math.round(sd>0?r*.52:-r*.52-1),Math.max(1,Math.round(r*.3)),1);
      line([r*.6,sd*r*.55,r*1.6,sd*r*1.15,r*2.6,sd*r*1.55],OUT,1);line([r*.75,sd*r*.7,r*1.05,sd*r*1.2,r*.85,sd*r*1.55],OUT,Math.max(1,r*.08))}
    spike(-1,-r*.1,.55);spike(1,-r*.1,.55);plate(r*.92,r*1.0,4);
    ell(r*.62,0,r*.34,r*.5,OUT);ell(r*.6,0,r*.28,r*.44,'#251c24');
    for(const sd of[-1,1]){ell(r*.5,sd*r*.55,r*.17,r*.13,OUT);ell(r*.5,sd*r*.55,r*.12,r*.09,RED);g.fillStyle='#ffb0a0';g.fillRect(Math.round(r*.48),Math.round(sd*r*.55-1),1,1)}
    if(st){g.fillStyle='#000';g.fillRect(Math.round(r*.75),-2,Math.round(r*.3),4)}}
  else{const tail=type===2;
    if(tail){const op=st?1:0;for(const sd of[-1,1]){const fc=(e,col)=>{g.fillStyle=col;g.beginPath();g.moveTo(-r*.45,sd*(r*.15-e));g.quadraticCurveTo(-r*(1.45-op*.1),sd*(r*(.95+op*.55)+e),-r*(2.05-op*.25)-e,sd*r*(.02+op*.75));g.lineTo(-r*(1.85-op*.2)+e,sd*(r*(.16+op*.7)+e*.3));g.quadraticCurveTo(-r*1.25,sd*(r*(.6+op*.4)-e),-r*.5,sd*(r*.6+e));g.closePath();g.fill()};fc(1.5,OUT);fc(0,SPK);
      g.fillStyle=SPKD;g.fillRect(Math.round(-r*1.3),Math.round(sd>0?r*(.62+op*.4):-r*(.62+op*.4)-1),Math.max(1,Math.round(r*.35)),1);g.fillStyle=OUT;g.fillRect(Math.round(-r*(1.55-op*.1)),Math.round(sd>0?r*(.38+op*.55):-r*(.38+op*.55)-Math.max(1,r*.12)),Math.max(1,Math.round(r*.14)),Math.max(1,Math.round(r*.12)))}}
    spike(-1,0,tail?.45:.7);spike(1,0,tail?.45:.7);
    if(st===3){ell(0,0,r*.92,r*1.0,OUT);ell(0,0,r*.84,r*.92,FL);ell(-r*.1,-r*.1,r*.5,r*.4,FL2);g.fillStyle='#4a1028';for(let q=0;q<5;q++)g.fillRect(Math.round(-r*.6+q*r*.3),Math.round(-r*.6+((q*37)%5)*r*.25),Math.max(1,Math.round(r*.12)),Math.max(1,Math.round(r*.3)));
      g.fillStyle=PL;for(const[x,y,w,h]of[[-.9,-.5,.3,.3],[.6,.55,.3,.25],[.55,-.7,.25,.2],[-.7,.6,.2,.25]])g.fillRect(Math.round(x*r),Math.round(y*r),Math.max(1,Math.round(w*r)),Math.max(1,Math.round(h*r)))}
    else{plate(r*(tail?.78:.92),r*(tail?.86:1.0),tail?3:4);
      g.strokeStyle='#8a86a0';g.lineWidth=1;g.beginPath();if(st>=1){g.moveTo(-r*.4,-r*.6);g.lineTo(-r*.05,-r*.1);g.lineTo(-r*.25,r*.35)}if(st>=2){g.moveTo(r*.35,-r*.55);g.lineTo(r*.05,r*.05);g.lineTo(r*.3,r*.6)}g.stroke()}}
  const id=g.getImageData(0,0,S,S);if(id&&id.data){const d=id.data;for(let q=3;q<d.length;q+=4)d[q]=d[q]>100?255:0;g.putImageData(id,0,0)}CTSPR.set(key,c);return c}
