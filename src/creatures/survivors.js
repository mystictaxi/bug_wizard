// ---------- survivors ----------
const LINES={webbed:['Get it off me…','*muffled screaming*','It\'s still here… please…','I can\'t feel my arms…','Cut it… cut it off…'],found:['Please! Help me escape!','Oh thank the gods, a light!','Don\'t leave me here!','They took the others… get me out!'],
  follow:['Are they behind us?','I can hear them in the walls…','Hurry, please!','Stay close!','Which way is out?','My legs won\'t stop shaking.'],
  scared:['AAAH! Get it off!','It\'s right there!','HELP!','Don\'t let it eat me!'],wait:['Wait! Don\'t leave me!','Come back!'],
  hide:['…hello? Is someone there?','*whimpering*','Please go away… please…'],saved:['I\'m out! Thank you!','Bless you, exterminator!']};
const pick=a=>a[Math.floor(Math.random()*a.length)];
function say(f,kind){f.say=pick(LINES[kind]);f.sayT=2.6;sfx(kind==='scared'?'scream':'voice')}
const FOLK_ON=0;/* survivors off for now (Dec 5) */
function placeFolk(){folk=[];if(CRM){abSurvivor();return}if(BOSSM||!FOLK_ON)return;if(L1M){const wings=shuffle(['kitchen','guard','household','chapel']).slice(0,3);
   for(const wg of wings){const rs=L1R.filter(r=>r.wing===wg&&(r.role==='search'||r.role==='payoff')&&!nests.some(n=>n.cells&&n.cells.includes(r.i)));if(!rs.length)continue;
     for(let tr=0;tr<200;tr++){const r=rs[Math.floor(Math.random()*rs.length)],[rx,ry,rw,rh]=r.rects[Math.floor(Math.random()*r.rects.length)],x=rx+1+Math.floor(Math.random()*Math.max(1,rw-2)),y=ry+1+Math.floor(Math.random()*Math.max(1,rh-2));
       let ok=!isSolid(x,y)&&!lvl[x+y*W];for(const d of[1,-1,W,-W])if(solid[x+y*W+d])ok=false;if(!ok||nests.some(q=>Math.hypot(q.fx-x,q.fy-y)<5))continue;
       folk.push({x:x+.5,y:y+.5,state:'hiding',hp:10,inv:0,say:null,sayT:0,chatT:rnd(5,9),ph:rnd(0,6),face:0,hideT:rnd(2,6)});break}}return}const n=3;let tries=0;
  const FPOOL=OTHERC.filter(c=>role[c]==='chamber').length?OTHERC.filter(c=>role[c]==='chamber'):OTHERC;while(folk.length<n&&tries++<400){const c=FPOOL[Math.floor(Math.random()*FPOOL.length)],x0=(c%G)*C+1,y0=Math.floor(c/G)*C+1,x=x0+2+Math.floor(Math.random()*(C-5)),y=y0+2+Math.floor(Math.random()*(C-5));
    if(isSolid(x,y)||(water&&water[x+y*W])||closets.some(cl=>x>=cl.a&&x<=cl.a+3&&y>=cl.y0&&y<=cl.y0+2)||nests.some(q=>Math.hypot(q.fx-x,q.fy-y)<5)||folk.some(f=>Math.hypot(f.x-x,f.y-y)<12))continue;folk.push({x:x+.5,y:y+.5,state:'hiding',hp:10,inv:0,say:null,sayT:0,chatT:rnd(5,9),ph:rnd(0,6),face:0,hideT:rnd(2,6)})}}
function hurtFolk(f,d){if(f.state==='saved'||f.state==='dead'||f.inv>0)return;f.hp-=d;f.inv=.9;burst(f.x,f.y,6,'#ff6a5a',3);if(f.hp<=0)killFolk(f,'mauled');else if(f.sayT<1)say(f,'scared')}
<<<<<<< HEAD
function killFolk(f,how){f.state='dead';f.say='';f.sayT=0;if(f.mon){burst(f.x,f.y,30,'#c23a3a',6);sfx('scream');return}const p=award('lost');burst(f.x,f.y,30,'#c23a3a',6);sfx('scream');showBanner('SURVIVOR '+(how==='eaten'?'EATEN':'KILLED'),`${p.toLocaleString()} points`,'#ff5a4a');txt(f.x,f.y-1,p.toLocaleString(),'#ff5a4a',22);shake=Math.max(shake,.3)}
=======
function killFolk(f,how){f.state='dead';f.say='';f.sayT=0;const p=award('lost');burst(f.x,f.y,30,'#c23a3a',6);sfx('scream');showBanner('SURVIVOR '+(how==='eaten'?'EATEN':'KILLED'),'','#ff5a4a');shake=Math.max(shake,.3)}
>>>>>>> origin/main
function updateFolk(dt){for(const f of folk){if(f.state==='saved'||f.state==='dead')continue;f.inv-=dt;f.sayT-=dt;const d=Math.hypot(P.x-f.x,P.y-f.y);
    if(f.mon){abTick(f,dt,d);continue}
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
      if(Math.hypot(f.x-EX,f.y-EY)<2.6){f.state='saved';f.say='';f.sayT=0;const p=award('rescue');showBanner('SURVIVOR RESCUED','','#9fe6e0');sfx('rescue');burst(f.x,f.y,30,'#9fe6e0',5);rings.push({x:f.x,y:f.y,r:.3,life:.8,c:'159,230,224'})}}
    {const fi=fidx(f.x,f.y);if(fi>=0&&(fire[fi]>0))hurtFolk(f,1)}
    for(const m of mites)if(!m.dead&&!m.fly&&Math.hypot(m.x-f.x,m.y-f.y)<m.r+.25){hurtFolk(f,1);break}}}


