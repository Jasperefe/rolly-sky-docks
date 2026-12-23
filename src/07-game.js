
/* ================= SOUND ================= */
let ac=null,master,rollG,musicT=0,beat=0;
function audio(){if(Ads.up)return;if(!ac){try{ac=new(window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.gain.value=save.mute?0:1;master.connect(ac.destination);
  const n=ac.createBuffer(1,ac.sampleRate,ac.sampleRate),d=n.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l=l*.96+(Math.random()*2-1)*.04;d[i]=l*5;}const s=ac.createBufferSource();s.buffer=n;s.loop=true;const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=420;rollG=ac.createGain();rollG.gain.value=0;s.connect(f).connect(rollG).connect(master);s.start();}catch(e){ac=null;return;}}
 ac.resume?.().catch?.(()=>{});}
function beep(f,d=.12,type='sine',vol=.15,slide=1,when=0){if(!ac)return;const t=ac.currentTime+when,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(slide!==1)o.frequency.exponentialRampToValueAtTime(f*slide,t+d);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(master);o.start(t);o.stop(t+d+.02);}
const SONG=[[0,4,7,12],[9,12,16,21],[5,9,12,17],[7,11,14,19]],KEY=[262,294,247,311,220,277,294,196,330,208],PAT=[0,2,1,3,2,1,3,2];
function music(){if(!save.mus||!ac||ac.state!=='running'||document.hidden||paused)return;if(musicT<ac.currentTime)musicT=ac.currentTime+.05;const st=WORLDS[lvW].night?.26:WORLDS[lvW].rain?.24:.2;
 while(musicT<ac.currentTime+.4){const c=SONG[(beat>>3)%4],w=musicT-ac.currentTime,n=c[PAT[beat%8]],k=KEY[lvW];beep(k*2**(n/12),.32,'triangle',.045,1,w);if(beat%4===0)beep(k/2*2**(c[0]/12),.5,'sine',.08,1,w);if(beat%16===14)beep(k*2*2**(c[2]/12),.3,'triangle',.03,1,w);beat++;musicT+=st;}
 if((land==='forest'||land==='garden')&&Math.random()<.05){const f=rnd(2100,3000);for(let i=0;i<3;i++)beep(f*(1+i*.06),.07,'sine',.02,1.25,i*.1);}}
setInterval(music,150);

