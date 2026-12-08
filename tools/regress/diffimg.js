// node tools/regress/diffimg.js before after file.png : writes out/diff-<file> (changed pixels in red over a dimmed 'before') and prints the count
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');const [a,b,f]=process.argv.slice(2);
(async()=>{const br=await chromium.launch(),p=await br.newPage();
const d=n=>'data:image/png;base64,'+fs.readFileSync(path.join(__dirname,'out',n,f)).toString('base64');
const r=await p.evaluate(async([A,B])=>{const ld=s=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src=s});const [x,y]=await Promise.all([ld(A),ld(B)]);
const c=document.createElement('canvas');c.width=x.width;c.height=x.height;const g=c.getContext('2d');g.drawImage(x,0,0);const P=g.getImageData(0,0,c.width,c.height);
g.clearRect(0,0,c.width,c.height);g.drawImage(y,0,0);const Q=g.getImageData(0,0,c.width,c.height);let n=0,bx=[1e9,1e9,-1,-1];
for(let i=0;i<P.data.length;i+=4){const dd=Math.abs(P.data[i]-Q.data[i])+Math.abs(P.data[i+1]-Q.data[i+1])+Math.abs(P.data[i+2]-Q.data[i+2]);const px=(i/4)%c.width,py=Math.floor(i/4/c.width);
if(dd){n++;P.data[i]=255;P.data[i+1]=0;P.data[i+2]=0;bx=[Math.min(bx[0],px),Math.min(bx[1],py),Math.max(bx[2],px),Math.max(bx[3],py)]}else{P.data[i]>>=2;P.data[i+1]>>=2;P.data[i+2]>>=2}}
g.putImageData(P,0,0);return {n,bx,url:c.toDataURL()}},[d(a),d(b)]);
fs.writeFileSync(path.join(__dirname,'out','diff-'+f),Buffer.from(r.url.split(',')[1],'base64'));console.log(f,r.n,'pixels differ, box',r.bx);await br.close()})();
