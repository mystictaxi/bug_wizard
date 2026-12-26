// ---------- sound (synthesized placeholders) ----------
let AC=null,verbIn=null,verbWet=null,verbWetC=null,master=null,noiseBuf=null,flameG=null,flameBP=null,rollG=null,rollF=null,muted=false;const lastS={};
try{muted=localStorage.getItem('wx_mute')==='1'}catch(e){}
let unlockEl=null;
function unlockAudio(){try{if(navigator.audioSession&&navigator.audioSession.type!=='playback')navigator.audioSession.type='playback'/* iOS 17+: play through the silent switch */}catch(e){}audioInit();if(!AC)return;try{if(AC.state!=='running')AC.resume();const b=AC.createBuffer(1,1,22050),src=AC.createBufferSource();src.buffer=b;src.connect(AC.destination);src.start(0)}catch(e){}
  try{if(!unlockEl){unlockEl=document.createElement('audio');unlockEl.setAttribute('playsinline','');unlockEl.loop=true;unlockEl.src='data:audio/wav;base64,UklGRmQGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YUAGAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA'/* a fifth of a second of real silence: an empty file ends at once and lets the silent switch mute the game again */;}const pr=unlockEl.play();if(pr&&pr.catch)pr.catch(()=>{})}catch(e){}}
/* every gesture until sound is truly on: iOS only lets a tap's END (touchend/click) start audio, and plays WebAudio through the silent switch only while the silent <audio> loop runs, so keep retrying both until both are going */
['pointerdown','pointerup','touchend','click','keydown'].forEach(ev=>addEventListener(ev,()=>{if(!AC||AC.state!=='running'||!unlockEl||unlockEl.paused)unlockAudio()},true));
/* back from the background (a phone call, another app, the screen locked): iOS leaves the context 'interrupted' until it is resumed */document.addEventListener('visibilitychange',()=>{if(!document.hidden&&AC&&AC.state!=='running')try{AC.resume()}catch(e){}});
function audioInit(){if(AC){if(AC.state==='suspended')AC.resume();return}try{AC=new(globalThis.AudioContext||globalThis.webkitAudioContext)();master=AC.createGain();master.gain.value=muted?0:.55;master.connect(AC.destination);
  {const sr=AC.sampleRate,len=Math.floor(sr*2.4),ir=AC.createBuffer(2,len,sr);for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);for(let i=0;i<len;i++){const tt=i/len;d[i]=(Math.random()*2-1)*Math.pow(1-tt,3.2)*(i<sr*.012?0:1)}}
   const verb=AC.createConvolver();verb.buffer=ir;const pre=AC.createBiquadFilter();pre.type='lowpass';pre.frequency.value=3200;const wet=AC.createGain();wet.gain.value=.38;verbWet=wet;master.connect(pre);verbIn=pre;pre.connect(verb);verb.connect(wet);wet.connect(AC.destination)}
  {/* the crypt: a long, heavy vault reverb on every sound (owner, Dec 10); off until ambOut turns it up */const sr=AC.sampleRate,len=Math.floor(sr*5),ir=AC.createBuffer(2,len,sr);for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);for(let i=0;i<len;i++){const tt=i/len;d[i]=(Math.random()*2-1)*Math.pow(1-tt,2.4)*(i<sr*.03?0:1)}}
   const v2=AC.createConvolver();v2.buffer=ir;const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2200;const w2=AC.createGain();w2.gain.value=0;verbWetC=w2;verbIn.connect(lp);lp.connect(v2);v2.connect(w2);w2.connect(AC.destination)}
  const len=AC.sampleRate;noiseBuf=AC.createBuffer(1,len,AC.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;
  const src=AC.createBufferSource();src.buffer=noiseBuf;src.loop=true;flameBP=AC.createBiquadFilter();flameBP.type='bandpass';flameBP.frequency.value=800;flameBP.Q.value=.7;flameG=AC.createGain();flameG.gain.value=0;src.connect(flameBP);flameBP.connect(flameG);flameG.connect(master);src.start()}catch(e){AC=null}}
// sfx.wet: an extra send into the hall reverb for the sound being played (footsteps ring out in the stone rooms)
function wetSend(g){if(!(sfx.wet>0)||!verbIn)return;const w=AC.createGain();w.gain.value=sfx.wet;g.connect(w);w.connect(verbIn)}
function setMute(m){muted=m;try{localStorage.setItem('wx_mute',m?'1':'0')}catch(e){}if(master)master.gain.value=m?0:.55}
function noise(dur,f,type,vol,q,f2,delay=0){const t0=AC.currentTime+delay,s=AC.createBufferSource();s.buffer=noiseBuf;const fl=AC.createBiquadFilter();fl.type=type;fl.frequency.setValueAtTime(f,t0);if(f2)fl.frequency.exponentialRampToValueAtTime(f2,t0+dur);fl.Q.value=q||1;
  const g=AC.createGain();g.gain.setValueAtTime(vol,t0);g.gain.exponentialRampToValueAtTime(.001,t0+dur);s.connect(fl);fl.connect(g);g.connect(master);wetSend(g);s.start(t0,Math.random()*.4);s.stop(t0+dur+.05)}
/* drag: a held, grating noise for something heavy pushed over stone; it swells in, judders (stick and slip) and fades, and calls overlap so a long push sounds unbroken */
function drag(dur,f,vol,q){const t0=AC.currentTime,s=AC.createBufferSource();s.buffer=noiseBuf;const fl=AC.createBiquadFilter();fl.type='bandpass';fl.frequency.setValueAtTime(f,t0);fl.Q.value=q||1.6;
  const g=AC.createGain();g.gain.setValueAtTime(.0001,t0);g.gain.linearRampToValueAtTime(vol,t0+.05);for(let tt=.07;tt<dur-.06;tt+=.03+Math.random()*.03){g.gain.linearRampToValueAtTime(vol*(.45+Math.random()*.75),t0+tt);fl.frequency.linearRampToValueAtTime(f*(.85+Math.random()*.3),t0+tt)}
  g.gain.linearRampToValueAtTime(.0001,t0+dur);s.connect(fl);fl.connect(g);g.connect(master);wetSend(g);s.start(t0,Math.random()*.4);s.stop(t0+dur+.05)}
/* hiss: breath that swells in and dies away through a filter sliding from f to f2; rat: how many times a second it flutters (a rattle), or 0 */
function hiss(dur,f,f2,vol,rat=0,type='highpass',q=.7,delay=0){const t0=AC.currentTime+delay,s=AC.createBufferSource(),fl=AC.createBiquadFilter(),g=AC.createGain();s.buffer=noiseBuf;s.loop=true;fl.type=type;fl.Q.value=q;fl.frequency.setValueAtTime(f,t0);fl.frequency.exponentialRampToValueAtTime(f2,t0+dur);
  g.gain.setValueAtTime(.0001,t0);if(rat){const n=Math.floor(dur*rat);for(let k=0;k<n;k++){const u=(k+.2)/n,v=vol*Math.min(1,u*2.5,(1-u)*4);g.gain.linearRampToValueAtTime(Math.max(.0001,v),t0+(k+.25)/rat);g.gain.linearRampToValueAtTime(Math.max(.0001,v*.15),t0+(k+.85)/rat)}}else{g.gain.linearRampToValueAtTime(vol,t0+dur*.3);g.gain.setValueAtTime(vol,t0+dur*.5)}
  g.gain.linearRampToValueAtTime(.0001,t0+dur);s.connect(fl);fl.connect(g);g.connect(master);wetSend(g);s.start(t0,Math.random()*.4);s.stop(t0+dur+.05)}