/* ================= GAME STATE ================= */
const G0=22,ball={p:new THREE.Vector3(),v:new THREE.Vector3(),g:null,on:false,air:0};
let shield=0,safeSpot=null,state='home',stT=0,time=0,limit=60,par=30,lt=0,got=0,gold=0,hp=3,safe=0,camYaw=0,face=0,step=0,roll=0,glide=1,gliding=false,boost=0,mag=0,gust=0,gustDir=1,shake=0,paused=false,spawn=null,jumpQ=0,hold=false,chS=0;
const camP=new THREE.Vector3(),camL=new THREE.Vector3(),inp={x:0,y:0},keys={},GLIDE=1.5;
const setState=s=>{state=s;stT=0;};
function banner(t,sub){const e=$('ban');if(!t)return hide('ban');e.textContent=t;if(sub){const s=document.createElement('small');s.textContent=sub;e.appendChild(s);}show('ban');e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop');}
function placeAt(c){ball.p.set(c.x,c.y+R+.02,c.z);ball.v.set(0,0,0);ball.g=null;ball.on=true;ball.air=0;ball.jumped=false;camYaw=face=c.d*Math.PI/2;const[fx,fz]=F(c.d);camP.set(c.x-fx*4.6,c.y+R+2,c.z-fz*4.6);camL.copy(ball.p);glide=GLIDE;gliding=false;boost=0;jumpQ=0;}
function total(){return cheeses.filter(c=>!c.gold).length;}
let along2=0,dots=[];
function routeBar(){const p=ball.p;for(let i=along2;i<Math.min(along2+18,way.length);i++){const w=way[i],mx=w.mv?w.mv.ox:0,mz=w.mv?w.mv.oz:0;if(Math.hypot(w.x+mx-p.x,w.z+mz-p.z)<4&&Math.abs(w.y-p.y)<5)along2=i;}$('rfill').style.transform=`scaleX(${along2/(way.length-1)})`;dots.forEach(([e,c])=>e.classList.toggle('on',!!c.on));}
function routeDots(){along2=0;$('rdots').textContent='';dots=checks.map(c=>{let b=0,d=1e9;way.forEach((w,i)=>{const q=Math.hypot(w.x-c.x,w.z-c.z);if(q<d){d=q;b=i;}});const e=document.createElement('i');e.style.left=b/(way.length-1)*100+'%';$('rdots').appendChild(e);return[e,c];});}
function hud(){const t=Math.max(0,Math.ceil(limit-time));if($('tmv').textContent!=t)$('tmv').textContent=t;$('tm').classList.toggle('low',t<=10);const a=`${got}/${total()}${save.party>0?' ×2':''}`;if($('hc').textContent!==a)$('hc').textContent=a;routeBar();}
function hudBox(){$('hb').innerHTML=`${icon('box')} <span class="pw">${T(['flat','squashed','dented','perfect'][hp])}</span><span class="pp">${[0,1,2].map(i=>`<i class="${i<hp?'on':''}"></i>`).join('')}</span>`;}
function startLevel(i,day){gT=gN=0;gSkip=Math.max(gSkip,1);trk.pt.length=0;trk.cut=true;for(const l of glowL)Object.assign(l.userData,{e:null,want:null,k:0});isDay=!!day;lvI=i;if(!isDay){save.last=i;persist();}const d=isDay?dailyRoute(dayNum()):null;build(isDay?d.lv:LEVELS[i],isDay?d.w:Math.floor(i/10));begin();}
let cpT=0,lim0=60,resumed=false,begun=false,boosted=false,timed=false,extra=0,auto=false,trial=null,falls=0;
function begin(){const hard=isDay?.45:lvI/99;par=Math.round(length/(5.2+hard*.7)+7+movers.filter(m=>!m.sweep).length*1.6);lim0=limit=Math.round(par*(2.2-hard*.65)+25-hard*8);cpT=0;resumed=false;shield=0;safeSpot=null;time=lt=0;got=gold=0;hp=3;safe=0;mag=0;gust=0;gustDir=1;begun=boosted=timed=false;extra=falls=0;hide('gust');{const w=Object.assign({},save.use,trial||{});if(JSON.stringify(w)!==worn)dress(w);}spawn=startAt;placeAt(spawn);moveAll(0);
 for(const s of['home','map','shop','pau','res','chest','corner'])hide(s);show('hud');show('jb');$('tmp').textContent=T('starTime',par);routeDots();hud();hudBox();paused=false;$('ban').style.visibility='';setState('ready');banner(isDay?T('daily'):T('level',lvI+1),(lvI%10===0&&!isDay&&lvI?T('w'+lvW)+'. ':'')+T(LV[0]));readyUp();}
/* the clock waits for the player's first move */
function readyUp(){show('tap');$('hand').classList.toggle('hide',isDay||lvI>2);const no=!Ads.live()||resumed||!isDay&&lvI<3;$('bBoost').classList.toggle('hide',no||boosted);$('bTime').classList.toggle('hide',no||timed||extra>0);}
/* prizes from the lucky wheel start with the level */
function perks(){if(resumed)return;const b=save.bag;if(b.s&&!shield){b.s--;shield=1;toast(T('shield'));persist();}if(b.m&&mag<=0){b.m--;mag=20;toast(T('magnet'));persist();}}
function hurt(n=1){if(safe>0||state!=='play')return;safe=1.2;if(shield){popShield();return;}if(hp>0){hp=Math.max(0,hp-n);hudBox();}shake=calm?0:.35;}

function popShield(){shield=0;puff(26,ball.p,{c:[0xbfeaff,0xffffff],v:4,s:.13,l:.6});beep(900,.18,'sine',.14,.4);toast(T('saved'));}
/* ================= PHYSICS ================= */
function moveAll(dt){for(const m of movers){const o=m.gate?(clamp(Math.sin(lt*m.sp+m.ph)*2.6,-1,1)-1)*.55+.85:m.amp*Math.sin(lt*m.sp+(m.ph||0)),x=m.ax[0]*o,y=m.ax[1]*o,z=m.ax[2]*o;m.dx=x-m.ox;m.dy=y-m.oy;m.dz=z-m.oz;m.ox=x;m.oy=y;m.oz=z;if(dt){m.vx=m.dx/dt;m.vy=m.dy/dt;m.vz=m.dz/dt;}m.c.x=m.x+x;m.c.y=m.cy+y;m.c.z=m.z+z;m.g.position.set(m.x+x,m.y+y,m.z+z);}
 for(const a of arms)a.a+=a.om*dt;
 for(const r of rollers){const s=(lt*r.sp/r.len+r.ph)%1;r.k=clamp(Math.min(s,1-s)*r.len*.7,0,1);r.px=r.x-r.fx*r.len*s;r.pz=r.z-r.fz*r.len*s;r.g.position.set(r.px,r.y+r.r*r.k,r.pz);r.g.scale.setScalar(Math.max(.01,r.r*r.k));r.g.rotation.set(-r.fz*lt*r.sp/r.r,0,r.fx*lt*r.sp/r.r);}}
function touch(c,nx,ny,nz,pen){const p=ball.p,v=ball.v,m=c.mv;p.x+=nx*pen;p.y+=ny*pen;p.z+=nz*pen;const mx=m?m.vx:0,my=m&&ny<.6?m.vy:0,mz=m?m.vz:0,r=(v.x-mx)*nx+(v.y-my)*ny+(v.z-mz)*nz;
 if(r<0){const e=ny>.6?(r<-9?.18:0):.25,k=r*(1+e);v.x-=nx*k;v.y-=ny*k;v.z-=nz*k;if(r<-5){beep(110,.12,'triangle',.16,.6);puff(8,p,{c:[0xffffff,0xf0e2cc],v:1.6,up:.6,y:-.4,s:.22,gr:1.5,a:.6});}if(m&&m.sweep&&ny<.6)hurt();}
 if(ny>.6){ball.on=true;ball.g=c;if(c.cr&&!c.cr.s){c.cr.s=1;c.cr.t=0;beep(180,.1,'square',.05,.7);}}}
function collide(c){if(c.off)return;const p=ball.p;
 if(c.hill){const X=p.x-c.sx,Z=p.z-c.sz,t=X*c.fx+Z*c.fz,l=X*c.fz-Z*c.fx;if(t<0||t>c.len||Math.abs(l)>c.w/2)return;const s=hillS(c,t),n=1/Math.hypot(1,s),d=(p.y-c.y-hillY(c,t))*n;if(d<R&&d>-1.2)touch(c,-s*n*c.fx,n,-s*n*c.fz,R-d);return;}
 let dx=p.x-c.x,dy=p.y-c.y,dz=p.z-c.z;
 if(c.ax){if(dx*dx+dy*dy+dz*dz>(c.r+R)**2)return;const[a,b,f]=c.ax,l=dx*a[0]+dy*a[1]+dz*a[2],u=dx*b[0]+dy*b[1]+dz*b[2],w=dx*f[0]+dy*f[1]+dz*f[2];const X=l-clamp(l,-c.hx,c.hx),Y=u-clamp(u,-c.hy,c.hy),Z=w-clamp(w,-c.hz,c.hz),d=Math.hypot(X,Y,Z);if(d>=R)return;if(d<1e-5)return touch(c,b[0],b[1],b[2],c.hy-u+R);const i=1/d;return touch(c,(a[0]*X+b[0]*Y+f[0]*Z)*i,(a[1]*X+b[1]*Y+f[1]*Z)*i,(a[2]*X+b[2]*Y+f[2]*Z)*i,R-d);}
 if(Math.abs(dx)>c.hx+R||Math.abs(dy)>c.hy+R||Math.abs(dz)>c.hz+R)return;let X,Z;const Y=dy-clamp(dy,-c.hy,c.hy);
 if(c.cyl){const q=Math.hypot(dx,dz),k=q>c.cyl?1-c.cyl/q:0;X=dx*k;Z=dz*k;}else{X=dx-clamp(dx,-c.hx,c.hx);Z=dz-clamp(dz,-c.hz,c.hz);}
 const d=Math.hypot(X,Y,Z);if(d>=R)return;if(d<1e-5)return touch(c,0,1,0,c.hy-dy+R);touch(c,X/d,Y/d,Z/d,R-d);}
function physics(dt){lt+=dt;moveAll(dt);const p=ball.p,v=ball.v,W=WORLDS[lvW],g=ball.g,grav=W.g||1;
 if(g&&g.mv&&!g.mv.sweep){p.x+=g.mv.dx;p.y+=g.mv.dy;p.z+=g.mv.dz;}
 if(g&&g.cyl){const a=g.om*dt,c=Math.cos(a),s=Math.sin(a),x=p.x-g.x,z=p.z-g.z;p.x=g.x+x*c+z*s;p.z=g.z-x*s+z*c;}
 const play=state==='play';gliding=false;
 if(play){const fx=Math.sin(camYaw),fz=Math.cos(camYaw),k=15*(ball.on?(W.slip?.72:1):hold?.85:.6);v.x+=(-fz*inp.x+fx*inp.y)*k*dt;v.z+=(fx*inp.x+fz*inp.y)*k*dt;
  if(jumpQ>0){jumpQ-=dt;if(ball.air<.12&&!ball.jumped){v.y=Math.max(v.y,0)+7.6*(grav<1?.9:1);ball.jumped=true;ball.on=false;ball.air=1;jumpQ=0;beep(330,.16,'sine',.14,1.7);puff(6,p,{c:[0xffffff],v:1,up:.3,y:-.45,s:.18,gr:1,a:.6});}}
  if(hold&&!ball.on&&v.y<0&&glide>0){gliding=true;glide-=dt;if(v.y<-2.2)v.y+=(-2.2-v.y)*Math.min(1,dt*14);}
  if(W.wind){const a=gustDir*gust*(!ball.on?3:Math.hypot(inp.x,inp.y)>.1?4.2:.8);v.x+=a*windV.x*dt;v.z+=a*windV.z*dt;}}
 v.y-=G0*grav*dt*(gliding&&v.y<=-2?.0:1);
 const push=play&&Math.hypot(inp.x,inp.y)>.1,damp=state==='goal'?4:ball.on?(push?.45:W.slip?.8:2.2):.1;v.x*=1-damp*dt;v.z*=1-damp*dt;
 const hs=Math.hypot(v.x,v.z),mx=boost>0?16:gliding?9:11;boost-=dt;if(hs>mx){const k=1-Math.min(1,(hs-mx)/hs)*Math.min(1,dt*6);v.x*=k;v.z*=k;}
 p.addScaledVector(v,dt);ball.on=false;ball.g=null;for(const c of cols)collide(c);
 for(const b of bumpers){const dx=p.x-b.x,dz=p.z-b.z,d=Math.hypot(dx,dz);if(d<.64+R&&d>1e-4&&p.y>b.y-.3&&p.y<b.y+.95+R*.6){const nx=dx/d,nz=dz/d,vn=v.x*nx+v.z*nz;p.x=b.x+nx*(.64+R);p.z=b.z+nz*(.64+R);v.x+=nx*(7-Math.min(0,vn));v.z+=nz*(7-Math.min(0,vn));b.hit=1;beep(520,.15,'square',.07,1.6);puff(8,p,{c:[0xffc93c,0xffffff],v:3,s:.12,l:.4});hurt();}}
 for(const r of rollers)if(r.k>.7){const dx=p.x-r.px,dy=p.y-r.y-r.r,dz=p.z-r.pz,d=Math.hypot(dx,dy,dz),m=r.r+R;if(d<m&&d>1e-4){const nx=dx/d,ny=Math.max(0,dy/d),nz=dz/d;p.x+=nx*(m-d);p.y+=ny*(m-d);p.z+=nz*(m-d);if(safe<=0){v.x=v.x*.4+nx*4-r.fx*r.sp*.8;v.z=v.z*.4+nz*4-r.fz*r.sp*.8;v.y=Math.max(v.y,2.4);beep(140,.2,'square',.08,.5);hurt();}}}
 for(const a of arms){const ux=Math.cos(a.a),uz=-Math.sin(a.a),dx=p.x-a.x,dz=p.z-a.z,s=clamp(dx*ux+dz*uz,-a.L,a.L),X=dx-ux*s,Y=p.y-a.y-.5,Z=dz-uz*s,rr=R+(Math.abs(s)>a.L-.3?.3:.15),d=Math.hypot(X,Y,Z);if(d<rr&&d>1e-4){const nx=X/d,ny=Math.max(0,Y/d),nz=Z/d;p.x+=nx*(rr-d);p.y+=ny*(rr-d);p.z+=nz*(rr-d);const sx=-a.om*Math.sin(a.a)*s,sz=-a.om*Math.cos(a.a)*s,r=(v.x-sx)*nx+v.y*ny+(v.z-sz)*nz;if(r<0){v.x-=nx*r*1.5;v.y-=ny*r;v.z-=nz*r*1.5;}if(safe<=0){beep(150,.2,'square',.08,.5);v.x+=nx*2.5;v.z+=nz*2.5;hurt();}}}
 for(const q of pads){q.cd-=dt;if(q.cd<=0&&Math.hypot(p.x-q.x,p.z-q.z)<q.r&&p.y-q.y>0&&p.y-q.y<R+.25){q.cd=.6;if(q.pw){v.y=q.pw;ball.on=false;ball.air=1;ball.jumped=true;glide=GLIDE;beep(260,.35,'sine',.16,3);puff(10,p,{c:[0x7df0a8,0xffffff],v:2,s:.14,l:.5});q.sq=1;}else{const s=v.x*q.fx+v.z*q.fz,add=Math.max(0,15-s);v.x+=q.fx*add;v.z+=q.fz*add;boost=.9;beep(300,.4,'sawtooth',.06,2.4);}}}
 if(ball.on){if(ball.air>.25)puff(4,p,{c:[0xffffff],v:.8,up:.3,y:-.45,s:.16,gr:1,a:.5});ball.air=0;ball.jumped=false;glide=GLIDE;const c=ball.g;if(c&&!c.mv&&!c.cr&&!c.cyl&&!c.ax&&!c.hill&&c.hy>.42&&c.hy<.5&&Math.abs(p.x-c.x)<c.hx-.3&&Math.abs(p.z-c.z)<c.hz-.3)safeSpot={x:p.x,y:p.y-R,z:p.z,d:Math.round(camYaw/(Math.PI/2))};}else ball.air+=dt;}
const windV=new THREE.Vector3(1,0,0);

function tick(dt){stT+=dt;
 if(state==='ready'){moveAll(0);if(!begun&&stT>.35&&(jid!==null||hold||Math.hypot(inp.x,inp.y)>.1))begun=true;if(begun&&stT>.35||auto&&stT>1.9){begun=false;hide('tap');perks();setState('play');banner(T('go'));beep(880,.2,'triangle',.12);setTimeout(()=>state==='play'&&banner(''),600);}return;}
 if(state==='play'||state==='goal'||state==='fall')for(let i=0;i<4;i++)physics(dt/4);
 safe-=dt;mag-=dt;
 for(const c of crumbles){if(c.s===1){c.t+=dt;c.g.position.y=c.y+Math.sin(c.t*60)*.025;if(c.t>.75){c.s=2;c.t=0;c.c.off=true;beep(130,.25,'triangle',.1,.5);}}else if(c.s===2){c.t+=dt;c.g.position.y=c.y-11*c.t*c.t;c.g.rotation.x+=dt*.5;if(c.t>2.6){c.s=0;c.c.off=false;c.g.position.y=c.y;c.g.rotation.x=0;}}}
 if(state!=='play')return;
 time+=dt;const p=ball.p,W=WORLDS[lvW];
 if(W.wind){const c=lt%7;const was=gust;gust=c>4.2?Math.min(1,(c-4.2)*3)*Math.min(1,(7-c)*3):0;if(c<4.2&&c+dt>=3.2&&c<3.2+dt){gustDir=Math.floor(lt/7)&1?-1:1;windV.set(-Math.cos(Math.round(camYaw/(Math.PI/2))*Math.PI/2),0,Math.sin(Math.round(camYaw/(Math.PI/2))*Math.PI/2));gustWarn=1;}
  if(c>3.2){const s=(-Math.cos(camYaw)*windV.x+Math.sin(camYaw)*windV.z)*gustDir;$('gtx').textContent=s>0?T('gustR')+' →':'← '+T('gustL');show('gust');}else hide('gust');if(was===0&&gust>0)beep(300,1.4,'sine',.05,.6);}
 for(const c of cheeses)if(!c.got){const q=c.m.position;if(mag>0&&!c.mv&&q.distanceTo(p)<5){q.lerp(p,Math.min(1,dt*9));c.pull=1;}if(q.distanceTo(p)<(c.gold?1.2:.95)){c.got=1;c.m.visible=false;if(c.gold){gold++;happyT=2;squeak();[784,988,1319].forEach((f,i)=>beep(f,.2,'triangle',.12,1,i*.08));toast(T('gold5'));}else{got++;happyT=.9;if(got%3===1)squeak(1350+got*30);const f=880*2**((got%8)/12);beep(f,.08,'square',.05);beep(f*1.33,.12,'square',.05,1,.07);}puff(c.gold?22:9,q,{c:[0xffd23f,0xfff3b0],v:2.6,s:.12,g:5,l:.6});}}
 for(const i of items)if(!i.got&&i.g.position.distanceTo(p)<1){i.got=1;i.g.visible=false;beep(660,.25,'triangle',.12,1.5);if(i.t==='t'){limit+=8;toast(T('plus8'));}else if(i.t==='e'){shield=1;toast(T('shield'));}else{mag=10;toast(T('magnet'));}puff(12,i.g.position,{c:[0x9fe0ff,0xffffff],v:2.6,s:.12,l:.6});}
 for(const c of checks)if(!c.on&&ball.on&&Math.abs(p.y-c.y-R)<.6&&Math.hypot(p.x-c.x,p.z-c.z)<3.2){c.on=1;spawn=c;cpT=time;beep(587,.15,'triangle',.12);beep(880,.2,'triangle',.12,1,.12);toast(T('check'));}
 if(Math.hypot(p.x-goal.x,p.z-goal.z)<1.6&&p.y-goal.y<2&&p.y>goal.y)return win();
 if(p.y<seaY+1&&shield&&safeSpot){popShield();placeAt(safeSpot);safe=1.5;return;}
 if(p.y<seaY+1){setState('fall');banner(T('oops'));beep(400,.6,'sine',.12,.25);puff(26,p,{c:(SKIN[land]||{}).puff||[0xffffff,0xeef3f9],v:4,up:6,s:.9,gr:1.2,l:1,g:5,r:.6,a:.9});if(hp>0){hp--;hudBox();}falls++;hide('gust');}
 if(time>=limit){time=limit;setState('late');banner(T('timeUp'));beep(200,.5,'sawtooth',.08,.5);hide('gust');}
 hud();}
let gustWarn=0,reward=null;
function win(){setState('goal');hide('gust');banner(T('delivered'));[523,659,784,1046].forEach((f,i)=>beep(f,.25,'triangle',.13,1,i*.11));puff(120,ball.p,{c:[0xe03a2f,0xffd23f,0x2b6ea3,0xffffff,0x6ccf7f],v:5,up:9,y:1,s:.17,g:9,l:2.2});
 const all=got===total(),fast=time<=par,stars=1+all+fast,bonus=[0,3,6,10][hp],base=got+gold*5+bonus,x2=save.party>0?base:0,earn=base+x2,day=isDay&&!save.daily[dayNum()]?50:0;reward={all,fast,stars,bonus,earn,x2,day};if(x2)save.party--;save.done++;save.cheese+=earn+day;
 if(isDay){const k=dayNum(),o=save.daily[k];save.daily={[k]:o?Math.min(o,+time.toFixed(1)):+time.toFixed(1)};}
 else{const o=save.best[lvI]||{t:1e9,s:0};save.best[lvI]={t:Math.min(o.t,+time.toFixed(1)),s:Math.max(o.s,stars),g:o.g||gold?1:0};}persist();}
let openAll=false;const isOpen=n=>openAll||n===0||!!save.best[n-1]||!!save.best[n]; // a level opens only when the one before it is finished
const nextUp=()=>{const l=save.last;if(l!=null){const n=save.best[l]&&l<LEVELS.length-1?l+1:l;if(isOpen(n))return n;}for(let i=0;i<LEVELS.length;i++)if(isOpen(i)&&!save.best[i])return i;return LEVELS.length-1;};
function results(ok){hide('ban');hide('hud');hide('jb');show('res');wallet();show('corner');$('rt').textContent=T(ok?'delivered':'timeUp');$('rst').innerHTML=ok?[0,1,2].map(i=>`<span class="${i<reward.stars?'on':''}" style="animation-delay:${.15+i*.22}s">${icon('star')}</span>`).join(''):'';if(ok)for(let i=0;i<reward.stars;i++)beep(660*2**(i*4/12),.2,'triangle',.1,1,.2+i*.22);
 const n=v=>`<b>+${v}</b>`,ads=Ads.live(),last=lvI>=LEVELS.length-1;$('rl').innerHTML=ok?`<div><span>${T('cheese')} ${got}/${total()}</span>${n(got)}</div>${gold?`<div><span>${T('goldC')}</span>${n(gold*5)}</div>`:''}<div><span>${T('parcel')}: ${T(['flat','squashed','dented','perfect'][hp])}</span>${n(reward.bonus)}</div>${reward.x2?`<div><span>${T('cheese')} ×2</span>${n(reward.x2)}</div>`:''}${reward.day?`<div><span>${T('daily')}</span>${n(reward.day)}</div>`:''}<div><span>${T('time')} ${time.toFixed(1)}</span><b>${reward.fast?T('starWow'):T('starAt',par)}</b></div>${!isDay&&lvI===99?`<div><b>${T('finished')}</b></div>`:''}`:`<div>${T('fail')}</div>`;
 $('rNext').classList.toggle('hide',!ok||isDay||last);{const cp=!ok&&spawn!==startAt;$('rCp').classList.toggle('hide',!cp);$('rRe').lastChild.textContent=T(cp?'restart':'again');}const a=$('rAd');a.disabled=false;a.classList.toggle('hide',!ads||(ok?!reward.earn:extra>1));a.innerHTML=adTag+' '+(ok?`${T('double')} ${icon('cheese')} +${reward.earn}`:T('more'));const b=$('rTwo');two=!ads||!ok?'':reward.day?'day':save.party>0?'':'party';b.classList.toggle('hide',!two);b.innerHTML=adTag+' <span>'+T(two==='day'?'dday':'party')+'</span>'+(two==='day'?` ${icon('cheese')} +${reward.day}`:'');if(trial)trial.used=1;if(ok&&save.done>4)setTimeout(chest,1200);}
let two='';
/* time left from a checkpoint: what was on the clock when it was reached, but always enough for the rest of the route */
function restTime(){let k=0,b=1e9,all=0,rest=0;way.forEach((w,i)=>{const d=Math.hypot(w.x-spawn.x,w.z-spawn.z)+Math.abs(w.y-spawn.y);if(d<b){b=d;k=i;}});for(let i=1;i<way.length;i++){const d=Math.hypot(way[i].x-way[i-1].x,way[i].z-way[i-1].z);all+=d;if(i>k)rest+=d;}return Math.ceil(Math.max(lim0-cpT,lim0*rest/(all||1)+12));}
function resume(bonus){resumed=true;limit=time+restTime()+bonus;for(const c of crumbles){c.s=c.t=0;c.c.off=false;c.g.position.y=c.y;c.g.rotation.x=0;}hide('res');hide('corner');show('hud');show('jb');along2=0;placeAt(spawn);safe=1.5;setState('ready');stT=1.5;begun=false;hud();readyUp();banner(T(spawn===startAt?'go':'check'));}
async function cont(){if(busy||Ads.up||state!=='late')return;busy=true;try{await Ads.brk(true);resume(0);}finally{busy=false;}}
const extraAd=()=>{const ok=state==='goal';Ads.reward(()=>{if(ok){$('rAd').classList.add('hide');earn(reward.earn);}else{extra++;resume(30);}});};
const twoAd=()=>{const k=two;if(k)Ads.reward(()=>{two='';$('rTwo').classList.add('hide');if(k==='day')earn(reward.day);else{save.party=3;persist();toast(T('party'));}});};
const timeAd=()=>Ads.reward(()=>{timed=true;limit+=20;hud();readyUp();});
const boostAd=()=>Ads.reward(()=>{boosted=true;shield=1;mag=20;readyUp();});

/* ================= INPUT ================= */
const stage=$('stage'),knob=$('knob');let jid=null,jx=0,jy=0;
const grab=(id,x,y)=>{jid=id;jx=x;jy=y;$('joy').style.left=jx+'px';$('joy').style.top=jy+'px';knob.style.transform='';show('joy');try{stage.setPointerCapture(jid);}catch(_){}};
stage.addEventListener('pointerdown',e=>{audio();if(jid!==null&&e.isPrimary)drop();if(jid!==null||state==='home')return;grab(e.pointerId,e.clientX,e.clientY);});
/* a finger that is already down while the level loads takes over the stick as soon as the level is there */
let held=null;{const l=$('loading');l.addEventListener('pointerdown',e=>{held={id:e.pointerId,x:e.clientX,y:e.clientY};});for(const t of['pointerup','pointercancel'])addEventListener(t,e=>{if(held&&held.id===e.pointerId)held=null;},true);addEventListener('pointermove',e=>{if(held&&held.id===e.pointerId){held.x=e.clientX;held.y=e.clientY;}},true);}
const takeOver=()=>{const h=held;held=null;if(h&&jid===null&&inGame())grab(h.id,h.x,h.y);};
stage.addEventListener('pointermove',e=>{if(e.pointerId!==jid)return;let dx=e.clientX-jx,dy=e.clientY-jy;const m=Math.hypot(dx,dy),k=52;if(m>k){dx*=k/m;dy*=k/m;}knob.style.transform=`translate(${dx}px,${dy}px)`;inp.x=dx/k;inp.y=-dy/k;});
const drop=e=>{if(e&&e.pointerId!==jid)return;jid=null;inp.x=inp.y=0;hide('joy');};for(const t of['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(t,drop);
const jump=on=>{hold=on;if(on){jumpQ=.14;audio();}$('jb').classList.toggle('on',on);};
$('jb').addEventListener('pointerdown',e=>{e.preventDefault();try{$('jb').setPointerCapture(e.pointerId);}catch(_){}jump(true);});for(const t of['pointerup','pointercancel','lostpointercapture'])$('jb').addEventListener(t,()=>jump(false));
for(const t of['contextmenu','gesturestart','dblclick'])document.addEventListener(t,e=>e.preventDefault());
const inGame=()=>['ready','play','fall','goal','late'].includes(state);
addEventListener('keydown',e=>{if(Ads.up)return;const k=e.key.toLowerCase();if(inGame()&&(k.startsWith('arrow')||k===' '))e.preventDefault();if(e.repeat)return;keys[k]=1;if(k===' '&&inGame())jump(true);if((k==='escape'||k==='p')&&(state==='play'||state==='ready'))pause(!paused);if(k==='r'&&state==='play'&&!paused)begin2();if(k==='enter'&&!busy&&!Ads.up&&$('chest').classList.contains('hide')&&document.activeElement===document.body){if(!$('home').classList.contains('hide'))go(nextUp());else if(!$('res').classList.contains('hide'))!$('rNext').classList.contains('hide')?go(lvI+1):!$('rCp').classList.contains('hide')?cont():again();}});
addEventListener('keyup',e=>{const k=e.key.toLowerCase();keys[k]=0;if(k===' ')jump(false);});
addEventListener('blur',()=>{for(const k in keys)keys[k]=0;jump(false);drop();if(state==='play')pause(true);});document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='play')pause(true);});
function readKeys(){if(jid!==null)return;const x=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),y=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0),m=Math.hypot(x,y)||1;inp.x=x/m;inp.y=y/m;}

