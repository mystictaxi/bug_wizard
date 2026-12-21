// MAP EDITOR IMAGES: the map's own pictures (paint.assets: ground textures, rocks, trees, plants, props), loaded as images once
const EDA={img:{}};/* data URL -> a loaded Image */
function edImg(u){if(!u||typeof u!=='string')return null;let I=EDA.img[u];if(!I){I=EDA.img[u]=new Image();I.onload=()=>{edAssetsChanged(1)};I.src=u}return I.complete&&I.naturalWidth?I:null}
function edAssetsLoad(){const A=ED.doc.paint.assets;if(!A)return;for(const T of A.tex||[])(T.img||[]).forEach(edImg);for(const Q of A.pieces||[]){edImg(Q.img);edImg(Q.can)}}
function edAssetsChanged(quiet){if(!ED.doc)return;if(!quiet)edChanged();else edDraw();edSideDraw()}
