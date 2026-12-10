// Tapestry: a wall piece (placeDecor), painted once into its cached image by decoArt, which ages and lights it.
piece('tapestry',{kind:'wall',decor:"tapestry",label:"Tapestry",studio:['tapestry'],
art(d,u,lx,c,ctx,x0,yb,sc,R,hs,topZ,IRON,STONE2,GILT,rot,wallPat,cloth){
// frayed threads
  if(d.kind==='tapestry'){// a wide tapestry: border, a dim scene of trees and figures, frayed hem; holes eaten through it with the rot
    const zt=Math.min(topZ,56),hh=24,a=3,w=26,cl=d.cl;R(a-1,zt,w+2,2,sc(IRON));cloth(a,zt,w,hh,cl.map(v=>v*.75),0);R(a+2,zt-hh+6,w-4,hh-8,sc([52,56,60]));
    R(a+2,zt-hh+6,w-4,4,sc([40,58,44]));for(let q=0;q<4;q++){const tx=a+4+q*6;R(tx,zt-hh+9,1,5,sc([46,36,28]));R(tx-2,zt-hh+13,5,4,sc([36,62,44]))}
    R(a+9+d.v,zt-hh+8,2,5,sc([120,100,80]));R(a+9+d.v,zt-hh+13,2,1,sc([150,120,90]));R(a+15-d.v,zt-hh+8,2,4,sc([90,40,40]));
    for(let q=0;q<rot*2;q++)R(a+3+Math.floor(hs(q+11)*(w-6)),zt-hh+7+Math.floor(hs(q+19)*(hh-11)),2+(q%2),2,'#06070e')}
}});