/* ================= MENUS ================= */
let tab='w',trying=null,toastT;
function toast(t){$('toast').textContent=t;show('toast');clearTimeout(toastT);toastT=setTimeout(()=>hide('toast'),1300);}
const wallet=()=>{$('wal').textContent=save.cheese;$('mui').setAttribute('href',save.mute?'#soff':'#son');$('mus').classList.toggle('off',!save.mus);};
function pause(on){if(state!=='play'&&state!=='ready')return;paused=on;if(state==='ready')$('tap').classList.toggle('hide',on);$('ban').style.visibility=on?'hidden':'';$('ptip').textContent=T(LV[0]);$('pau').classList.toggle('hide',!on);$('jb').classList.toggle('hide',on);wallet();$('corner').classList.toggle('hide',!on);$('hud').classList.toggle('hide',on);if(rollG)rollG.gain.value=0;}
const dropTrial=()=>{if(trial&&trial.used)trial=null;};
/* restart without building the level again */
function begin2(){for(const c of cheeses){c.got=0;c.pull=0;c.m.visible=true;c.m.position.set(c.x,c.y,c.z);}for(const i of items){i.got=0;i.g.visible=true;}for(const c of checks)c.on=0;for(const c of crumbles){c.s=c.t=0;c.c.off=false;c.g.position.y=c.y;c.g.rotation.x=0;}for(const a of arms)a.a=0;begin();}
/* ---- loading screen ---- */
/* the bar keeps gliding towards n for d seconds, even while the game is busy building */
const load=(n,d=.45)=>{const l=$('loading').style;l.setProperty('--d',d+'s');l.setProperty('--p',n);$('loading').setAttribute('aria-valuenow',Math.round(n*100));},breathe=()=>new Promise(r=>setTimeout(r,34)),nap=()=>new Promise(r=>setTimeout(r,0));
const BULB='<svg viewBox="0 0 24 24"><path d="M12 2a7 7 0 0 0-4 12.700c.6.5 1 1.300 1 2.100V18h6v-1.200c0-.8.4-1.600 1-2.100A7 7 0 0 0 12 2z" fill="#ffc93c"/><path d="M9 19.500h6M10 22h4" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>',tipBox=t=>{$('ltip').innerHTML=BULB+'<span></span>';$('ltip').lastChild.textContent=t;};let veil=true;
function curtain(title,tip,w,num=true){veil=true;const l=$('loading');l.classList.remove('gone','boot');l.style.setProperty('--d','0s');l.style.setProperty('--p',.02);$('ltt').textContent=title;$('lwn').textContent=(num?w+1+' · ':'')+T('w'+w);$('lwn').style.background=WORLDS[w].css;$('lbg').style.backgroundImage=`url(${WPIC[w]})`;tipBox(tip);show('loading');void l.offsetWidth;load(.26,2.2);}
function reveal(){load(1,.22);setTimeout(()=>{veil=false;$('loading').classList.add('gone');takeOver();setTimeout(()=>$('loading').classList.contains('gone')&&hide('loading'),380);},230);}
/* safety net: if a loading screen is still up with nothing left to do, lift it */
let booted=false,vT=0;setInterval(()=>{vT=booted&&veil&&!busy&&!Ads.up&&!$('loading').classList.contains('gone')?vT+1:0;if(vT>2){vT=0;reveal();}},1500);
const LTIPS=['glide','roller','secret','tidy','crumble','jump','arm','gate','spring'];
let busy=false;
const ended=()=>!$('res').classList.contains('hide'); // on the results screen: a level was just won or lost
/* open a level: ad break first (always straight from the tap), then build it behind the loading screen */
async function go(i,day){if(busy||Ads.up||!day&&!isOpen(i))return;busy=true;const after=ended(),w=day?dailyRoute(dayNum()).w:Math.floor(i/10);dropTrial();try{curtain(day?T('daily'):T('level',i+1),T(day?'dailyTip':i%10?LEVELS[i][0]:'i'+w),w);await Ads.brk(after);await breathe();await prepLand(WORLDS[w].land,.28,.45);load(.55,1.2);await breathe();startLevel(i,day);load(.62,.6);await nap();await warm(.62,.94);draw(0,0);await nap();reveal();stT=-.45;}catch(e){console.error(e);home();reveal();}finally{busy=false;}}
async function again(){if(busy||Ads.up)return;busy=true;dropTrial();try{if(ended())await Ads.brk(true);begin2();}finally{busy=false;}}
async function leave(){if(busy||Ads.up)return;busy=true;dropTrial();const after=ended(),w=Math.floor(nextUp()/10);try{curtain(T('menu'),T(LTIPS[Math.floor(Math.random()*LTIPS.length)]),w);if(after)await Ads.brk(true);await breathe();await prepLand(WORLDS[w].land,.28,.45);load(.55,.9);await breathe();home();await warm(.6,.94);draw(0,0);await nap();}catch(e){console.error(e);}finally{busy=false;reveal();}}
let homeN=-1;
function home(){for(const s of['map','shop','pau','res','hud','jb','ban','gust','joy','langs','gift','luck','chest','tap'])hide(s);shield=0;paused=false;$('ban').style.visibility='';jump(false);drop();const n=nextUp();{const u=JSON.stringify(save.use);if(u!==worn)dress(save.use);}if(state!=='home'||homeN!==n){homeN=n;build([LEVELS[n][0],LEVELS[n][1].split(';').slice(0,6).join(';')],Math.floor(n/10));placeAt({x:0,y:0,z:7,d:0});moveAll(0);}happyT=1.2;setState('home');wallet();show('home');show('corner');
 $('bPlayT').textContent=n||save.best[0]?T('playN',n+1):T('play');const d=save.daily[dayNum()];$('dayT').textContent=d?T('bestToday',d):T('newToday');$('gdot').classList.toggle('hide',giftsLeft()<1);$('ldot').classList.toggle('hide',!freeSpin());}
