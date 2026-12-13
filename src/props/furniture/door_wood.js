// Wooden door: furniture type FT.DOOR. Its tiles block and burn like any wooden furniture; the door itself is drawn whole, leaves and all,
// by the door template (src/world/wood-doors.js: wdDraw, in the depth pass), so a tile draws nothing here.
piece('door_wood',{kind:'furn',ft:'DOOR',label:"Wooden door (Action opens it; locked ones burn)",studio:['door_wood'],drawnBy:'wdDraw (src/world/wood-doors.js)',
art(x,y,i,j,k,u,f,R2,B0,B,rim,same,w,e,xa,xb,hs,disc,arcF){}});
