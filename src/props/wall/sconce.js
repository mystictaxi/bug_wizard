// Wall torch: a wall piece (placeDecor), painted once into its cached image by decoArt, which ages and lights it.
piece('sconce',{kind:'wall',decor:"sconce",label:"Wall torch",studio:['sconce'],
art(d,u,lx,c,ctx,x0,yb,sc,R,hs,topZ,IRON,STONE2,GILT,rot,wallPat,cloth){
  if(d.kind==='sconce'){// an iron wall torch (design bible: Lighting the castle; the owner's reference, a forged caged torch): a twisted shaft held on a diamond
    // plate riveted to the wall, topped by a round cage of bars that end in spikes. Projection (1:1 oblique, seen straight on): the cage is a cylinder 7 px across, so
    // its top ring is a circle 7 rows deep, its back bars and spikes stand higher than the front ones, and you look down into its mouth between them. Iron in the
    // near-black forged iron (SC_IRON). The front layer (front bars, spikes and rings) is also kept on c.fr, so drawDeco lays it over the fire when it's lit. Rows from the top
    const C=SC_IRON,TZ=sconceZ(d),T=SCT.T,H=SCT.H,W7=SCT.W,fr=document.createElement('canvas');fr.width=c.width;fr.height=c.height;c.fr=fr;const fg=fr.getContext('2d'),
      Q=(a,row,col,f,h=1)=>{R(a,TZ-row-h+1,1,h,col);if(f){fg.fillStyle=col;fg.fillRect(Math.round(x0+a*u),Math.round(yb-(TZ-row+1)*u),Math.round(u),Math.round(h*u))}},
      ringPx=(top,half)=>{const o=[];W7.forEach((w,k)=>{if(half==='back'?k>3:k<3)return;const L=8-(w>>1),Rr=8+(w>>1);if(k===0||k===6)for(let a=L;a<=Rr;a++)o.push([a,top+k]);else o.push([L,top+k],[Rr,top+k])});return o},
      FRONT=[[8,6],[6,5],[10,5],[5,3],[11,3]],BACK=[[8,0],[6,1],[10,1]],IN='#060508',GI='#0b090e';
    // the shaft and its plate, below the cage
    const S0=T+H+8,PZ=S0+3;for(let k=-3;k<=3;k++){const w=7-2*Math.abs(k),L=8-(w>>1);for(let a=L;a<L+w;a++)Q(a,PZ+k,a===L||a===L+w-1||Math.abs(k)===3?C.SEAM:C.IRON)}Q(5,PZ,C.RIV);Q(11,PZ,C.RIV);if(hs(5)<.6)Q(10,PZ+2,C.RUST,0,2);// the diamond plate, flat on the wall, a rivet at each point, rust under it
    for(let row=S0;row<S0+8;row++){Q(7,row,C.FRD);Q(8,row,C.IRON);Q(9,row,C.SEAM);Q(7+((row+1)%3),row,C.FR)}Q(8,S0+8,C.IRON);Q(8,S0+9,C.SEAM);Q(6,PZ-1,C.FR);Q(10,PZ-1,C.FR);Q(6,PZ,C.SEAM);Q(10,PZ,C.SEAM);// the twisted shaft in front of it, a collar where the arm holds it, a knob at its foot
    Q(7,S0-1,C.IRON);Q(8,S0-1,C.IRON);Q(9,S0-1,C.SEAM);Q(8,S0-2,C.IRON);// it opens into the cage's foot
    // inside: the mouth (the top ring's circle) and the body below it
    W7.forEach((w,k)=>{if(k===0||k===6)return;for(let a=8-(w>>1)+1;a<8+(w>>1);a++)Q(a,T+k,IN)});for(let row=T+3;row<=T+6+H;row++){const dz=row-(T+H);const w=dz<=3?7:W7[dz+3];for(let a=8-(w>>1);a<=8+(w>>1);a++)Q(a,row,GI)}
    Q(7,T+3,'#1c1618');Q(8,T+4,'#2e2a30');Q(9,T+2,'#1c1618');Q(9,T+4,'#2e2a30');// a charred rag's end in the mouth, ash
    for(const[a,k]of BACK){Q(a,T+k,C.FRD,0,H+1);Q(a,T+k-3,C.FRD,0,3);Q(a,T+k-3,C.SEAM)}// back bars and spikes, standing higher
    for(const[a,row]of ringPx(T,'back'))Q(a,row,C.BR);// the back of the top ring: its top face catches the light
    for(const[a,row]of ringPx(T+H,'front'))Q(a,row,C.IRON,1);for(const[a,row]of ringPx(T+(H>>1),'front'))Q(a,row,C.FR,1);// the bottom ring and a band, their fronts
    for(const[a,k]of FRONT){const side=a===5||a===11;Q(a,T+k,side?C.FRD:C.IRON,1,H+1);Q(a,T+k-3,C.IRON,1,3);Q(a,T+k-3,C.SEAM,1)}// front and side bars and their spikes
    for(const[a,row]of ringPx(T,'front'))Q(a,row,C.BR,1);Q(7,T+6,C.IRONL,1);Q(8,T+(H>>1)+6,C.RIV,1);Q(8,T+H+6,C.SEAM,1)}
}});