const hexs=n=>'#'+n.toString(16).padStart(6,'0');
function map(){hide('home');show('map');const cur=nextUp();let sum=0;for(const b of Object.values(save.best))sum+=b.s;$('sum').innerHTML=`${icon('star')} ${sum}/300`;
 $('worlds').innerHTML=WORLDS.map((w,i)=>`<div class="w" style="background:${w.css}"><div class="wp" style="background-image:linear-gradient(transparent 35%,${w.css}),url(${WPIC[i]||''})"><h3>${T('w'+i)}</h3><span>${icon('star')} ${Array.from({length:10},(_,j)=>(save.best[i*10+j]||{s:0}).s).reduce((a,b)=>a+b)}/30</span></div><p>${T('i'+i)}</p><div class="ls">${Array.from({length:10},(_,j)=>{const n=i*10+j,b=save.best[n],lock=!isOpen(n);return`<button data-n="${n}" class="${n===cur?'cur':b?'done':''}" ${lock?'disabled':''} aria-label="${T('level',n+1)}">${lock?icon('lock'):`${n+1}<div class="st">${[0,1,2].map(s=>`<span class="${b&&s<b.s?'on':''}">${icon('star')}</span>`).join('')}</div>`}</button>`;}).join('')}</div></div>`).join('');
 const c=$('worlds').children[Math.floor(nextUp()/10)],sh=$('map').querySelector('.sheet');sh.scrollTop=c.offsetTop-sh.offsetTop-76;}
