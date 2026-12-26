// Territories: every roaming enemy has a home (where it was placed) and a radius from its stats (TERR, data/creatures.json).
// It wanders inside it, bending back as it nears the edge, and chases you only while you're inside it (plus TERR_PAD tiles):
// once you're past its border it gives up and goes home. Spaced homes keep a fight to the one whose ground you're on.
const TERR_PAD=3;
function terrSet(e,r){if(r>0)e.terr={x:e.x,y:e.y,r}}
/* you're past its border, or in a sanctuary (src/player/sanctuary.js): it lets you go */function terrLost(e){const h=e.terr;return SANC.hid||!!h&&Math.hypot(P.x-h.x,P.y-h.y)>h.r+TERR_PAD}
/* its distance from home, as a share of its radius */function terrFar(e){const h=e.terr;return h?Math.hypot(e.x-h.x,e.y-h.y)/h.r:0}
/* a wandering heading, bent home once it's past .7 of the way to its edge (fully at the edge) */
function terrWander(e,a,dt){const h=e.terr;if(!h)return a;const f=terrFar(e);if(f<.7)return a;let df=Math.atan2(h.y-e.y,h.x-e.x)-a;while(df>Math.PI)df-=6.283;while(df<-Math.PI)df+=6.283;return a+df*Math.min(1,(f-.7)/.3*dt*3)}
