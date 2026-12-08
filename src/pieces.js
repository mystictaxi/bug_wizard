// PIECES: every placeable thing in the game, one entry per id. The id is the piece's one name everywhere:
// its file (src/props/furniture/<id>.js ...), its studio subject(s) and the design bible.
//   kind   furn: one furniture type in furn[] (FT name in ft), drawn tile by tile by drawFurnBase0
//          cover: furniture several tiles big drawn as one piece by drawCover (big bed, great table, rug)
//   label  what it's called on screen and in the studio
//   studio the studio subjects that show it (keys of STUDIO_SUBJECTS)
//   art    its look. For furn: art(x,y,i,j,k,u,f,R2,B0,B,rim,same,w,e,xa,xb,hs,disc,arcF) draws one tile of it at screen (x,y),
//          tile (i,j), index k, in art px of u screen px through R2(ax,ay,w,h,colour) (see drawFurnBase0 for the rest).
//          For cover: art(cv,u,x,y,R2,bp) draws the whole cover cv (bp: how far it has burned, 0..1).
// A sprite look can replace art later without the rest of the game knowing.
const PIECES={};
function piece(id,o){if(PIECES[id])throw Error('piece '+id+' twice');o.id=id;return PIECES[id]=o}
// art by furniture type number, built on first use (FT is declared after this file)
let FURN_ART=null,COVER_ART=null;
function pieceArt(){FURN_ART=[];COVER_ART=[];for(const p of Object.values(PIECES))if(p.ft&&p.art)(p.kind==='cover'?COVER_ART:FURN_ART)[FT[p.ft]]=p.art;return FURN_ART}