let taps=0;function secretTap(){if(Ads.mode==='gd')return;if(++taps===7){openAll=!openAll;taps=0;beep(990,.3,'triangle',.14,1.5);map();}} // seven taps on the map's title open every level for testing; never saved
function langs(){hide('home');show('langs');$('ll').innerHTML=Object.keys(LANGS).map(l=>`<button data-l="${l}" lang="${l}" class="${l===lang?'on':''}">${LANGS[l]}</button>`).join('');}
function shop(){hide('home');show('shop');trying={...save.use};goods();}
const TABS={w:'wheels',h:'hats',o:'outfits',s:'scarves',f:'fur'};
function goods(){wallet();const ad=Ads.live(),tid=trying[tab];$('bCheese').classList.toggle('hide',!ad);$('bTry').classList.toggle('hide',!ad||!SHOP[tab].list[+tid.slice(1)][1]||save.own.includes(tid)||!!(trial&&trial[tab]===tid));$('bTry').innerHTML=adTag+' <span>'+T('trial')+'</span>';$('bVid').classList.toggle('hide',!ad||!SHOP[tab].list[+tid.slice(1)][1]||save.own.includes(tid));$('bVid').innerHTML=adTag+' <span>'+T('unlock',(save.vid[tid]||0)+'/3')+'</span>';$('tabs').innerHTML=Object.keys(TABS).map(k=>`<button data-t="${k}" class="${k===tab?'on':''}">${T(TABS[k])}</button>`).join('');
 $('goods').innerHTML=SHOP[tab].list.map((g,i)=>{const id=tab+i,own=!g[1]||save.own.includes(id);return`<button data-g="${id}" class="${trying[tab]===id?'on':''}"><img src="${WP+PICS[id]}" alt="${g[0]}"><small>${save.use[tab]===id?T('wearing'):own?T('owned'):trying[tab]===id?`<b>${T('buy')} ${icon('cheese')} ${g[1]}</b>`:`${icon('cheese')} ${g[1]}`}</small></button>`;}).join('');}
$('tabs').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(b){tab=b.dataset.t;trying={...save.use};dress(trying);goods();}});
$('goods').addEventListener('click',e=>{const b=e.target.closest('[data-g]');if(!b)return;const id=b.dataset.g,g=SHOP[tab].list[+id.slice(1)];audio();
 if(!g[1]||save.own.includes(id)){save.use[tab]=id;trying={...save.use};beep(660,.1,'triangle',.1);}
 else if(trying[tab]===id){if(save.cheese>=g[1]){save.cheese-=g[1];save.own.push(id);save.use[tab]=id;trying={...save.use};[523,784,1046].forEach((f,i)=>beep(f,.15,'triangle',.12,1,i*.08));puff(40,mouse.position,{c:[0xffd23f,0xffffff,0xe03a2f],v:3,up:4,y:.8,s:.1,g:5,l:1});}else{toast(T('needN',g[1]-save.cheese));beep(160,.2,'square',.05);}}
 else trying[tab]=id;persist();dress(trying);const s=$('goods').scrollTop;goods();$('goods').scrollTop=s;});