/* skitter: a burst of 2 to 4 tiny bandpassed ticks. Baked once into 8 short clips (same ticks, same filter, same 20 ms fall) and played as one source, a gain and a pan: building 8 to 16 audio nodes per call, up to 40 calls a second in a nest fight, stalled the game (Dec 5) */
function skitterBake(){const sr=AC.sampleRate,B=[];for(let v=0;v<8;v++){const len=Math.ceil(sr*.15),buf=AC.createBuffer(1,len,sr),a=buf.getChannelData(0),n=2+Math.floor(Math.random()*3);
    for(let k=0;k<n;k++){const o=Math.floor(sr*k*rnd(.012,.03)),f=rnd(2800,6000),w0=6.2832*f/sr,al=Math.sin(w0)/(2*1.4),a0=1+al,b0=al/a0,b2=-al/a0,a1=-2*Math.cos(w0)/a0,a2=(1-al)/a0,g0=rnd(.6,1),m=Math.min(len-o,Math.floor(sr*.05));let x1=0,x2=0,y1=0,y2=0;
      for(let q=0;q<m;q++){const x=Math.random()*2-1,y=b0*x+b2*x2-a1*y1-a2*y2;x2=x1;x1=x;y2=y1;y1=y;const tt=q/sr,env=tt<.02?g0*Math.pow(.001/g0,tt/.02):.001;a[o+q]+=y*env}}B.push(buf)}return B}
function skitter(vol,pan){if(!AC||muted)return;const now=AC.currentTime;if(now-(skitter.t||0)<1/30)return;skitter.t=now;if(!skitter.B)skitter.B=skitterBake();
  const s=AC.createBufferSource();s.buffer=skitter.B[Math.floor(Math.random()*8)];const g=AC.createGain();g.gain.value=vol;s.connect(g);let out=g;if(AC.createStereoPanner){const pn=AC.createStereoPanner();pn.pan.value=clamp(pan+rnd(-.15,.15),-1,1);g.connect(pn);out=pn}out.connect(master);s.start(now);s.stop(now+.16)}
function tone(f,dur,type,vol,f2,delay=0){const t0=AC.currentTime+delay,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t0);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t0+dur);
  g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(vol,t0+.01);g.gain.exponentialRampToValueAtTime(.001,t0+dur);o.connect(g);g.connect(master);wetSend(g);o.start(t0);o.stop(t0+dur+.05)}
/* the crash of a roar the bosses share; k: how much of its length */function oldRoar(k=1){noise(1.6*k,900,'bandpass',.9,1.2,140);tone(70,1.5*k,'sawtooth',.35,28);tone(104,1.1*k,'square',.12,40,.05*k);noise(.5*k,3000,'highpass',.25,.7,800)}
/* one beat of huge leather wings: the air heaved down in a deep swelling whoosh, then its lighter rush off the tips of them. It swells, it never starts with a bang */
function bigFlap(vol){const t0=AC.currentTime,k=rnd(.92,1.08),out=AC.createGain();out.gain.value=vol;out.connect(master);wetSend(out);
  for(const[type,q,F,v,up,end,d]of[['bandpass',.8,[170,560,190],1,.14,.66,0],['lowpass',.7,[120,260,80],.9,.12,.55,0],['bandpass',.9,[700,1700,600],.3,.12,.46,.09]]){const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain(),a=t0+d;s.buffer=noiseBuf;s.loop=true;f.type=type;f.Q.value=q;
    f.frequency.setValueAtTime(F[0]*k,a);f.frequency.exponentialRampToValueAtTime(F[1]*k,a+up);f.frequency.exponentialRampToValueAtTime(F[2]*k,a+end);g.gain.setValueAtTime(.0001,a);g.gain.linearRampToValueAtTime(v,a+up);g.gain.exponentialRampToValueAtTime(.001,a+end);s.connect(f);f.connect(g);g.connect(out);s.start(a,Math.random()*.4);s.stop(a+end+.03)}}
/* bigRoar: a great beast's roar, dur s long. It swells up out of a growl, never starts with a bang: two rough low voices and a sub under them, and breath, all shaken by a rattle deep in the throat, driven hard, then shaped by a
   jaw that opens (the formants climb) and closes again. f: how low its voice is, Hz, at its middle */
const ROAR_DRIVE=(()=>{const c=new Float32Array(513);for(let i=0;i<513;i++)c[i]=Math.tanh((i/256-1)*3.2);return c})();
/* hurt: it cries out instead: up at once, its voice breaking, then sinking away in a long shaken moan */function bigRoar(dur,f,vol,hurt=0,sl=1/* played back that fast: .5 half speed, and an octave down with it */){dur/=sl;f*=sl;const t0=AC.currentTime,G=v=>{const g=AC.createGain();g.gain.value=v;return g},line=(p,L)=>{p.setValueAtTime(L[0][1],t0);for(const[u,v]of L.slice(1))p.linearRampToValueAtTime(v,t0+dur*u)},on=[];
  const osc=(type,L,v,to)=>{const o=AC.createOscillator(),g=G(v);o.type=type;line(o.frequency,L);o.connect(g);g.connect(to);on.push(o);return o},body=G(1),rat=G(.62),out=G(0),k=rnd(.94,1.06)*f,P=m=>(hurt?[[0,.8],[.09,1.7],[.2,1.3],[.27,1.55],[.45,1.05],[.52,1.18],[.75,.78],[1,.42]]:[[0,.62],[.22,1.18],[.5,1],[1,.5]]).map(([u,v])=>[u,v*k*m]);
  const V=[osc('sawtooth',P(1),.5,body),osc('sawtooth',P(1.49),.3,body),osc('square',P(.5),.32,body)];
  /* its voice cracks and wavers */const w=AC.createOscillator(),wg=G(k*(hurt?.09:.05));w.frequency.value=(hurt?rnd(4.5,5.5):rnd(6,8))*sl;w.connect(wg);for(const o of V)wg.connect(o.frequency);on.push(w);
  const n=AC.createBufferSource(),ng=G(0);n.buffer=noiseBuf;n.loop=true;n.playbackRate.value=sl;line(ng.gain,[[0,.12],[.2,.5],[.6,.42],[1,.7]]);n.connect(ng);ng.connect(body);on.push(n);
  /* the rattle: quick at its loudest, slowing as it runs out of breath */osc('sawtooth',[[0,19],[.25,31],[.6,26],[1,12]].map(([u,v])=>[u,v*sl]),.38,rat.gain);
  const d=AC.createWaveShaper();d.curve=ROAR_DRIVE;body.connect(rat);rat.connect(d);
  for(const[L,q,v]of[[[[0,260],[.22,620],[.55,520],[1,240]],2.2,1],[[[0,700],[.22,1450],[.55,1150],[1,560]],2.6,.95],[[[0,1700],[.22,2900],[.55,2400],[1,1500]],2.2,.42]]){const b=AC.createBiquadFilter(),g=G(v);b.type='bandpass';b.Q.value=q;line(b.frequency,L.map(([u,v])=>[u,v*Math.sqrt(sl)]));d.connect(b);b.connect(g);g.connect(out)}
  {const b=AC.createBiquadFilter(),g=G(.3);b.type='lowpass';b.frequency.value=150;d.connect(b);b.connect(g);g.connect(out)}/* what is felt more than heard */
  line(out.gain,[[0,.0001],...hurt?[[.05,vol*.8],[.1,vol]]:[[.07,vol*.35],[.2,vol]],[.52,vol*.85],[.8,vol*.35],[1,.0001]]);out.connect(master);wetSend(out);for(const o of on){o.start(t0);o.stop(t0+dur+.05)}}
