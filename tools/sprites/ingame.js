// node ingame.js edited.png out.png : load an edited sheet, start Level 1, frame a crate and screenshot
const L=require('../objects-sheet/lib');const fs=require('fs');(async()=>{const {b,p}=await L.open();const url='data:image/png;base64,'+fs.readFileSync(process.argv[2]).toString('base64');
const r=await p.evaluate(a=>EV(a),`localStorage.setItem('wx_sprpng',${JSON.stringify(url)});localStorage.removeItem('wx_sprlay');sprBoot().then(n=>window.__n=n);0`);await p.waitForTimeout(1500);
console.log(await p.evaluate(a=>EV(a),`window.L1FORCE=1;MODE='flame';muted=true;mapSeed=3;start();state='paused';ov.classList.add('hide');mites.length=0;beetles.length=0;foes.length=0;cents.length=0;
 let k0=-1;for(let k=0;k<N;k++)if(furn[k]===FT.CRATE&&furn[k+1]===FT.BARREL&&!solid[k+W]){k0=k;break}if(k0<0)for(let k=0;k<N;k++)if(furn[k]===FT.CRATE&&!solid[k+W]&&!solid[k+W+W]){k0=k;break}
 const x=k0%W,y=(k0/W)|0;P.x=x+.5;P.y=y+1.7;P.inv=99;camX=x;camY=y;t=1.05;for(let i=0;i<3;i++)draw();JSON.stringify([window.__n,SPR.mine,x,y])`));
await p.screenshot({path:process.argv[3]});await b.close()})();