$('worlds').addEventListener('click',e=>{const b=e.target.closest('[data-n]');if(b&&!b.disabled){audio();go(+b.dataset.n);}});
const on=(id,f)=>$(id).addEventListener('click',()=>{audio();$(id).blur();f();});
gfxUI();on('bPlay',()=>go(nextUp()));on('bMap',map);on('bLang',langs);$('mapT').addEventListener('click',secretTap);$('ll').addEventListener('click',e=>{const b=e.target.closest('[data-l]');if(b){save.lang=b.dataset.l;setLang(save.lang);persist();gfxUI();home();}});on('bShop',shop);on('bDay',()=>go(0,true));on('pz',()=>pause(true));on('pGo',()=>pause(false));on('pRe',again);on('rRe',again);on('rAd',extraAd);on('rTwo',twoAd);on('rCp',cont);on('bBoost',boostAd);on('bTime',timeAd);on('bLuck',luck);on('bSpin',spinTap);on('cFree',()=>openChest(CHEST[0]));on('cAd',()=>Ads.reward(()=>openChest(CHEST[1])));on('bVid',()=>{const id=trying[tab];Ads.reward(()=>{const n=save.vid[id]=(save.vid[id]||0)+1;if(n>2){delete save.vid[id];if(!save.own.includes(id))save.own.push(id);save.use[tab]=id;trying={...save.use};dress(trying);toast(T('newItem'));}persist();goods();});});on('bGift',gifts);on('bCheese',()=>Ads.reward(()=>{earn(50);goods();}));on('bTry',()=>Ads.reward(()=>{trial={[tab]:trying[tab]};toast(T('trial'));goods();}));$('gl').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(b&&!b.disabled)takeGift();});on('mus',()=>{save.mus=save.mus?0:1;wallet();persist();});on('rNext',()=>go(lvI+1));
on('mute',()=>{save.mute=save.mute?0:1;if(master)master.gain.value=save.mute?0:1;wallet();persist();});for(const b of document.querySelectorAll('[data-home]'))b.addEventListener('click',b.closest('#res,#pau')?leave:home);

/* ================= DRAW ================= */
const tv=new THREE.Vector3(),tl=new THREE.Vector3();
const near=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
function under(){const p=ball.p;let y=-1e9;for(const c of cols){if(c.off)continue;let t;if(c.hill){const X=p.x-c.sx,Z=p.z-c.sz,q=X*c.fx+Z*c.fz;if(q<0||q>c.len||Math.abs(X*c.fz-Z*c.fx)>c.w/2)continue;t=c.y+hillY(c,q);}else if(c.ax){const dx=p.x-c.x,dz=p.z-c.z,f=c.ax[2],l=dx*c.ax[0][0]+dz*c.ax[0][2],k=Math.hypot(f[0],f[2]),w=(dx*f[0]+dz*f[2])/k;if(Math.abs(l)>c.hx||Math.abs(w)>c.hz*k)continue;t=c.y+w*f[1]/k+c.hy/k;}else{if(Math.abs(p.x-c.x)>c.hx||Math.abs(p.z-c.z)>c.hz)continue;t=c.y+c.hy;}if(t<p.y&&t>y)y=t;}return y;}
let tilt=0,tiltV=0,fRate=0,face0=0,wob=0,wobV=0;const sideX=new THREE.Vector3(1,0,0),sideZ=new THREE.Vector3(.8,0,.6);
function player(dt){const v=ball.v,sp=Math.hypot(v.x,v.z),t=performance.now()/1000,p=ball.p,home=state==='home',a=Math.min(1,sp/2);
 if(!home&&sp>.5)face+=near(face,Math.atan2(v.x,v.z))*Math.min(1,dt*9);
 roll+=(v.x*Math.sin(face)+v.z*Math.cos(face))*dt/R*(ball.on||home?1:.6);if(home)roll+=dt*.6;
 /* the wheel leans into turns; the mouse balances against it like a unicyclist */
 if(dt>0){const fr=near(face0,face)/dt;face0=face;fRate+=(clamp(fr,-6,6)-fRate)*Math.min(1,dt*8);const want=home||!ball.on?0:clamp(-fRate*Math.min(sp,12)*.012+(state==='play'?inp.x*Math.min(1,sp/6)*.09:0),-.34,.34);tiltV+=((want-tilt)*90-tiltV*13)*dt;tilt+=tiltV*dt;
  wobV+=(-wob*46-wobV*3.4-tiltV*2.6)*dt+(ball.on&&!home?rnd(-1,1)*.012*(1+sp*.12):0);wob=clamp(wob+wobV*dt,-.42,.42);}
 const sT=Math.sin(tilt),cT=Math.cos(tilt),rx=-Math.cos(face),rz=Math.sin(face),by=p.y-R;
 wheel.position.set(p.x+rx*sT*R,by+cT*R,p.z+rz*sT*R);wheel.rotation.order=mouse.rotation.order='YXZ';wheel.rotation.y=face;wheel.rotation.z=tilt;spin.rotation.x=roll;mouse.position.set(p.x+rx*sT*(2*R-.03),by+cT*(2*R-.03),p.z+rz*sT*(2*R-.03));mouse.rotation.y=face;mouse.rotation.z=tilt*.35;moods(dt,t,sp,home);
 const push=state==='play'?Math.hypot(inp.x,inp.y):0,turn=state==='play'?inp.x:0;
 lean.rotation.x+=((gliding?-.12:push*.2+Math.min(sp,12)*.012)-lean.rotation.x)*Math.min(1,dt*6);lean.rotation.z=wob*.55-tilt*.3;
 step+=(sp+(home?1.2:0))*dt*3.2;const s=Math.max(a,home?.5:0);const kick=ball.on||home?0:.5;feet.forEach((f,i)=>{const q=i?1:-1,k=clamp(-(tilt*2.2+wob*1.3)*q,0,1);f.position.y=.04+Math.max(0,Math.sin(step)*(i?-1:1))*.075*s*(1-k)+k*.13+kick*.05;f.position.x=q*(.13+k*.12+kick*.05);f.rotation.z=q*(k*.75+kick*.3);f.rotation.x=kick*.5-Math.sin(step+(i?Math.PI:0))*.22*s;});
 chS+=((gliding?1:0)-chS)*Math.min(1,dt*(gliding?14:18));chute.visible=chS>.04;chute.scale.setScalar(Math.max(.01,chS));chute.rotation.z=Math.sin(t*3)*.07;tails.visible=chS<.5;
 const up=gliding?2.7:home?.75:1.12+a*.22+(ball.on?0:.7),ba=gliding?0:clamp(wob*2+tilt*1.7,-.75,.75),fl=scared?.5:.1+Math.min(.35,Math.abs(wobV)*.12);armL.rotation.z=-(up+ba+Math.sin(t*(scared?26:4.2))*fl);armR.rotation.z=up-ba+Math.sin(t*(scared?26:4.2)+1.4)*fl;armL.rotation.x=Math.sin(t*2.1)*.15-a*.2;armR.rotation.x=Math.sin(t*2.1+2)*.15-a*.2;
 trail(dt,t,sp,a);ears.forEach((e,i)=>{e.rotation.z=(i?-1:1)*(.42+(Math.sin(t*.9+i*2)>.985?Math.sin(t*40)*.16:0)+(scared?.35:0));});for(const e of ears)e.rotation.x=-.15-a*.22-(ball.on?0:.2);head.rotation.y=home?Math.sin(t*.7)*.25:-turn*.3;head.rotation.x=-lean.rotation.x*.6-(yawn>0?Math.sin(yawn/1.8*Math.PI)*.28:0);head.rotation.z=Math.sin(t*1.7)*.045+Math.sin(step*.5)*.05*a;
 parcel.scale.set(1+(3-hp)*.07,1-(3-hp)*.2,1);parcel.rotation.z=(3-hp)*.09;for(const c of hatG.children)if(c.userData.prop)c.rotation.y+=dt*(4+sp*3);
 if(state==='goal'){mouse.position.y+=Math.abs(Math.sin(stT*9))*.3;mouse.rotation.y=face+stT*6;armL.rotation.z=-2.5-Math.sin(stT*18)*.3;armR.rotation.z=2.5+Math.sin(stT*18)*.3;}
 const blink=safe>0&&state==='play'&&Math.sin(t*30)>.3;mouse.visible=!blink;
 const u=under(),h=p.y-R-u;blob.visible=u>-1e8&&h<14&&state!=='fall';blob.position.set(p.x,u+.035,p.z);blob.scale.setScalar(ball.on?1:1.25);blob.material.opacity+=((ball.on?(Q>1?0:.3):.5)-blob.material.opacity)*Math.min(1,dt*10);
 if(ball.on&&sp>3&&state==='play')spray(dt,p,v,sp);tracks(p,sp);if(boost>0)puff(2,p,{c:[0xffd23f,0xff8a3c],v:.5,s:.16,l:.35});
 if(rollG)rollG.gain.value+=((ball.on&&state==='play'&&!paused?Math.min(sp,11)*.035:0)-rollG.gain.value)*Math.min(1,dt*10);}
