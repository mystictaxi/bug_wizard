// ---------- survivors ----------
const LINES={webbed:['Get it off me…','*muffled screaming*','It\'s still here… please…','I can\'t feel my arms…','Cut it… cut it off…'],found:['Please! Help me escape!','Oh thank the gods, a light!','Don\'t leave me here!','They took the others… get me out!'],
  follow:['Are they behind us?','I can hear them in the walls…','Hurry, please!','Stay close!','Which way is out?','My legs won\'t stop shaking.'],
  scared:['AAAH! Get it off!','It\'s right there!','HELP!','Don\'t let it eat me!'],wait:['Wait! Don\'t leave me!','Come back!'],
  hide:['…hello? Is someone there?','*whimpering*','Please go away… please…'],saved:['I\'m out! Thank you!','Bless you, exterminator!']};
const pick=a=>a[Math.floor(Math.random()*a.length)];
function say(f,kind){f.say=pick(LINES[kind]);f.sayT=2.6;sfx(kind==='scared'?'scream':'voice')}
const FOLK_ON=0;/* survivors off for now (Dec 5) */
function placeFolk(){folk=[];if(BOSSM||!FOLK_ON)return;if(L1M){const wings=shuffle(['kitchen','guard','household','chapel']).slice(0,3);
   for(const wg of wings){const rs=L1R.filter(r=>r.wing===wg&&(r.role==='search'||r.role==='payoff')&&!nests.some(n=>n.cells&&n.cells.includes(r.i)));if(!rs.length)continue;
     for(let tr=0;tr<200;tr++){const r=rs[Math.floor(Math.random()*rs.length)],[rx,ry,rw,rh]=r.rects[Math.floor(Math.random()*r.rects.length)],x=rx+1+Math.floor(Math.random()*Math.max(1,rw-2)),y=ry+1+Math.floor(Math.random()*Math.max(1,rh-2));
       let ok=!isSolid(x,y)&&!lvl[x+y*W];for(const d of[1,-1,W,-W])if(solid[x+y*W+d])ok=false;if(!ok||nests.some(q=>Math.hypot(q.fx-x,q.fy-y)<5))continue;
       folk.push({x:x+.5,y:y+.5,state:'hiding',hp:10,inv:0,say:null,sayT:0,chatT:rnd(5,9),ph:rnd(0,6),face:0,hideT:rnd(2,6)});break}}return}const n=3;let tries=0;
  const FPOOL=OTHERC.filter(c=>role[c]==='chamber').length?OTHERC.filter(c=>role[c]==='chamber'):OTHERC;while(folk.length<n&&tries++<400){const c=FPOOL[Math.floor(Math.random()*FPOOL.length)],x0=(c%G)*C+1,y0=Math.floor(c/G)*C+1,x=x0+2+Math.floor(Math.random()*(C-5)),y=y0+2+Math.floor(Math.random()*(C-5));
    if(isSolid(x,y)||(water&&water[x+y*W])||closets.some(cl=>x>=cl.a&&x<=cl.a+3&&y>=cl.y0&&y<=cl.y0+2)||nests.some(q=>Math.hypot(q.fx-x,q.fy-y)<5)||folk.some(f=>Math.hypot(f.x-x,f.y-y)<12))continue;folk.push({x:x+.5,y:y+.5,state:'hiding',hp:10,inv:0,say:null,sayT:0,chatT:rnd(5,9),ph:rnd(0,6),face:0,hideT:rnd(2,6)})}}
