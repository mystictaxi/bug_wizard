# builds bot/headless.html from the live game with test hooks: BOT input override, headless stepping, env getters
import sys
s=open('index.html').read()
def R(a,b):
    global s
    assert s.count(a)==1,a[:60];s=s.replace(a,b)
R("if(state!=='title'){if(SWAYTEST)swayTestPin();const cs=camSnap();","if(state!=='title'&&!window.BOTRUN){if(SWAYTEST)swayTestPin();const cs=camSnap();")
R("if(state==='play'&&!(STUDIO&&STUDIO.pause)&&!cartMenuOn&&!arenaHeld()&&!INSPECT&&!(window.EDV&&EDV.on))update(dt);","if(state==='play'&&!(STUDIO&&STUDIO.pause)&&!cartMenuOn&&!arenaHeld()&&!INSPECT&&!(window.EDV&&EDV.on)&&!window.BOTRUN)update(dt);")
names=['P','nests','mites','beetles','foes','cents','hearths','solid','W','H','N','state','t','cleared','score','folk','winT','water','charges','drops','crates','rainbows','spore','acid','gas','sticky','slick','fire','SX','SY','EX','EY','webT','webB','kills','job','tally','lvl','mother','fungi','covers','coverOf','fburn','closets']
g=','.join(f'get {n}(){{return typeof {n}==="undefined"?undefined:{n}}}' for n in names)
fns='isSolid,canStep,useShield,dropBomb,dropBait,flameR,tileX,tileY'
R("if(location.hash==='#dbg')window.DBG={","if(location.hash==='#dbg')window.DBG={env:()=>window.__ENV(),step:(n,dt)=>{let k=0;for(;k<n&&state==='play';k++){update(dt);if(hitstop>0)hitstop=0}return k},")
R("function hurtPlayer(d,src){","function hurtPlayer(d,src){if(window.DMG&&!(P.inv>0||P.shield>0||introT>0||state!=='play')){const s=(new Error().stack.split('\\n')[2]||'').replace(/.*bot.html:/,'').replace(/\\)$/,'');window.DMG[s]=(window.DMG[s]||0)+d}")
R("function hazard(rate,dt,why){if(P.shield>0)return;","function hazard(rate,dt,why){if(P.shield>0)return;if(window.HZ){const k=why+(P.armor>0?'(armor)':'(HP)');window.HZ[k]=(window.HZ[k]||0)+(P.armor>0?rate*dt:1)}")
open('bot/headless.html','w').write(s)
print('ok')