/* what the wheel throws up depends on the ground */
const GRIT=()=>WORLDS[lvW].rain?{c:[0xdff2ff,0xffffff,0xb8dcf0],v:.9,up:2.6,y:-.42,s:.055,g:9,l:.55,a:.85}:land==='snow'?{c:[0xffffff,0xeaf3ff],v:.7,up:1.7,y:-.42,s:.1,g:5,gr:.8,l:.6,a:.9}:land==='forest'?{c:[0x8a6238,0xb08a58,0x6da63c],v:.7,up:1.9,y:-.42,s:.06,g:8,l:.5,a:.95}:land==='candy'?{c:[0xf6dfb4,0xffffff,0xff9cc4],v:.7,up:1.7,y:-.42,s:.05,g:7,l:.5,a:.95}:land==='cloud'?{c:[0xffffff,0xf0e4ff],v:.5,up:.9,y:-.4,s:.24,gr:1.8,l:.8,a:.45}:land==='cave'?{c:[0x9ff0ff,0xffffff,0xd0a8ff],v:.8,up:2.2,y:-.42,s:.045,g:8,l:.55,a:.95}:{c:[0xf0dfc2,0xffffff],v:.4,up:.7,y:-.42,s:.13,gr:2,l:.55,a:.4};
function spray(dt,p,v,sp){if(Math.random()>dt*sp*(Q>1?4.2:1.8))return;const g=GRIT();_p.set(p.x-v.x/sp*.3,p.y,p.z-v.z/sp*.3);puff(1,_p,{...g,r:.12,dir:[-v.x*.16,-v.z*.16]});}
/* the wheel leaves a track in snow, earth, cloud and on wet ground */
const TR=90,trk=(()=>{const g=new THREE.BufferGeometry(),I=[];g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(TR*6),3));g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(TR*8),4));for(let i=0;i<TR-1;i++){const a=i*2;I.push(a,a+1,a+2,a+1,a+3,a+2);}g.setIndex(I);kept.add(g);const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));m.frustumCulled=false;m.renderOrder=1;scene.add(m);return{m,g,pt:[],cut:true};})();
function tracks(p,sp){const w=WORLDS[lvW],k=w.rain?.3:land==='snow'?.42:land==='forest'?.3:land==='cloud'?.26:land==='cave'?.25:land==='candy'?.16:0,L=trk.pt;trk.m.visible=k>0&&Q>1&&state!=='home';if(!trk.m.visible){L.length=0;return;}
 const c=ball.g,still=ball.on&&(!c||!c.mv&&!c.cyl&&!c.cr);if(!still)trk.cut=true;else{const y=p.y-R+.014,q=L[L.length-1];if(!q||trk.cut||Math.hypot(q[0]-p.x,q[2]-p.z)>.16){L.push([p.x,y,p.z,-Math.cos(face)*.17,Math.sin(face)*.17,trk.cut?0:1]);trk.cut=false;if(L.length>TR)L.shift();}}
 const P=trk.g.attributes.position.array,C=trk.g.attributes.color.array,n=L.length;for(let i=0;i<TR;i++){const q=L[Math.min(i,n-1)]||[0,-99,0,0,0,0],a=q[5]*(i+1<n&&!L[i+1][5]?0:1)*k*Math.min(1,i/24)*(i<n?1:0);for(const s of[0,1]){const j=(i*2+s)*3,u=s?1:-1;P[j]=q[0]+q[3]*u;P[j+1]=q[1];P[j+2]=q[2]+q[4]*u;const o=(i*2+s)*4;C[o]=.05;C[o+1]=.05;C[o+2]=.09;C[o+3]=a;}}
 trk.g.attributes.position.needsUpdate=trk.g.attributes.color.needsUpdate=true;}
function trail(dt,t,sp,a){lean.updateWorldMatrix(true,false);const wag=Math.sin(t*2.2)*.16,k=Math.min(1,sp/8);
 flow(tailS,dt,(u,o)=>o.set(Math.sin(u*3.1)*.13+wag*u*u*1.6,.14-.1*Math.sin(u*2.4)+u*u*(.62-k*.12),-.25-u*.62+u*u*.16),u=>.036*(1-u*.72)+.004,u=>.036*(1-u*.72)+.004,22,sideX);
 scarfS.forEach((s,i)=>flow(s,dt,(u,o)=>{const w=u*(i?.42:.52),f=.18+k*.95+(ball.on?0:.25),c=Math.cos(Math.min(1.35,f)),q=Math.sin(Math.min(1.35,f));o.set(-.17-(i?.07:0)-u*(i?.12:.04)+Math.sin(t*9+u*5+i*2)*.045*u*(k+.18),.6-w*c+Math.sin(t*11-u*6+i)*.05*u*(k+.1),-.2-.045*i-w*q);},()=>.066,()=>.02,26,sideZ));}
/* faces: blinking, happy, scared, sleepy, and a soft squash when landing */
let scared=false,happyT=0,yawn=0,still=0,blinkT=2,squash=0,squashV=0,wasOn=true,lastVy=0;
function squeak(f=1500){beep(f,.09,'sine',.09,1.5);beep(f*1.25,.11,'sine',.07,1.35,.1);}
function moods(dt,t,sp,home){shieldM.visible=!!shield&&mouse.visible;shieldM.position.set(ball.p.x,ball.p.y+.55,ball.p.z);shieldM.scale.setScalar(1.12+Math.sin(t*3)*.025);const play=state==='play';happyT-=dt;blinkT-=dt;if(blinkT<-.13)blinkT=rnd(1.4,4.5);
 const fear=(state==='fall')||(play&&!ball.on&&!gliding&&ball.v.y<-8.5);if(fear&&!scared)beep(1900,.45,'sine',.08,.55);scared=fear;
 still=play&&!paused&&sp<.4&&ball.on||home?still+dt:0;if(still>(home?9:6)){still=home?2:1;yawn=1.8;beep(520,.9,'sine',.05,.6);}yawn=sp>1.5?0:Math.max(0,yawn-dt);
 if(ball.on&&!wasOn&&lastVy<-4&&play){const g=GRIT();for(let i=0,n=Math.min(22,6-lastVy*1.4);i<n;i++){const a=i/n*TAU;_p.set(ball.p.x+Math.sin(a)*.3,ball.p.y,ball.p.z+Math.cos(a)*.3);puff(1,_p,{...g,v:0,up:g.up*.7,r:.05,dir:[Math.sin(a)*(1.2-lastVy*.12),Math.cos(a)*(1.2-lastVy*.12)]});}if(lastVy<-9)shake=Math.max(shake,.16);}
 if(ball.on&&!wasOn&&lastVy<-4)squashV-=Math.min(2.6,-lastVy*.24);if(!ball.on&&wasOn&&ball.v.y>4)squashV+=2;wasOn=ball.on;lastVy=ball.v.y;
 squashV+=(-squash*190-squashV*13)*dt;squash=clamp(squash+squashV*dt,-.22,.2);const w=Math.sin(step*2)*.018*Math.min(1,sp/3)+Math.sin(t*2.1)*.012,k=1+squash+w;lean.scale.set(1/Math.sqrt(k),k,1/Math.sqrt(k));
 const joy=happyT>0||state==='goal',sleepy=yawn>.25&&yawn<1.55;for(const e of eyes){e.happy.visible=joy&&!scared;e.shut.visible=!joy&&!scared&&(sleepy||blinkT<0);e.open.visible=!e.happy.visible&&!e.shut.visible;e.open.scale.setScalar(scared?1.2:1);}
 const mo=scared?1.15:joy?.85:yawn>0?Math.sin(yawn/1.8*Math.PI)*1.35:0;mouthO.visible=mo>.05;mouthO.scale.setScalar(Math.max(.05,mo));smile.visible=mo<.5||joy;brow.forEach((b,i)=>b.rotation.z=Math.PI/2+(i?1:-1)*(scared?-.55:-.2));}
