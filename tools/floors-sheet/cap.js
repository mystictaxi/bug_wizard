// floors sheet: every floor texture, an in-game crop of it lit by the torch, and the level 1 rooms it's used in
const L=require('../objects-sheet/lib');const fs=require('fs');process.chdir(__dirname);fs.mkdirSync('cap',{recursive:true});
const NM={0:'Chamber flagstone',1:'Hall flagstone',flag:'Flagstone',grand:'Grand flagstone',run:'Runner',brick:'Brick',slate:'Slate',dirt:'Dirt',plank:'Planks',boards:'Boards',drain:'Drain stone',checker:'Checkerboard',tile:'Tile',cobble:'Cobble',inlaid:'Inlaid stone',nave:'Nave aisle'};
(async()=>{const {b,p}=await L.open();const use={};const best={};
for(const seed of[11,5,7]){
  const r=JSON.parse(await p.evaluate(a=>EV(a),`window.L1FORCE=1;window.BOSSFORCE=0;MODE='flame';muted=true;mapSeed=${seed};start();state='paused';ov.classList.add('hide');if(!FLOORT)buildFloor();
   (()=>{const fl=k=>{const v=solid[k];return v===1||v===12||v===9?-1:flOv&&flOv[k]>=0?flOv[k]:ftheme[cellOf[k]]|0};const per={};
    for(let k=0;k<N;k++){const f=fl(k);if(f<0)continue;const rm=L1R[cellOf[k]];if(!rm)continue;const key=f+'|'+rm.name;per[key]=(per[key]||0)+1}
    /* a clear 4x3 patch of each floor, as open as possible */const spot={};
    for(let j=2;j<H-6;j++)for(let i=2;i<W-6;i++){const f=fl(i+j*W);if(f<0)continue;let ok=true;for(let b2=0;b2<3&&ok;b2++)for(let a=0;a<4&&ok;a++){const k=i+a+(j+b2)*W;if(fl(k)!==f||solid[k]||furn[k])ok=false}if(!ok)continue;
      {let sc=0;for(let b2=-3;b2<6;b2++)for(let a=-3;a<7;a++){const k=i+a+(j+b2)*W;if(fl(k)===f&&!solid[k]&&!furn[k])sc++}sc-=1000;for(let b2=3;b2<8;b2++)for(let a=-1;a<5;a++){const v=solid[i+a+(j+b2)*W];if(v===1||v===12)sc-=8}if(!spot[f]||sc>spot[f][2])spot[f]=[i,j,sc]}
      for(let b2=-2;b2<8&&ok;b2++)for(let a=-2;a<6;a++){const k=i+a+(j+b2)*W;if(solid[k]===1||solid[k]===12){ok=false;break}}if(!ok)continue;
      let sc=0;for(let b2=-3;b2<6;b2++)for(let a=-3;a<7;a++){const k=i+a+(j+b2)*W;if(fl(k)===f&&!solid[k]&&!furn[k])sc++}if(!spot[f]||sc>spot[f][2])spot[f]=[i,j,sc]}
    return JSON.stringify({per,spot,K:FLOORK})})()`));
  for(const[key,n]of Object.entries(r.per)){const[f,rm]=key.split('|');(use[f]||(use[f]={}))[rm]=(use[f][rm]||0)+n}
  for(const[f,s]of Object.entries(r.spot))if(!best[f]||s[2]>best[f].s[2])best[f]={seed,s};
  NM.K=r.K}
const K=NM.K,name=f=>f<2?NM[f]:NM[K[f-2]]||K[f-2],out=[];
for(let f=0;f<2+K.length;f++){const rooms=use[f]?Object.entries(use[f]).filter(([,n])=>n>=4).sort((a,b)=>b[1]-a[1]).map(([r])=>r):[];
  const file=`cap/${f}.png`;
  if(best[f]&&rooms.length){const{seed,s}=best[f];const box=JSON.parse(await p.evaluate(a=>EV(a),`mapSeed=${seed};start();state='paused';ov.classList.add('hide');mites.length=0;beetles.length=0;foes.length=0;cents.length=0;
     const cx=${s[0]}+2,cy=${s[1]}+1.5;P.x=cx;P.y=cy+3.2;P.inv=99;t=1.05;camX=cx;camY=cy;for(let i=0;i<3;i++)draw();JSON.stringify([X(cx),Y(cy)])`));
    const side=53*3.6;await p.screenshot({path:file,clip:{x:box[0]-side/2,y:box[1]-side/2,width:side,height:side}});out.push({sec:'Level 1',name:name(f),rooms,file})}
  else{const url=await p.evaluate(a=>EV(a),`(()=>{const c=document.createElement('canvas');c.width=c.height=192;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(FLOORT[${f}],0,0,64,48,0,0,256,192);return c.toDataURL()})()`);
    fs.writeFileSync(file,Buffer.from(url.split(',')[1],'base64'));out.push({sec:'Not used in level 1 (raw texture, unlit)',name:name(f),rooms:[],file})}}
fs.writeFileSync('cap/index.json',JSON.stringify(out,null,1));await b.close()})();