/* gvox: a throat, not a synth (owner, Dec 11: the ghoul sounds were weird). A buzzy glottal source (sawtooth, slow wobble and a shaky vibrato)
   plus breath, both through two vowel formants that slide from F to F2 (e.g. an "oh" closing to "uh"), so it reads as a voice. */
function gvox(f0,f1,dur,vol,F,F2,breath=.5,d=0){vol*=.65;/* owner, Dec 11: a little quieter */f0*=1.3;f1*=1.3;F=F.map(v=>v*1.12);F2=F2.map(v=>v*1.12);/* and a little higher (owner, Dec 11) */const t0=AC.currentTime+d,o=AC.createOscillator(),lf=AC.createOscillator(),lg=AC.createGain(),sh=AC.createOscillator(),sg=AC.createGain(),src=AC.createBufferSource(),bg=AC.createGain(),mix=AC.createGain(),out=AC.createGain(),lp=AC.createBiquadFilter();
  o.type='sawtooth';o.frequency.setValueAtTime(f0,t0);o.frequency.linearRampToValueAtTime(f0*1.06,t0+dur*.25);o.frequency.exponentialRampToValueAtTime(f1,t0+dur);
  lf.frequency.value=rnd(4.5,6.5);lg.gain.value=f0*.035;lf.connect(lg);lg.connect(o.frequency);sh.type='square';sh.frequency.value=rnd(17,23);sg.gain.value=f0*.05;sh.connect(sg);sg.connect(o.frequency);
  src.buffer=noiseBuf;bg.gain.value=breath;src.connect(bg);o.connect(mix);bg.connect(mix);lp.type='lowpass';lp.frequency.value=2200;
  for(let i=0;i<2;i++){const b=AC.createBiquadFilter(),g=AC.createGain();b.type='bandpass';b.Q.value=i?7:5;b.frequency.setValueAtTime(F[i],t0);b.frequency.linearRampToValueAtTime(F2[i],t0+dur);g.gain.value=i?.55:1;mix.connect(b);b.connect(g);g.connect(lp)}
  lp.connect(out);out.gain.setValueAtTime(.0001,t0);out.gain.exponentialRampToValueAtTime(vol,t0+Math.min(.18,dur*.25));out.gain.setValueAtTime(vol,t0+dur*.55);out.gain.exponentialRampToValueAtTime(.001,t0+dur);out.connect(master);wetSend(out);
  for(const n of[o,lf,sh])n.start(t0);src.start(t0,Math.random()*.4);for(const n of[o,lf,sh,src])n.stop(t0+dur+.05)}
const GAP={dflap:.2,snhiss:.5,snslide:.12,snrear:.15,snwarn:.4,snrattle:.4,snstrike:.1,snbite:.1,snwrap:.3,snsqueeze:.3,snhurt:.35,kill:.06,killbig:.1,gmhurt:.32,gmspot:.6,gmchirp:.1,gmwarn:.3,gmsnap:.15,gmcrawl:.08,scrape:.2,scrapelt:.2,smashpot:.04,tollbell:1.6,rattle:.3,creak:.3,hchomp:.25,hglide:.4,hgroan:2.5,hpuke:.8,hburp:.6,hgurgle:.8,tink:.07,scuff:.15,squish:.05,squeal:.08,splat:.045,hurt:.15,crack:.05,bonetumble:.12,eat:.08,sizzle:.25,snuff:.07,curl:.1,place:.05};
/* a sound from further off: the same, quieter (v 0..1) */
function sfxAt(name,v){if(!AC||muted){if(window.BOTEAR)BOTEAR(name,v);return}sfx.v=v;try{const sv=master,g=AC.createGain();g.gain.value=v;g.connect(sv);master=g;try{sfx(name)}finally{master=sv}}finally{sfx.v=null}}
/* a creature's call: fires name every a..b seconds while on is true, loudest close and still audible out to hear tiles. Any creature can use it (m.vt holds its timer) */
const voiceVol=(d,hear)=>d>=hear?0:.3+.7*(1-d/hear)**.7;
function voiceTick(m,d,dt,o){if(STUDIO||d>o.hear)return;if(!o.on){m.vt=0;return}m.vt=(m.vt==null?0:m.vt)-dt;if(m.vt>0)return;m.vt=rnd(o.every[0],o.every[1]);sfxAt(o.name,(o.vol||1)*voiceVol(d,o.hear))}
/* a dragon speaking: a few words run together, each a hiss (sh, s) that opens into a long rasping E, deep in a great throat, sliding down at its end; short low sounds (ot, kah, boh) between them */
function dragonVoice(){const t0=AC.currentTime,out=AC.createGain();out.gain.value=.75;out.connect(master);wetSend(out);let a=t0;
  const hiss=(at,d,f0,f1,v)=>{const s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=noiseBuf;s.loop=true;b.type='bandpass';b.Q.value=1.3;b.frequency.setValueAtTime(f0,at);b.frequency.linearRampToValueAtTime(f1,at+d);g.gain.setValueAtTime(.0001,at);g.gain.linearRampToValueAtTime(v,at+d*.35);g.gain.linearRampToValueAtTime(.0001,at+d);s.connect(b);b.connect(g);g.connect(out);s.start(at,Math.random()*.4);s.stop(at+d+.03)},
    vow=(at,d,f,F,v)=>{/* the voice: a rough low buzz and breath, through the mouth's own shapes F */const o=AC.createOscillator(),n=AC.createBufferSource(),ng=AC.createGain(),r=AC.createOscillator(),rg=AC.createGain(),m=AC.createGain(),g=AC.createGain();o.type='sawtooth';o.frequency.setValueAtTime(f*1.08,at);o.frequency.linearRampToValueAtTime(f,at+d*.6);o.frequency.linearRampToValueAtTime(f*.78,at+d);
      n.buffer=noiseBuf;n.loop=true;ng.gain.value=.5;n.connect(ng);ng.connect(m);o.connect(m);m.gain.value=.65;r.type='sine';r.frequency.value=rnd(21,27);rg.gain.value=.35;r.connect(rg);rg.connect(m.gain);
      for(const[q,k]of F){const b=AC.createBiquadFilter(),bg=AC.createGain();b.type='bandpass';b.frequency.value=q;b.Q.value=6;bg.gain.value=k;m.connect(b);b.connect(bg);bg.connect(g)}
      g.gain.setValueAtTime(.0001,at);g.gain.linearRampToValueAtTime(v,at+Math.min(.09,d*.3));g.gain.setValueAtTime(v,at+d*.7);g.gain.linearRampToValueAtTime(.0001,at+d);g.connect(out);for(const x of[o,n,r]){x.start(at);x.stop(at+d+.03)}},
    EE=[[250,1],[1900,.9],[2600,.6]],OH=[[420,1],[800,.7]];
  for(const w of[1,0,1,0,1].slice(0,Math.random()<.5?5:3)){const f=rnd(66,78);if(w){const d=rnd(.42,.62);hiss(a,.24,4200,2700,.4);vow(a+.13,d,f,EE,1.1);hiss(a+.06+d,.2,3200,5200,.28);a+=d+.2}else{vow(a,.16,f*.9,OH,.9);a+=.2}}}