let idle=0,cullN=0;
/* hide whatever the haze would swallow anyway */
function cull(){const far=scene.fog.far+6,c=camera.position;for(const t of tiles)t.m.visible=t.c.distanceTo(c)-t.r<far;for(const L of[movers,crumbles,bumpers,arms])for(const o of L){const g=o.g;g.visible=Math.hypot(g.position.x-c.x,g.position.z-c.z)<far*.8;}}
function draw(dt,now){
 player(dt);const p=ball.p,W=WORLDS[lvW];skyU.t.value+=dt;cloudU.t.value+=dt;
 if(state==='home'){idle+=dt;const a=Math.sin(idle*.35)*.55+.25,tall=innerWidth<innerHeight,d=tall?3.9:3.6,sh=!$('shop').classList.contains('hide');camera.position.set(p.x+Math.sin(a)*d,p.y+1.1,p.z+Math.cos(a)*d);const k=tall?0:1.05;camera.lookAt(p.x-Math.cos(a)*k,p.y+(tall?(sh?-.4:.46):.66),p.z+Math.sin(a)*k);}
 else{const sp=Math.hypot(ball.v.x,ball.v.z);if(state==='play'&&sp>1.5){const da=near(camYaw,Math.atan2(ball.v.x,ball.v.z));if(Math.abs(da)<2.3)camYaw+=da*Math.min(1,dt*1.7*Math.min(1,sp/7));}
  const fx=Math.sin(camYaw),fz=Math.cos(camYaw),air=!ball.on&&ball.air>.2?1:0,D=4.75+air*.9+Math.min(1,sp/12)*.35,HY=2.42;const fv=(innerWidth<innerHeight?70:55)+(boost>0?9:0)+Math.max(0,sp-9)*.5;if(Math.abs(camera.fov-fv)>.05){camera.fov+=(fv-camera.fov)*Math.min(1,dt*4);camera.updateProjectionMatrix();}
  if(state==='ready'){const k=1-Math.min(1,stT/1.5),e=k*k*(3-2*k),a=camYaw+e*2.4;camP.set(p.x-Math.sin(a)*(D+e*3),p.y+HY+e*2.7,p.z-Math.cos(a)*(D+e*3));camL.set(p.x+fx*3*(1-e),p.y+.75,p.z+fz*3*(1-e));}
  else{if(state!=='fall'){tv.set(p.x-fx*D,p.y+HY+air*1,p.z-fz*D);camP.lerp(tv,1-Math.exp(-7*dt));}tl.set(p.x+fx*3,p.y+.6-air*.5,p.z+fz*3);camL.lerp(tl,1-Math.exp(-9*dt));}
  camera.position.copy(camP);camera.lookAt(camL);if(shake>0){shake-=dt;camera.position.x+=rnd(-1,1)*shake*.25;camera.position.y+=rnd(-1,1)*shake*.25;}}
 sky.position.copy(camera.position);cloudU.cam.value.copy(camera.position);cloudU.y.value=seaY+(WORLDS[lvW].floor?1.6:2.4);sea.position.set(camera.position.x,seaY+(WORLDS[lvW].floor?0:2.2),camera.position.z);seaU.t.value+=dt;EV.mistY.value=seaY+(WORLDS[lvW].floor?-3:.2);glowLights(dt);EV.rainT.value=WORLDS[lvW].rain?skyU.t.value:0;EV.sunV.value.copy(sunDir).transformDirection(camera.matrixWorldInverse);wheelU.value.set(p.x,p.y-R,p.z);swayT.value+=dt;if(motes.visible||flut.visible){moteU.cam.value.copy(camera.position);moteU.h.value=renderer.domElement.height*.9;}
 sun.position.copy(p).addScaledVector(sunDir,34);sun.target.position.copy(p);lantern.position.set(p.x,p.y+2.2,p.z);
 if(rain.m.visible)rain.step(dt);if(gusts.m.visible){const g=state==='play'?gust:0;gusts.u.op.value=g*.6;gusts.vel.copy(windV).multiplyScalar(gustDir*26);gusts.u.dir.value.copy(windV).multiplyScalar(gustDir*2.4);gusts.step(dt);}
 const t=now/1000;
 for(const c of cheeses)if(!c.got){c.m.rotation.y+=dt*2;{const q=c.m.position.distanceToSquared(camera.position);c.m.visible=q>7&&q<5200;}if(c.mv)c.m.position.set(c.mv.x+c.mv.ox,c.mv.y+c.mv.oy+.7,c.mv.z+c.mv.oz);else if(!c.pull)c.m.position.y=c.y+Math.sin(t*3+c.ph)*.09;}
 for(const i of items)i.g.rotation.y+=dt*2;for(const b of bumpers){b.hit=Math.max(0,b.hit-dt*4);b.g.scale.set(1+b.hit*.25,1-b.hit*.15,1+b.hit*.25);}for(const a of arms)a.g.rotation.y=a.a;for(const c of cols)if(c.cyl)c.g.rotation.y=c.om*lt;
 for(const q of pads)if(q.g){q.sq=Math.max(0,(q.sq||0)-dt*3);q.g.scale.y=1+q.sq*3;}for(const c of checks)c.f.rotation.x+=((c.on?0:1.5)-c.f.rotation.x)*Math.min(1,dt*8);for(const m of movers)if(m.hog&&Math.hypot(m.vx,m.vz)>.05)m.g.rotation.y+=near(m.g.rotation.y,Math.atan2(m.vx,m.vz))*Math.min(1,dt*7);
 for(const s of swarm){const a=t*.5+s.ph,fl=Math.sin(t*16+s.ph)*.9;s.g.position.set(s.x+Math.sin(a)*2.2,s.y+Math.sin(a*2.7)*.4,s.z+Math.cos(a*.8)*2.2);s.g.rotation.y=a+1.6;s.g.children[0].rotation.z=-fl;s.g.children[1].rotation.z=fl;}
 for(const b of balloons){b.g.position.y=b.y+Math.sin(t*.6+b.ph)*1.1;b.g.rotation.y+=dt*.06;}
 if(goal)goal.ring.material.opacity=.5+Math.sin(t*4)*.25;MAT.arrow.map.offset.y=-(t*1.1)%1;$('jb').style.setProperty('--g',Math.max(0,glide/GLIDE*100)+'%');
 if(cullN--<=0){cull();cullN=8;}points.material.uniforms.h.value=renderer.domElement.height*.9;stepParts(dt);camera.updateMatrixWorld();FX.render(scene,camera,skyU.t.value);}
let last=0;
function frame(now){requestAnimationFrame(frame);const raw=(now-last)/1000,dt=clamp(raw,0,.05);last=now;if(document.hidden||veil)return;if(Ads.up){draw(0,now);return;}readKeys();if(paused){draw(0,now);return;}
 tick(dt);if(state==='goal'&&stT>2.1&&$('res').classList.contains('hide'))results(true);if(state==='late'&&stT>1.4&&$('res').classList.contains('hide'))results(false);
 if(state==='fall'&&stT>1.1){placeAt(spawn);safe=1.5;banner('');setState('play');}
 draw(dt,now);
 if(raw>0)gfxWatch(raw);}

/* ================= BOOT ================= */
async function start(d){adopt(d);setLang(save.lang||guessLang());gfxUI();load(.36,.8);tipBox(T(LTIPS[Math.floor(Math.random()*LTIPS.length)]));await breathe();await flushRel(.36,.6);try{await Promise.race([Promise.all([document.fonts.load('700 40px Fredoka'),document.fonts.load('600 16px Fredoka')]),new Promise(r=>setTimeout(r,2500))]);}catch(e){}
 MAT.goal=std({map:text(512,118,g=>{g.fillStyle='#e03a2f';g.fillRect(0,0,512,118);for(let x=0;x<32;x++)for(const y of[0,102]){g.fillStyle=(x+(y?1:0))&1?'#1f2f3d':'#fff';g.fillRect(x*16,y,16,16);}for(const x of[96,176,336,416])env2(g,x,60,58,38,'#ffc93c');g.fillStyle='#fff';g.beginPath();g.moveTo(256,92);g.lineTo(226,56);g.lineTo(245,56);g.lineTo(245,28);g.lineTo(267,28);g.lineTo(267,56);g.lineTo(286,56);g.fill();}),roughness:.6});
 MAT.sign=std({map:text(512,128,g=>{g.fillStyle='#1f2f3d';g.fillRect(0,0,512,128);g.strokeStyle='#ffc93c';g.lineWidth=8;g.strokeRect(6,6,500,116);for(const x of[116,256,396])env2(g,x,64,96,62,x===256?'#e03a2f':'#2b6ea3');}),roughness:.6});
 MAT.mail=std({map:text(128,128,g=>{g.fillStyle='#d42c23';g.fillRect(0,0,128,128);env2(g,64,66,80,54,'#1f2f3d');}),roughness:.45});
 MAT.arrow=new THREE.MeshBasicMaterial({map:(()=>{const[c,g]=canvas(128,128);g.fillStyle='rgba(255,138,30,.85)';g.fillRect(0,0,128,128);g.strokeStyle='#fff3b0';g.lineWidth=20;g.beginPath();g.moveTo(14,92);g.lineTo(64,40);g.lineTo(114,92);g.stroke();const t=tex(c);t.repeat.set(1,1.6);return t;})(),transparent:true,toneMapped:false});
 load(.66,.8);await breathe();{const l=WORLDS[Math.floor(nextUp()/10)].land;await prepLand(l,.62,.7);}load(.74,.8);await breathe();home();await warm(.72,.95);draw(0,0);await nap();const left=1500-(performance.now()-(window.t0||0));if(left>0)await new Promise(r=>setTimeout(r,Math.min(left,1200)));reveal();booted=true;/*hook*/requestAnimationFrame(frame);}
window.claude?.hot?.snapshot?.(()=>save);
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??null);
}
setTimeout(()=>window.THREE?game():document.getElementById('lre').classList.remove('hide'),40); // lets the loading screen paint first
</script>
</body>
</html>