/* the monastery's one survivor: hides behind a book stack in the library. Action talks: a line a press, then he asks to be got out.
   Action again = help: he follows you to the front door, tells you of the bell rope there and goes out. Walk off while he asks = no:
   he stays hidden and never tells. No points, no banner. */
const ABS={TALK:["You... you're not one of them?","The brothers drank the flood water. It turned them.","I've been shut in here too long.","Will you get me out?"],
  NO:'Then go. Leave me.',AGAIN:'Leave me be.',YES:"Stay close. Don't stop.",FOL:['Are they behind us?','Not so fast.',"Don't stop.",'They can smell us.','Quiet...'],
  ROPE:['Find the rope that rings the bell.','It hides a dark secret in this abbey.'],R:2.2/* talk reach */,EXIT:[53,223.3]/* the front door */,OUT:224.6};
function abSurvivor(){const r=(L1R||[]).find(q=>q.id==='ab_library');if(!r)return;const[x,y]=r.rects[0];
  /* crouched at the west end of the north-west stack, the shelves between him and the door */folk.push({mon:1,x:x+1.45,y:y+4.6,state:'hiding',hid:1,li:0,hp:10,inv:0,say:null,sayT:0,chatT:rnd(7,10),ph:rnd(0,6),face:Math.PI/2,hideT:rnd(2,4)})}
function abSay(f,s,T){f.say=s;f.sayT=T||3.4;sfx('voice')}
function abNear(){if(!CRM)return null;for(const f of folk)if(f.mon&&/^(hiding|ask|no)$/.test(f.state)&&Math.hypot(P.x-f.x,P.y-f.y)<ABS.R)return f;return null}
function abTalk(f){f.face=Math.atan2(P.y-f.y,P.x-f.x);
  if(f.state==='hiding'){abSay(f,ABS.TALK[f.li]);f.li++;if(f.li>=ABS.TALK.length)f.state='ask'}
  else if(f.state==='ask'){f.state='follow';f.hid=0;abSay(f,ABS.YES);f.chatT=rnd(7,10)}
  else abSay(f,ABS.AGAIN,2.4)}
function abTick(f,dt,d){
  if(f.state==='hiding'){f.hideT-=dt;if(!f.li&&d<6&&d>ABS.R&&f.hideT<=0&&f.sayT<=0){f.hideT=rnd(6,9);say(f,'hide')}}
  else if(f.state==='ask'){if(d>3.6){f.state='no';abSay(f,ABS.NO,2.8)}}/* walked off: turned down */
  else if(f.state==='follow'){const ex=ABS.EXIT[0],ey=ABS.EXIT[1],de=Math.hypot(f.x-ex,f.y-ey);
    if(de<3&&d<6){f.state='tell';f.ti=0;f.face=Math.atan2(P.y-f.y,P.x-f.x);abSay(f,ABS.ROPE[0],3.6)}
    else{const near=ghouls.some(g=>g.hp>0&&Math.hypot(g.x-f.x,g.y-f.y)<3.2);f.chatT-=dt;if(f.chatT<=0){f.chatT=rnd(7,11);if(near)say(f,'scared');else if(d>9)say(f,'wait');else abSay(f,pick(ABS.FOL),2.6)}
      /* near the door he heads for it; elsewhere he keeps on your heels */const gx=de<6?ex:P.x,gy=de<6?ey:P.y,dg=Math.hypot(gx-f.x,gy-f.y);
      if(dg>(de<6?.3:1.4)&&d<14){const[sx,sy]=de<6?dirTo(f.x,f.y,gx,gy):steerH(f.x,f.y,gx,gy),sp=(d>6?5.4:d>3?4.8:3.6)*.82/* wading */;f.x+=sx*sp*dt;f.y+=sy*sp*dt;f.face=Math.atan2(sy,sx);f.mvT=.15;f.walk=(f.walk||0)+dt*sp*3;heightBlock(f,f.x-sx*sp*dt,f.y-sy*sp*dt)}
      pushSolid(f,.25)}}
  else if(f.state==='tell'){if(f.sayT<=0){f.ti++;if(f.ti<ABS.ROPE.length)abSay(f,ABS.ROPE[f.ti],3.6);else{f.state='leave';f.fade=1;sfx('creak')}}}
  else if(f.state==='leave'){const sp=2.6;f.face=Math.PI/2;f.x+=(ABS.EXIT[0]-f.x)*Math.min(1,dt*3);f.y+=sp*dt;f.mvT=.15;f.walk=(f.walk||0)+dt*sp*3;if(f.y>ABS.EXIT[1])f.fade=Math.max(0,f.fade-dt*1.4);if(f.y>=ABS.OUT||f.fade<=0){f.state='saved';f.say='';f.sayT=0}}
  {const fi=fidx(f.x,f.y);if(fi>=0&&fire[fi]>0)hurtFolk(f,1)}}
