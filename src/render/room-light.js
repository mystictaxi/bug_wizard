// WELL-LIT ROOMS: a room set to it (the editor's room panel, Light; "light":"lit" on a region in a level's JSON) is lit from wall to wall, with no ring
// of dark round his torch and no shadows behind its columns. The light has no source and no direction: every reading of the light (floor, walls, columns,
// creatures, sight) adds ROOML.v inside such a room. Any other room keeps the dark. The monster arena and the upgrade room are lit this way too.
const ROOML={v:.94/* how much of the dark it lifts */,g:.26/* how much it brightens stone (flameInk) */,of:null,L:[]};
const IN_LIGHT=[['','Dark past his torch'],['lit','Well lit, wall to wall']];
/* the lit rooms of the map: [room, x0, y0, x1, y1] for each of their boxes, walls round them counted in */
function roomLits(){if(!L1M||!L1R||ARENA()&&ARN.dark)return[];if(ROOML.of!==L1R){ROOML.of=L1R;ROOML.L=[];for(const r of L1R)if(r&&r.i>=0&&L1.regions[r.i]&&L1.regions[r.i].light==='lit')for(const[x,y,w,h]of r.rects)ROOML.L.push([r.i,x-1,y-1,x+w+1,y+h+1])}return ROOML.L}
/* the lit room at a spot, or -1 */
function roomLitAt(x,y){const L=roomLits();for(let q=0;q<L.length;q++){const b=L[q];if(x>=b[1]&&x<=b[3]&&y>=b[2]&&y<=b[4])return b[0]}return-1}
const roomLitV=(x,y)=>roomLitAt(x,y)>=0?ROOML.v:0;
/* he and a spot are in the same lit room: nothing in it hides from him */
function roomLitSee(x,y){const a=roomLitAt(P.x,P.y);return a>=0&&roomLitAt(x,y)===a}
/* fill the lit rooms' floors on c: his own whole, another only as far as he can see into it (clip) */
function roomLitFill(c,ink,clip){const L=roomLits();if(!L.length)return;const me=roomLitAt(P.x,P.y);for(const own of[1,0]){const Q=L.filter(b=>b[0]===me===!!own);if(!Q.length)continue;c.save();if(!own)clip(c);c.beginPath();for(const[,x0,y0,x1,y1]of Q){const a=Math.round(X(x0)+shx),b=Math.round(Y(y0)+shy);c.rect(a,b,Math.round(X(x1)+shx)-a,Math.round(Y(y1)+shy)-b)}c.fillStyle=ink;c.fill();c.restore()}}