/* what f plays, and its echo: again every gap s, each time fainter (keep of the last) and duller */
function sfxEcho(f,gap=.27,keep=.55){const sv=master,bus=AC.createGain(),d=AC.createDelay(1),k=AC.createGain(),lp=AC.createBiquadFilter();d.delayTime.value=gap;k.gain.value=keep;lp.type='lowpass';lp.frequency.value=2600;bus.connect(sv);bus.connect(d);d.connect(lp);lp.connect(k);k.connect(d);k.connect(sv);master=bus;try{f()}finally{master=sv}setTimeout(()=>{for(const n of[bus,d,lp,k])n.disconnect()},gap*12000+1000)}
function sfx(name){if(window.BOTEAR)BOTEAR(name,sfx.v??1);if(!AC||muted)return;const now=AC.currentTime;if(GAP[name]&&lastS[name]&&now-lastS[name]<GAP[name])return;lastS[name]=now;
  try{switch(name){
    case'tink':tone(rnd(1500,1900),.05,'square',.05,600);noise(.04,4000,'highpass',.08);break;
    case'bomb':/* your bomb: the boom, a little quieter */noise(1,1600,'lowpass',.62,.7,110);tone(95,.6,'sine',.48,34);tone(55,1,'triangle',.28,28);noise(.25,5000,'highpass',.17);break;
    case'boom':noise(1,1600,'lowpass',.9,.7,110);tone(95,.6,'sine',.7,34);tone(55,1,'triangle',.4,28);noise(.25,5000,'highpass',.25);break;
    case'hammer':tone(rnd(140,165),.07,'square',.035,85);noise(.06,1100,'lowpass',.16);break;
     case'place':tone(440,.05,'square',.1);tone(300,.07,'square',.08,null,.05);break;
    case'dflap':/* each beat of a dragon's wings */bigFlap(1.3);break;
    case'whoosh':noise(.16,500,'bandpass',.22,1.2,2600);break;
    case'crack':noise(.07,3200,'highpass',.55,.7);tone(1900,.05,'square',.12,500);break;
    case'bonetumble':/* a heap of skulls going over: dull hollow knocks and a splash, low */for(let i=0;i<4;i++){const d=i*rnd(.04,.07);noise(.06,rnd(500,800),'bandpass',.3,3,200,d);tone(rnd(170,230),.07,'triangle',.12,90,d)}noise(.3,700,'lowpass',.22,1,140,.08);break;
    case'webhiss':noise(.32,5200,'highpass',.16,.7,2600);noise(.22,3400,'bandpass',.1,2.5,6200,.02);noise(.08,1200,'bandpass',.05,3,700);break;
    case'squeal':{if(!sfx.sq){sfx.sq=[];const sr=AC.sampleRate;for(let v=0;v<4;v++){const d=.1+v*.025,n=Math.floor(sr*d),buf=AC.createBuffer(1,n,sr),a=buf.getChannelData(0),f0=2000+v*350;let ph=0;for(let q=0;q<n;q++){const k=q/n,f=f0*(1-.5*k)*(1+.08*Math.sin(q/sr*90)),env=Math.min(1,q/(sr*.006))*Math.pow(1-k,1.6);ph+=f/sr;const saw=2*(ph%1)-1;a[q]=(saw*.6+(Math.random()*2-1)*.35)*env*.035}sfx.sq.push(buf)}}
      const src=AC.createBufferSource();src.buffer=sfx.sq[Math.floor(Math.random()*4)];src.playbackRate.value=rnd(.85,1.25);src.connect(master);src.start();break}
    case'squish':{noise(.16,rnd(500,800),'lowpass',.38,5,110);noise(.05,2400,'bandpass',.14,2,700);tone(rnd(85,100),.09,'sine',.22,45);if(sfx.sq){const src=AC.createBufferSource(),g=AC.createGain();g.gain.value=2.2;src.buffer=sfx.sq[Math.floor(Math.random()*4)];src.playbackRate.value=rnd(.95,1.3);src.connect(g);g.connect(master);src.start(AC.currentTime+.03)}break}
    case'kill':/* a kill: a sharp falling square blip and a short crunch */tone(1320,.08,'square',.07,330);noise(.05,2600,'bandpass',.1,2,900);break;
    case'killbig':/* a big kill: the same blip, lower and longer, over a thump */tone(880,.14,'square',.09,140);noise(.12,1400,'lowpass',.22,1,160);tone(110,.18,'triangle',.2,45);break;
    case'splat':noise(.11,rnd(450,950),'lowpass',.2,5,140);break;
    case'eat':noise(.07,500,'lowpass',.14,6,180);break;
    case'hurt':tone(330,.18,'square',.16,110);break;
    case'sheathe':/* the blade over his shoulder and into the pack: a short scrape and a knock */noise(.16,3200,'bandpass',.1,3,1300);tone(1500,.05,'triangle',.05,700,.13);noise(.05,320,'lowpass',.16,1,140,.15);break;
    case'stow':/* the staff slipped into his cloak: cloth, and a soft knock */noise(.14,900,'lowpass',.12,1,260);tone(190,.06,'sine',.1,120,.08);break;
    case'coreswap':/* the staff flicked: a quick rising flick and a glassy click as the new core seats */noise(.09,700,'bandpass',.16,1.4,2800);tone(520,.05,'triangle',.14,900);tone(1040,.07,'sine',.14,null,.06);tone(1560,.09,'sine',.1,null,.09);break;
    case'frostbomb':/* the frost core's bomb: air sucked cold, then ice cracking out over the ground */noise(.5,5200,'highpass',.2,.7);noise(.7,900,'bandpass',.22,1.5,260);for(let i=0;i<7;i++)tone(rnd(1500,3600),.06,'triangle',.07,null,.05+i*.06);break;
    case'boltbomb':/* the lightning core's: a hard crack, then a crackle that dies away */noise(.09,2600,'highpass',.5,.8);tone(70,.4,'sawtooth',.16,38);for(let i=0;i<9;i++)noise(.03,rnd(2200,5200),'highpass',.2-.015*i,.8,null,.06+i*.05+rnd(0,.02));break;
    case'snuff':/* fire going out on the cold */noise(.16,3400,'highpass',.1,.7);break;
    case'pickup':tone(660,.08,'sine',.2);tone(880,.08,'sine',.2,null,.07);tone(1320,.12,'sine',.18,null,.14);break;
    case'up':[392,494,587,784,988].forEach((f,i)=>tone(f,.4,'triangle',.18,null,i*.07));noise(.5,2000,'bandpass',.12,1,6000);break;
    case'zone':tone(72,1.8,'sawtooth',.16,44);noise(1.5,320,'lowpass',.35,.7,70);tone(146,.6,'square',.07,73,.1);break;
    case'agony':tone(1300,1.9,'sawtooth',.26,320);tone(1950,1.5,'square',.09,600,.05);noise(2,2600,'bandpass',.45,1.4,700);tone(90,2.2,'sawtooth',.35,34);noise(1.6,900,'bandpass',.5,1,180,.5);tone(1100,1.2,'sawtooth',.18,420,1.1);break;
    case'bsqueal':tone(900,.75,'sawtooth',.2,360);tone(1380,.6,'square',.07,540,.04);noise(.75,2400,'bandpass',.32,1,900);tone(120,.9,'sawtooth',.22,52);break;
    case'tollbell':/* the abbey's bell, cracked: a clapper's thud, then a low hum with sour partials that hangs in the vault */noise(.09,700,'lowpass',.35,1,120);tone(97,4.2,'sine',.42);tone(199,3.4,'sine',.2);tone(236,3,'triangle',.11,231);tone(297,2.6,'sine',.12);tone(472,1.7,'sine',.07,466);tone(98.5,4.2,'sine',.3,null,.02);break;
    case'droar':/* a dragon, full voice */bigRoar(rnd(1.05,1.25),92,1.1);break;
    case'dsnarl':/* and short, as it strikes */bigRoar(rnd(.45,.55),108,.85);break;
    case'dlong':/* one long one, all the way through a run over him: from its swoop till it has gone by */bigRoar(rnd(2.2,2.4),98,1.15);break;
    case'dshot':/* a bark of it, with each fire it spits */bigRoar(rnd(.27,.33),rnd(116,128),.8);break;
    case'dspeak':/* it speaks: hissed words, their long E's drawn out */dragonVoice();break;
    case'dhowl':/* and hurt */bigRoar(rnd(1.9,2.2),112,1,1);break;
    case'dyelp':/* struck senseless: a short one, cut off */bigRoar(.7,124,.9,1);break;
    case'dhowlslow':/* its last: the same cry played back at half speed */bigRoar(2,112,1.15,1,.5);break;
    case'roar':oldRoar();break;
    case'dland':/* the same as it crashes down, cut short */oldRoar(.6);break;
    case'buzz':{for(let q=0;q<3;q++)tone(rnd(170,230),.9,'sawtooth',.018,rnd(150,240));noise(.8,1800,'bandpass',.03,3);break}
    case'rumble':noise(2.4,220,'lowpass',.7,.7,50);tone(42,2.2,'sine',.55,26);tone(63,1.6,'sawtooth',.08,40,.3);break;
    case'charge':tone(110,.55,'sawtooth',.14,340);break;
    case'bchirp':{/* the rhino beetle about to charge: a dry insect chirp, two quick trains of rasping clicks (owner, Dec 9: it was a synth rise) */for(let b=0;b<2;b++)for(let i=0;i<6;i++){const d=b*.19+i*.024+rnd(0,.004);noise(.018,rnd(2300,2900),'bandpass',.1,7,1700,d);tone(rnd(1700,2000),.012,'square',.018,1300,d)}break}
    case'grise':{/* clawing up out of the ground: wet earth, then a long rattling inhale-moan */noise(1.2,600,'lowpass',.35,.8,160);gvox(60,52,1.6,.5,[380,700],[560,1000],.7,.35);break}
    case'groan':{/* a dead throat moaning: low, breathy, "ohh" closing to "uhh", pitch sagging at the end */const f=rnd(78,98);gvox(f,f*.78,rnd(1.2,1.7),.45,[420,780],[600,1050],.55);noise(.5,300,'lowpass',.08,1,120,.6);break}
    case'gyell':{/* one of the church's dead turning on you: a cracked, rising scream out of a dead throat, a lower one under it */gvox(150,105,1.5,.95,[760,1380],[560,980],.85);gvox(96,70,1.3,.5,[480,860],[400,720],.7,.08);noise(.9,1500,'bandpass',.18,1.2,600,.05);break}
    case'gswipe':{/* the lunge: a short snarl with a rasping hiss and the swish of the arm */gvox(130,90,.35,.5,[650,1150],[500,900],.9);noise(.22,900,'bandpass',.22,1.4,2600,.08);break}
    case'gdie':{/* collapse: a gurgling death rattle falling away, then the body slumping */gvox(85,40,1.4,.5,[520,900],[300,600],.8);for(let i=0;i<5;i++)noise(.06,rnd(300,600),'bandpass',.12,6,200,.2+i*.12);noise(.5,260,'lowpass',.4,.8,70,.9);break}
    case'thud':tone(70,.25,'sine',.5,38);noise(.2,420,'lowpass',.35);break;
    case'drum':tone(62,.32,'sine',.55,34);noise(.12,260,'lowpass',.4);break;
    case'drum2':tone(58,.2,'sine',.32,36);noise(.08,220,'lowpass',.22);break;
    case'zap':/* a bolt of the lightning core: a dry snap over a short buzz */noise(.035,rnd(3000,5200),'highpass',.13,.8);noise(.07,rnd(1500,2600),'bandpass',.12,2.5,500);tone(rnd(105,150),.06,'sawtooth',.035,60);break;
    case'tick':noise(.04,5200,'highpass',.12);tone(1400,.03,'square',.03);break;
    /* the crypt's great head: a huge dead throat, and the wet weight of it */
    case'hwake':gvox(48,38,2.4,.8,[300,560],[420,760],.6);noise(1.8,260,'lowpass',.5,.8,70);tone(38,2,'sine',.45,26);break;
    case'hgurgle':/* the burp's wind-up: gas bubbling up its throat, a low wet rumble */for(let q=0;q<7;q++)noise(.07,rnd(180,320),'bandpass',.22,6,120,q*.13);gvox(rnd(36,40),34,1,.3,[220,360],[260,420],.7);break;
    case'hburp':/* the belch: a long low rasping croak with a hiss of gas behind it */gvox(rnd(30,34),24,.9,.65,[200,340],[160,300],.8);noise(1.1,500,'lowpass',.45,4,160,.05);noise(.8,2400,'bandpass',.12,2,900,.15);break;
    case'hpuke':/* the head throwing up: a deep wet retch, then a long gurgling gush with splatters */gvox(rnd(40,46),28,1.1,.6,[260,420],[200,380],.9);noise(1.6,380,'lowpass',.7,6,140,.15);noise(1.3,900,'bandpass',.3,3,300,.2);
      for(let q=0;q<7;q++){tone(rnd(60,90),.07,'sine',.25,35,.2+q*.17);noise(.07,rnd(1400,2400),'bandpass',.2,2,600,.22+q*.17+rnd(0,.06))}break;
    case'hgroan':gvox(rnd(52,62),42,rnd(1.2,1.6),.55,[320,600],[450,800],.6);break;
    case'hchomp':noise(.09,700,'lowpass',.55,1,200);tone(rnd(62,74),.14,'square',.18,36);noise(.04,2600,'bandpass',.2,3,900,.02);break;
    case'hglide':noise(.55,rnd(300,380),'lowpass',.16,1,110);noise(.3,900,'bandpass',.05,2,500,.12);break;
    case'htell':/* the tongue's wind-up: a wet rattling hiss in its throat */noise(.7,1800,'bandpass',.22,3,900);for(let q=0;q<9;q++)noise(.04,rnd(700,1100),'bandpass',.18,4,500,q*.075);gvox(rnd(48,54),60,.7,.3,[300,500],[420,700],.8);break;
    case'hlash':noise(.2,2200,'bandpass',.32,2.5,500);noise(.14,600,'lowpass',.3,4,120,.05);tone(160,.12,'sine',.12,60);break;
    case'hslap':noise(.14,1400,'lowpass',.85,.7,180);tone(105,.12,'sine',.45,45);noise(.05,3800,'highpass',.2,.7);break;
    case'hspit':gvox(110,70,.3,.5,[500,900],[400,700],1);noise(.25,1100,'bandpass',.35,1.2,300,.05);break;
    case'gulp':tone(190,.22,'sine',.35,60);tone(120,.22,'sine',.28,48,.16);break;
    case'grow':tone(80,.5,'sawtooth',.2,160);noise(.4,600,'lowpass',.3,2,200);break;
    case'stuck':noise(.4,420,'lowpass',.4,9,140);tone(90,.3,'triangle',.18,60);break;
    case'free':noise(.14,800,'bandpass',.3,3,2200);break;
    case'siphon':noise(1.3,280,'bandpass',.22,1.5,1900);break;
    case'nestdie':noise(1.3,1300,'lowpass',.8,.7,80);[523,659,784,1046].forEach((f,i)=>tone(f,.5,'triangle',.17,null,.25+i*.1));break;
    case'trapped':tone(220,.45,'sawtooth',.14,110);tone(233,.45,'sawtooth',.1,116);break;
    case'cresset':noise(.6,500,'lowpass',.3,.6,1400);noise(.3,2200,'bandpass',.08,1,700,.05);tone(150,.4,'triangle',.06,240);break;
    case'hearth':noise(1.2,300,'lowpass',.5,.8,1800);noise(.6,2500,'bandpass',.2,1,600,.2);tone(110,.8,'triangle',.15,220);break;
    case'voice':{const b=rnd(260,360);tone(b,.12,'triangle',.1,b*1.25);tone(b*1.2,.14,'triangle',.08,b*.9,.12)}break;
    case'scream':tone(rnd(700,900),.5,'sawtooth',.1,rnd(400,500));noise(.4,2500,'bandpass',.12,3,1200);break;
    case'rescue':[659,784,988,1318].forEach((f,i)=>tone(f,.4,'sine',.18,null,i*.09));break;
    case'thud':noise(.16,180,'lowpass',.35,1,60);tone(70,.14,'sine',.25,40);break;
    case'thunder':{const v=sfx.v??1,t0=AC.currentTime,nz=(f0,f1,ty,Q,at,dur,vol,d=0)=>{const src=AC.createBufferSource(),fl=AC.createBiquadFilter(),g=AC.createGain();src.buffer=noiseBuf;src.loop=true;fl.type=ty;fl.frequency.setValueAtTime(f0,t0+d);fl.frequency.exponentialRampToValueAtTime(f1,t0+d+dur);fl.Q.value=Q;g.gain.setValueAtTime(.0001,t0+d);g.gain.exponentialRampToValueAtTime(vol*v,t0+d+at);g.gain.exponentialRampToValueAtTime(.001,t0+d+dur);src.connect(fl);fl.connect(g);g.connect(master);wetSend(g);src.start(t0+d,Math.random()*.4);src.stop(t0+d+dur+.05)};
      /* thunder over the bog: a crack (only when it is close), then a long low roll that swells and grumbles away; v is how near */
      if(v>.6)nz(rnd(900,1200),rnd(200,300),'bandpass',1.2,.005,.35,.35*v);
      nz(rnd(140,180),rnd(45,60),'lowpass',1.5,.25,rnd(3,4.5),.7,.05);nz(rnd(90,110),rnd(40,50),'lowpass',2,.6,rnd(2.5,3.5),.5,rnd(.4,.9));break}
    case'stepmud':{const v=sfx.v??1,t0=AC.currentTime,nz=(f0,f1,ty,Q,at,dur,vol,d=0)=>{const src=AC.createBufferSource(),fl=AC.createBiquadFilter(),g=AC.createGain();src.buffer=noiseBuf;fl.type=ty;fl.frequency.setValueAtTime(f0,t0+d);fl.frequency.exponentialRampToValueAtTime(f1,t0+d+dur);fl.Q.value=Q;g.gain.setValueAtTime(.0001,t0+d);g.gain.exponentialRampToValueAtTime(vol*v,t0+d+at);g.gain.exponentialRampToValueAtTime(.001,t0+d+dur);src.connect(fl);fl.connect(g);g.connect(master);wetSend(g);src.start(t0+d,Math.random()*.4);src.stop(t0+d+dur+.05)};
      /* a step in the bog's mud: the boot pressed into thick ooze (a dull low squash, no splash), then the suck as it pulls free, the
         mud's grip letting go in a short rising squelch; the two feet differ a little so a walk doesn't drum */
      const ft=sfx.wt=-(sfx.wt||1),k=ft>0?1:.88;
      nz(rnd(260,320)*k,rnd(110,140),'lowpass',3,.015,.16,.09);/* the squash */
      nz(rnd(320,380)*k,rnd(900,1100)*k,'bandpass',7,.02,.11,.06,.13);/* the suck as it comes free */
      nz(rnd(600,800),rnd(300,400),'bandpass',3,.005,.05,.025,.2);/* the last of it, a wet smack */break}
    case'stepwater':{const v=sfx.v??1,t0=AC.currentTime,nz=(f0,f1,ty,Q,at,dur,vol,d=0)=>{const src=AC.createBufferSource(),fl=AC.createBiquadFilter(),g=AC.createGain();src.buffer=noiseBuf;fl.type=ty;fl.frequency.setValueAtTime(f0,t0+d);fl.frequency.exponentialRampToValueAtTime(f1,t0+d+dur);fl.Q.value=Q;g.gain.setValueAtTime(.0001,t0+d);g.gain.exponentialRampToValueAtTime(vol*v,t0+d+at);g.gain.exponentialRampToValueAtTime(.001,t0+d+dur);src.connect(fl);fl.connect(g);g.connect(master);wetSend(g);src.start(t0+d,Math.random()*.4);src.stop(t0+d+dur+.05)};
      /* a step in the shallows. No bubbles (owner, Dec 11: "they don't really sound like sound effects"): water, not tones. The boot goes in
         with a low wet slap, the water it shoves aside washes off (a darker swish falling in pitch), and a thin trickle runs off as the foot
         lifts; the two feet differ a little (sfx.wt) so a walk doesn't drum. All filtered noise, kept soft (owner, Dec 9: no spray hiss) */
      const ft=sfx.wt=-(sfx.wt||1),k=ft>0?1:.9;
      /* (owner, Dec 11: lowpassed it stopped sounding like water) water lives in a resonant swish and a broken, grainy settle, so: */
      nz(rnd(480,560)*k,rnd(200,240),'lowpass',1,.01,.12,.05);/* the slap: soft and low, under it */
      nz(rnd(1100,1300)*k,rnd(420,500),'bandpass',1.6,.03,.3,.05,.02);/* the swish: the water shoved aside, its pitch falling (the wet part) */
      const nd=5+Math.floor(Math.random()*3);for(let q=0;q<nd;q++)nz(rnd(900,2000)*k,rnd(700,1500),'bandpass',6,.006,rnd(.03,.05),rnd(.012,.02)*(1-q/nd*.5),.05+Math.random()*.25);/* droplets settling: tiny grains of hiss, scattered (not tones) */}break;
    case'stepgrass':{const v=sfx.v??1,t0=AC.currentTime,src=AC.createBufferSource(),fl=AC.createBiquadFilter(),g=AC.createGain();src.buffer=noiseBuf;fl.type='bandpass';fl.frequency.setValueAtTime(rnd(1700,2300),t0);fl.frequency.exponentialRampToValueAtTime(1000,t0+.16);fl.Q.value=.7;g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(.018*v,t0+.045);g.gain.exponentialRampToValueAtTime(.001,t0+.19);/* softer (owner, Dec 9): quieter, duller, a slower swell */src.connect(fl);fl.connect(g);g.connect(master);src.start(t0,Math.random()*.4);src.stop(t0+.2)}break;/* a step in grass: a soft brushing swish of blades round the boot, no thud, no echo */
    case'step':{const v=sfx.v??1,ft=sfx.ft=-(sfx.ft||1),k=ft>0?1:1.07,t0=AC.currentTime,src=AC.createBufferSource(),fl=AC.createBiquadFilter(),g=AC.createGain();src.buffer=noiseBuf;fl.type='lowpass';fl.frequency.setValueAtTime(rnd(380,460)*k,t0);fl.frequency.exponentialRampToValueAtTime(220,t0+.07);fl.Q.value=.5;g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(.07*v,t0+.012);g.gain.exponentialRampToValueAtTime(.001,t0+.08);src.connect(fl);fl.connect(g);g.connect(master);sfx.wet=.4;wetSend(g);sfx.wet=0;src.start(t0,Math.random()*.4);src.stop(t0+.12)}break;/* a little guy's step: a quiet, muffled pad, like soft cloth soles on stone: dark filtered noise that eases in (no click) and fades fast, no low thump (that made boots), the two feet a touch apart; barely any echo. sfx.v: how hard the foot comes down (his stride builds up) */
    case'scrape':drag(.34,rnd(240,320),.3,1.4);drag(.3,rnd(850,1000),.07,3);tone(52,.3,'sine',.1,44);break;// a heavy piece dragged over stone
    case'scrapelt':drag(.3,rnd(420,520),.2,1.8);drag(.26,rnd(1100,1300),.05,3);break;
    case'smashpot':tone(rnd(1300,1700),.06,'square',.04,500);noise(.12,3200,'highpass',.12);noise(.08,900,'bandpass',.08,2,500,.03);break;// a dish or jug breaking on the floor
    case'scuff':{const v=sfx.v??1;noise(.14,rnd(500,700),'bandpass',.06*v,1.4,280)}break;// a dry scuff
    case'stepwet':sfx.wet=.5;noise(.07,rnd(600,850),'lowpass',.06*(sfx.v??1),4,300);sfx.wet=0;break;/* a small wet pat */
    case'bscrape':{/* a rhino beetle scraping the ground before it charges: a short gritty drag */noise(.09,rnd(500,700),'bandpass',.16,2.5,260);noise(.04,rnd(1800,2300),'bandpass',.05,4,1200,.03);break}
    case'skit':noise(.018,rnd(3500,6500),'highpass',rnd(.02,.05),.8);break;
    case'gmchirp':/* a forest centipede's call: two or three quick rising pips, pitch a little different each time */{const b=rnd(1500,2100),n=rnd(0,1)<.5?2:3;for(let k=0;k<n;k++){tone(b*(1+k*.1),.07,'square',.2,b*(1.5+k*.1),k*.09);tone(b*2.01,.05,'square',.05,0,k*.09)}}break;
    /* a snake (snakeSay, creatures/snake-sound.js); sfx.p: how high, lower for a big one */
    case'snhiss':/* its call: a long soft breath, now and then a second */{const p=sfx.p||1,d=rnd(.6,.95);hiss(d,4200*p,rnd(5200,6200)*p,.09);if(Math.random()<.35)hiss(.3,4800*p,3800*p,.07,0,'highpass',.7,d+.06);break}
    case'snslide':/* scales drawn over stone */{const p=sfx.p||1;hiss(rnd(.28,.4),rnd(900,1200)*p,rnd(1500,1900)*p,.2,rnd(20,28),'bandpass',1.6);break}
    case'snrear':/* about to strike: a short sharp breath in */hiss(.26,3000*(sfx.p||1),6500*(sfx.p||1),.13);break;
    case'snwarn':/* gathering itself to wrap round him: a long hiss that climbs, with a rattle under it */{const p=sfx.p||1;hiss(.95,2600*p,7000*p,.15);hiss(.95,1500*p,2300*p,.14,24,'bandpass',2.2);tone(62*p,.8,'triangle',.1,96*p);break}
    case'snrattle':/* the end of its tail, shaken before it swings */hiss(.42,3400*(sfx.p||1),4200*(sfx.p||1),.42,34,'bandpass',2.4);break;
    case'snstrike':/* the lunge: spat out hard */{const p=sfx.p||1;noise(.2,6500*p,'highpass',.2,.7,2600*p);noise(.16,700*p,'bandpass',.24,1.2,2800*p);break}
    case'snbite':/* jaws shut, fangs in */noise(.035,2400,'bandpass',.42,2.2);tone(165*(sfx.p||1),.09,'square',.12,70);noise(.1,900,'lowpass',.3,2,300,.02);break;
    case'snspit':/* a wet cough and the spray of it */{const p=sfx.p||1;noise(.07,1000*p,'bandpass',.36,1.6,420);noise(.26,3600*p,'bandpass',.18,1.1,1500*p,.03);break}
    case'sntail':/* the tail across, and the crack at the end of it */noise(.26,380*(sfx.p||1),'bandpass',.3,1.3,2400);noise(.05,3000,'highpass',.34,.7,0,.2);tone(120,.1,'sine',.18,50,.2);break;
    case'snwrap':/* winding on: coil over coil */{const p=sfx.p||1;for(let k=0;k<3;k++){hiss(.3,800*p,1700*p,.15,22,'bandpass',1.5,k*.22);tone(80*p,.14,'sine',.16,52*p,k*.22+.12)}break}
    case'snsqueeze':/* it tightens: a leathery creak, and something giving inside */{const p=sfx.p||1;drag(.38,rnd(260,330)*p,.32,5);tone(68*p,.3,'triangle',.2,44*p);noise(.035,1500,'bandpass',.3,2.6,600,.2);noise(.03,1100,'bandpass',.24,2.6,500,.27);break}
    case'snhurt':/* a hiss cut short */{const p=sfx.p||1;noise(.2,6800*p,'highpass',.17,.8,3000*p);noise(.1,1700*p,'bandpass',.2,3,900*p);break}
    case'sndie':/* the breath going out of it, and the length of it dropping */{const p=sfx.p||1;hiss(1.1,6000*p,1500*p,.17);hiss(.7,2000*p,700*p,.12,16,'bandpass',2,.1);for(const k of[.45,.62,.75])tone(88*p,.12,'sine',.24,42,k);break}
    case'gmspot':/* a forest centipede sees you: a dry rattling hiss, its plates shivering */noise(.55,5200,'highpass',.07,.7,2600);for(let k=0;k<9;k++)noise(.025,rnd(1500,2300),'bandpass',.11*(1-k/12),3,0,k*.045);break;
    case'gmwarn':/* rearing: a rising chitter of its pincers, then the hiss */for(let k=0;k<6;k++)tone(rnd(420,520)*(1+k*.12),.03,'square',.05,0,k*.05);noise(.4,3800,'highpass',.09,.8,6200,.08);break;
    case'gmsnap':/* the lunge: pincers snapping shut */noise(.03,2600,'bandpass',.22,2.5);tone(180,.07,'square',.09,90);break;
    case'gmhurt':/* hit: a thin, high insect shriek: a grating chitter (fast on-off flutter) rising then falling away, never a voice */{const f=rnd(3000,3800),t0=AC.currentTime,dur=.32,o=AC.createOscillator(),am=AC.createOscillator(),ag=AC.createGain(),g=AC.createGain(),hp=AC.createBiquadFilter();o.type='square';o.frequency.setValueAtTime(f,t0);o.frequency.linearRampToValueAtTime(f*1.18,t0+.08);o.frequency.exponentialRampToValueAtTime(f*.82,t0+dur);am.type='square';am.frequency.value=rnd(55,75);ag.gain.value=.5;am.connect(ag);const fl=AC.createGain();fl.gain.value=.5;ag.connect(fl.gain);hp.type='highpass';hp.frequency.value=2200;g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(.07,t0+.01);g.gain.setValueAtTime(.07,t0+.12);g.gain.exponentialRampToValueAtTime(.001,t0+dur);o.connect(fl);fl.connect(hp);hp.connect(g);g.connect(master);wetSend(g);o.start(t0);am.start(t0);o.stop(t0+dur+.03);am.stop(t0+dur+.03);noise(.25,6500,'highpass',.03,.8)}break;
    case'milsqk':/* a millipede digging in: a tiny two-note squeak */tone(rnd(2600,3100),.05,'sine',.05,rnd(3400,3900));tone(rnd(3000,3500),.04,'sine',.035,rnd(2400,2800),.07);noise(.08,1400,'bandpass',.03,2);break;
    case'gmcrawl':/* its many legs on the ground: a soft, low clatter of ticks */for(let k=0;k<5;k++)noise(.02,rnd(900,1600),'bandpass',rnd(.05,.09),2.2,0,k*rnd(.025,.04));break;
    case'sputter':noise(.06,900,'bandpass',.08,2);break;
    case'lowmana':tone(880,.08,'square',.06);tone(660,.1,'square',.06,null,.1);break;
    case'mana':noise(.35,600,'bandpass',.18,2,2200);tone(330,.15,'sine',.12,660,.05);break;
    case'pipe':/* a slow breath through his pipe: a soft hiss and the leaf crackling */noise(.6,700,'bandpass',.07,1.4,380);for(let k=0;k<3;k++)noise(.012,rnd(2200,3400),'bandpass',.04,3,0,.08+k*rnd(.07,.13));break;
    case'slash':noise(.12,1800,'bandpass',.18,1.5,4500);break;
    case'swing':/* a blade through air: a bright metal swish that sweeps up then thins away, with a faint ring of steel under it */noise(.2,1400,'bandpass',.2,2.2,5200);noise(.14,3200,'highpass',.07,.8,7000,.04);tone(rnd(1500,1700),.16,'square',.025,rnd(2300,2600));break;
    case'finalblow':/* the blow that ends a boss: steel biting deep, a heavy thump under it, a ring over it, echoing away */sfxEcho(()=>{noise(.09,3800,'bandpass',.34,1.6,1300);noise(.12,800,'lowpass',.5,1,150);tone(160,.2,'square',.14,55);tone(88,.32,'triangle',.4,36);for(const f of[1180,1770,2640])tone(f,.3,'triangle',.05,f*.97)});break;
    case'swordhit':/* steel biting into something: a hard low chunk of impact, a short slicing rasp, and a brief dull metal tick, no long ring */tone(rnd(150,190),.1,'square',.1,70);noise(.07,700,'lowpass',.3,1,180);noise(.07,3800,'bandpass',.18,1.8,1600,.005);{const f=rnd(1900,2300);tone(f,.05,'square',.035,f*.8,.005)}break;
    case'creak':/* a heavy door on dry hinges */tone(rnd(150,180),.42,'sawtooth',.045,rnd(95,115));tone(rnd(300,340),.2,'triangle',.02,rnd(230,260),.12);noise(.35,700,'bandpass',.05,4,420);break;
    case'rattle':/* a locked door shaken on its hasp */for(let q=0;q<3;q++){noise(.05,2400,'bandpass',.12,3,1600,q*.07);tone(rnd(260,300),.05,'square',.03,200,q*.07)}noise(.12,200,'lowpass',.2,1,80);break;
    case'clang':tone(rnd(900,1100),.12,'square',.07,rnd(500,600));noise(.06,3500,'highpass',.12);break;
    case'rainbow':[523,659,784,988,1175,1568].forEach((f,i)=>tone(f,.5,'sine',.14,null,i*.06));noise(.8,6000,'highpass',.06);break;
    case'block':tone(rnd(150,180),.1,'square',.1,rnd(90,110));tone(rnd(700,820),.09,'triangle',.07,rnd(420,480));noise(.05,2200,'bandpass',.14,1.5);break;
    case'shield':tone(220,.6,'sine',.18,440);tone(330,.6,'sine',.12,660,.08);noise(.5,3000,'bandpass',.08,2);break;
    case'curl':tone(520,.07,'square',.09,260);break;
    case'sizzle':noise(.22,4200,'highpass',.08);break;
    case'win':[523,659,784,1046,1318].forEach((f,i)=>tone(f,.7,'triangle',.22,null,i*.12));break;
    case'lose':[392,330,262,196].forEach((f,i)=>tone(f,.55,'sawtooth',.11,null,i*.2));break}}catch(e){}}

