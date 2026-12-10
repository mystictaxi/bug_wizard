// PIECES: every placeable thing in the game, one entry per id. The id is the piece's one name everywhere:
// its file (src/props/furniture/<id>.js ...), its studio subject(s) and the design bible.
//   kind   furn: one furniture type in furn[] (FT name in ft), drawn tile by tile by drawFurnBase0
//          cover: furniture several tiles big drawn as one piece by drawCover (big bed, great table, rug)
//   label  what it's called on screen and in the studio
//   studio the studio subjects that show it (keys of STUDIO_SUBJECTS)
//   art    its look. For furn: art(x,y,i,j,k,u,f,R2,B0,B,rim,same,w,e,xa,xb,hs,disc,arcF) draws one tile of it at screen (x,y),
//          tile (i,j), index k, in art px of u screen px through R2(ax,ay,w,h,colour) (see drawFurnBase0 for the rest).
//          For cover: art(cv,u,x,y,R2,bp) draws the whole cover cv (bp: how far it has burned, 0..1).
//          wall: a wall piece (placeDecor), decor = its d.kind; art(d,u,lx,c,ctx,...) paints it into its cached image (see decoArt).
//          door: what fills a doorway, door = the doorway states it draws; art(d,x0,x1,yb,...) draws it inside the arch (see drawDoorSt).
//          column, hearth: drawn by shared code for every style (drawnBy names the function); no art of their own yet.
//          bug, boss, char: creatures; bug = the game's own kind name (m.kind, bestiary save key). A bug with its own file has
//          art(...) (and art2... for later stages), called from drawMite at the point its code used to be: it returns CONT to
//          let drawMite go on, anything else ends drawMite as the old code's return did.
// A sprite look can replace art later without the rest of the game knowing.
const PIECES={},CONT={};
function piece(id,o){if(PIECES[id])throw Error('piece '+id+' twice');o.id=id;return PIECES[id]=o}
// art by furniture type number, built on first use (FT is declared after this file)
let FURN_ART=null,COVER_ART=null,WALL_ART=null,DOOR_ART=null;
function pieceArt(){FURN_ART=[];COVER_ART=[];WALL_ART={};DOOR_ART={};
  for(const p of Object.values(PIECES)){if(!p.art)continue;
    if(p.kind==='furn'||p.kind==='cover'){(p.kind==='cover'?COVER_ART:FURN_ART)[FT[p.ft]]=p.art;if(p.ft2)FURN_ART[FT[p.ft2]]=p.art}
    else if(p.kind==='wall')WALL_ART[p.decor]=p.art;
    else if(p.kind==='door')for(const st of p.door)DOOR_ART[st]=p.art}
  return FURN_ART}
