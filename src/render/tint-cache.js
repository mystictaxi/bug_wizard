const HURT_RED='#6e2a36',RED_TINT=new WeakMap();function redTint(spr){let c=RED_TINT.get(spr);if(c)return c;c=document.createElement('canvas');c.width=spr.width;c.height=spr.height;const g=c.getContext('2d');g.drawImage(spr,0,0);g.globalCompositeOperation='source-atop';g.fillStyle='#ff3a3a';g.fillRect(0,0,c.width,c.height);RED_TINT.set(spr,c);return c}
const MUC=new Map();function MU(c){if(typeof c!=='string'||c[0]!=='#')return c;let v=MUC.get(c);if(v)return v;let h=c.slice(1);if(h.length===3)h=h.replace(/./g,'$&$&');const r=parseInt(h.slice(0,2),16),g=parseInt(h.slice(2,4),16),b=parseInt(h.slice(4,6),16);
  if(r>200&&r-b>70)v=c;else{const L=.3*r+.59*g+.11*b,m=(x,d)=>Math.round(((L+(x-L)*.42)*.84+d*.16)*.9);v='#'+[m(r,92),m(g,86),m(b,96)].map(x=>Math.max(0,Math.min(255,x)).toString(16).padStart(2,'0')).join('')}
  MUC.set(c,v);return v}
/* a smouldering tile (caught, not yet burning): scorched patches and pulsing embers on it */