function hurtFolk(f,d){if(f.state==='saved'||f.state==='dead'||f.inv>0)return;f.hp-=d;f.inv=.9;burst(f.x,f.y,6,'#ff6a5a',3);if(f.hp<=0)killFolk(f,'mauled');else if(f.sayT<1)say(f,'scared')}
function killFolk(f,how){f.state='dead';f.say='';f.sayT=0;const p=award('lost');burst(f.x,f.y,30,'#c23a3a',6);sfx('scream');showBanner('SURVIVOR '+(how==='eaten'?'EATEN':'KILLED'),`${p.toLocaleString()} points`,'#ff5a4a');txt(f.x,f.y-1,p.toLocaleString(),'#ff5a4a',22);shake=Math.max(shake,.3)}
function updateFolk(dt){for(const f of folk){if(f.state==='saved'||f.state==='dead')continue;f.inv-=dt;f.sayT-=dt;const d=Math.hypot(P.x-f.x,P.y-f.y);
    if(f.state==='webbed'){// wrapped in a corner web: struggles, begs; freed once the web on and beside them is cut or burnt away
      const k=f.k,cut=webT[k]<=.05&&webT[k-1]<=.05&&webT[k+1]<=.05&&webT[k-W]<=.05&&webT[k+W]<=.05;
      f.free=d<1.35?(f.free||0)+dt:Math.max(0,(f.free||0)-dt*2);// standing beside them, the player tears the webbing off by hand (no harm to them)
      if(f.free>=1.5&&!cut){const cx=k%W,cy=(k/W)|0;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const kk=cx+a+(cy+b)*W;if(kk>=0&&kk<N){webT[kk]=0;chopHits.delete(kk)}}burst(f.x,f.y-.6,22,'#efe6d8',4);sfx('slash')}
      if(cut||f.free>=1.5){f.state='follow';f.free=0;say(f,'found');txt(f.x,f.y-1.4,'SURVIVOR FOUND','#9fe6e0',16);sfx('pickup')}else{f.hideT-=dt;if(d<7&&f.hideT<=0){f.hideT=rnd(4,7);say(f,'webbed')}if(f.free>0&&Math.random()<dt*10)parts.push({x:f.x+rnd(-.35,.35),y:f.y-rnd(.2,1.2),vx:rnd(-1,1),vy:rnd(-1.5,-.5),life:.4,c:'#efe6d8',s:.05})}}
    else if(f.state==='hiding'){f.hideT-=dt;if(d<6&&f.hideT<=0){f.hideT=rnd(5,9);say(f,'hide')}if(d<1.8){f.state='follow';say(f,'found');txt(f.x,f.y-1.4,'SURVIVOR FOUND','#9fe6e0',16);sfx('pickup')}}
    else{f.mvT=(f.mvT||0)-dt;const near=mites.some(m=>!m.dead&&Math.hypot(m.x-f.x,m.y-f.y)<2.2)||cents.some(c=>Math.hypot(c.segs[0].x-f.x,c.segs[0].y-f.y)<4);
      f.chatT-=dt;if(f.chatT<=0){f.chatT=rnd(6,10);say(f,near?'scared':d>9?'wait':'follow')}else if(near&&f.sayT<-1&&Math.random()<dt*.6)say(f,'scared');
      if(d>1.4&&d<14){const[sx,sy]=steerH(f.x,f.y,P.x,P.y),fi=fidx(f.x,f.y),st=fi<0?0:Math.min(1,sticky[fi]),sp=(d>6?5.8:d>3?5.1:3.8)*(1-st*.6);f.x+=sx*sp*dt;f.y+=sy*sp*dt;f.face=Math.atan2(sy,sx);f.mvT=.15;f.walk=(f.walk||0)+dt*sp*3;heightBlock(f,f.x-sx*sp*dt,f.y-sy*sp*dt)}
      pushSolid(f,.25);pushWebWall(f,.25);pushCent(f,.25);
      if(Math.hypot(f.x-EX,f.y-EY)<2.6){f.state='saved';f.say='';f.sayT=0;const p=award('rescue');showBanner('SURVIVOR RESCUED',`+${p.toLocaleString()} points`,'#9fe6e0');sfx('rescue');burst(f.x,f.y,30,'#9fe6e0',5);rings.push({x:f.x,y:f.y,r:.3,life:.8,c:'159,230,224'})}}
    {const fi=fidx(f.x,f.y);if(fi>=0&&(fire[fi]>0))hurtFolk(f,1)}
    for(const m of mites)if(!m.dead&&!m.fly&&Math.hypot(m.x-f.x,m.y-f.y)<m.r+.25){hurtFolk(f,1);break}}}

