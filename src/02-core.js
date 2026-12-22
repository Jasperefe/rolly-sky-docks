const $=id=>document.getElementById(id),show=id=>$(id).classList.remove('hide'),hide=id=>$(id).classList.add('hide');
const clamp=(v,a,b)=>v<a?a:v>b?b:v,rnd=(a,b)=>a+Math.random()*(b-a),TAU=Math.PI*2;
const icon=n=>`<svg class="i"><use href="#${n}"/></svg>`;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
THREE.ColorManagement.legacyMode=false;

/* ================= WORLDS AND LEVELS =================
Levels are written as pieces laid end to end, separated by ";".
 dLEN,W dock · gLEN,DY gap · uLEN,DY,W ramp · LW / RW corner · xLEN,W,AMP,SPEED side raft · zLEN,W,AMP,SPEED ferry raft
 nLEN,W,HEIGHT,COUNT rolling hills (forest) · T on a dock makes it a hollow log
 yLEN,W,DY,SPEED lift · qLEN,W crumbling planks · oRADIUS,SPEED turning disc · vLEN,OFFSET twin planks · SSIDE,DOWN secret dock beside the last piece
Things on a piece (sideways,along): lN cheese line · zN zigzag cheese · c C(gold) cheese · b bumper · hSIDE,ALONG,LENGTH,SPEED spinning arm
 sALONG,AMP,SPEED sweeper · jSIDE,ALONG,POWER spring · >SIDE,ALONG boost · t clock · m magnet · kSIDE,ALONG mailbox checkpoint · r railings
 RSIDE,RADIUS,SPEED,PHASE ball rolling towards you · GALONG,SPEED,PHASE gate that rises and sinks · eSIDE,ALONG bubble shield */
const WORLDS=[
 {css:'#2b7cc0',trim:'#2f6f9f',top:0x2f7fd0,mid:0x7db8e8,hor:0xe9f1f4,sunC:0xfff0d0,sunI:2.7,el:34,az:205,cl:0xffffff,cloud:0xffffff,hemi:.45,near:60,far:260,cover:.55,exp:.74},
 {css:'#3d7d3b',trim:'#4d8b3c',land:'forest',floor:'grass',mist:.34,motes:[0xffed8c,1,.1,.13],top:0x4f9fd6,mid:0xa4d9dc,hor:0xe3f0cc,sunC:0xffe3a0,sunI:2.7,el:47,az:215,cl:0xffffff,cloud:0xc9dcae,hemi:.45,near:22,far:120,cover:.5,exp:.64},
 {css:'#d0612b',trim:'#c2502c',top:0x3f6bb0,mid:0xf0a878,hor:0xffdba6,sunC:0xffb870,sunI:2.7,el:17,az:215,cl:0xffd0a8,cloud:0xffe3cc,hemi:.45,near:50,far:230,cover:.8,wind:1,exp:.7},
 {css:'#e0588a',trim:'#ff8fbb',land:'candy',mist:.7,motes:[0xffe3f0,1,.12,.09],top:0x6fb9ee,mid:0xf9c4dd,hor:0xffe9ec,sunC:0xffe6c0,sunI:2.6,el:42,az:210,cl:0xfff4fa,cloud:0xffb9d6,hemi:.5,near:26,far:135,cover:.8,exp:.62},
 {css:'#3d7480',trim:'#2d8078',top:0x54748c,mid:0x86a3b4,hor:0xc3d1d8,sunC:0xdfe9f0,sunI:1.5,el:48,az:190,cl:0xb9c8d2,cloud:0xd3dde4,hemi:.7,near:28,far:150,cover:1,rain:1,slip:1,exp:.72},
 {css:'#6a9a35',trim:'#5f9fd0',land:'garden',floor:'grass',mist:.25,motes:[0xffffff,1,.08,.08],top:0x4aa0e8,mid:0xaadcf5,hor:0xf3f6dc,sunC:0xfff0c4,sunI:2.8,el:52,az:205,cl:0xffffff,cloud:0xd3e6b4,hemi:.5,near:28,far:140,cover:.6,exp:.6},
 {css:'#4b7fb5',trim:'#c9434f',land:'snow',slip:1,mist:.8,motes:[0xffffff,0,-1.7,.1],top:0x5a78b8,mid:0xb9a9d8,hor:0xffdcd0,sunC:0xffd6b0,sunI:2.1,el:26,az:215,cl:0xffe6e0,cloud:0xe6ecfa,hemi:.6,near:24,far:120,cover:.8,exp:.58},
 {css:'#46439a',trim:'#5a4fa3',top:0x0b1436,mid:0x24356e,hor:0x5a6ba6,sunC:0x9db6ff,sunI:1.5,el:40,az:160,cl:0x5f70a8,cloud:0x8595cc,hemi:.5,near:16,far:80,cover:.35,night:1,exp:.62},
 {css:'#8a6fd0',trim:'#9f8bea',land:'cloud',g:.66,night:.4,mist:.85,motes:[0xfff2b8,1,.15,.12],top:0x3a2f7a,mid:0xa77fd0,hor:0xffc4d8,sunC:0xffe0d0,sunI:2,el:38,az:200,cl:0xe8b8e8,cloud:0xd9b8ea,hemi:.6,near:34,far:170,cover:.7,exp:.58},
 {css:'#3d3470',trim:'#6a3fc0',land:'cave',night:1,mist:.35,motes:[0x8ff0ff,1,.06,.1],top:0x120c2c,mid:0x241a4c,hor:0x2b2360,sunC:0xb9a8ff,sunI:1.5,el:58,az:190,cl:0x2a1f55,cloud:0x322d64,hemi:.6,near:20,far:92,cover:0,exp:.78}
];
const DAILY=['d9,3 l3','d16,6.5 R-1.5,.8,4,0 R1.5,.8,4,.5 l3','d10,5 G5,1.3 l2','g3;d7,5 l2','g5,-.8;d8,5 l2','x5,4,2.6,1.1 l1;d6,5 l1','q8,2.8 l2;d5,5 l1','d11,8 h0,5.5,2.4,1.4 z3','o4,1.1 l1;d5,5 l1','v10,1.7 l3;d5,6','d13,8 r b-2,4 b2,4 b0,8 z3','u8,2,4 l2;d6,5 >0,3;g7,-1;d8,5 l1','d9,5 s4.5,1.7,1.7 l2','z4,4,4,.8 l1;d6,5 l1','d7,5 j0,5,16;g2,3;d8,6 l1;g8,-3;d9,6 l2','y5,4,3,1 l1;d7,5 l1;g9,-3;d9,6 l1'],HILLS=['n12,6,.8,2 l3;d5,6','d12,5 T l3','n10,5,.9,1 l2;d5,5','d11,2.6 l3;d5,6'];
const dayNum=()=>{const d=new Date();return d.getFullYear()*1e4+(d.getMonth()+1)*100+d.getDate();};
function dailyRoute(seed){let s=seed;const r=()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
 const w=Math.floor(r()*WORLDS.length),pool=WORLDS[w].land?[...HILLS,...DAILY.slice(0,12)]:[...DAILY];let out='d11,6 l1',turn=r()<.5;
 for(let i=0;i<14&&pool.length;i++){out+=';'+pool.splice(Math.floor(r()*pool.length),1)[0];if(i%3===2){out+=`;${turn?'R':'L'}7 l1 k0,3.5`;turn=!turn;}}
 return{w,lv:['dailyTip',out+';d7,6 l1']};}
function parse(src){const p=x=>{const m=x.match(/^([a-zA-Z>]+)(.*)$/);return[m[1],...(m[2]?m[2].split(',').map(Number):[])];};
 return src.split(';').map(s=>{const[t,...it]=s.trim().split(/\s+/);return{k:p(t),it:it.map(p)};});}

/* ================= SAVE ================= */
const FRESH=()=>({v:4,open:[],lang:'',unlocked:0,best:{},cheese:0,own:['w0','h1','s0','f0','f7','o0','o1'],use:{w:'w0',h:'h1',s:'s0',f:'f0',o:'o1'},mute:0,daily:{}});
let save=FRESH();
function adopt(d){if(!d||typeof d!=='object')return;
 if(d.v===2){const up=n=>+n>=5?+n+5:+n;d={...d,v:3,daily:{},unlocked:up(d.unlocked||0),own:[...(d.own||[]),'f7','o0','o1'],best:Object.fromEntries(Object.entries(d.best||{}).map(([k,b])=>[up(k),b]))};} // the forest went in as world 2, so later levels moved up by five
 if(d.v===3){const to=n=>[0,1,2,4,7][Math.floor(n/5)]*10+n%5,open=[];for(let i=0;i<=Math.min(24,d.unlocked||0);i++)open.push(to(i));d={...d,v:4,daily:{},open,best:Object.fromEntries(Object.entries(d.best||{}).map(([k,b])=>[to(+k),b]))};delete d.unlocked;} // 25 levels became 100: the old ones open their worlds
 if(d.v===4){save={...FRESH(),...d,use:{...FRESH().use,...d.use}};return;}
 if(d.unlocked!=null){save.unlocked=d.unlocked;for(const b of Object.values(d.best||{}))save.cheese+=(b.c||0)*3;}} // first version's saves: keep progress, turn its cheese into money
try{adopt(JSON.parse(localStorage.getItem('rolly-save')||'null'));}catch(e){}
const persist=()=>{try{localStorage.setItem('rolly-save',JSON.stringify(save));}catch(e){}};

/* ================= RENDERER ================= */
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
let ratio=Math.min(2,devicePixelRatio||1);renderer.setPixelRatio(ratio);
renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
$('stage').appendChild(renderer.domElement);
const ANI=Math.min(8,renderer.capabilities.getMaxAnisotropy());
const scene=new THREE.Scene();scene.fog=new THREE.Fog(0xffffff,60,260);
const camera=new THREE.PerspectiveCamera(60,1,.1,900);
function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h);camera.aspect=w/h;camera.fov=w<h?70:55;camera.updateProjectionMatrix();}
addEventListener('resize',resize);resize();

const skyU={top:{value:new THREE.Color()},mid:{value:new THREE.Color()},hor:{value:new THREE.Color()},sunC:{value:new THREE.Color()},cl:{value:new THREE.Color()},sd:{value:new THREE.Vector3(0,1,0)},t:{value:0},cover:{value:.5},night:{value:0}};
const skyMat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,depthTest:false,toneMapped:false,uniforms:skyU,
 vertexShader:'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform vec3 top,mid,hor,sunC,cl,sd;uniform float t,cover,night;varying vec3 vP;
 float H(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
 float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+1.),f.x),f.y);}
 void main(){vec3 d=normalize(vP);float h=max(d.y,0.);vec3 c=mix(hor,mid,smoothstep(0.,.26,h));c=mix(c,top,smoothstep(.16,.8,h));
 float s=max(dot(d,sd),0.);
 if(night>.5){vec2 g=vec2(atan(d.x,d.z)*40.,d.y*60.);float r=H(floor(g));vec2 q=fract(g)-.5;c+=step(.965,r)*smoothstep(.16,.0,length(q))*smoothstep(.08,.4,d.y)*.9;}
 if(d.y>.02){vec2 q=d.xz/(d.y+.16)*1.3+t*.006;float n=N(q)*.5+N(q*2.1+3.)*.28+N(q*4.3+7.)*.15+N(q*8.7)*.07;c=mix(c,cl,smoothstep(.62-.2*cover,.86,n)*smoothstep(.02,.24,d.y)*.85);}
 c+=sunC*(pow(s,8.)*.16+pow(s,70.)*.3+smoothstep(.9988,.9993,s)*1.5);
 gl_FragColor=vec4(c,1.);
 #include <encodings_fragment>
 }`});
const sky=new THREE.Mesh(new THREE.SphereGeometry(400,32,20),skyMat);sky.renderOrder=-10;sky.frustumCulled=false;scene.add(sky);
const hemi=new THREE.HemisphereLight(0xdcebff,0xe8cfa8,.4);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffffff,2.5);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0005;sun.shadow.normalBias=.025;
Object.assign(sun.shadow.camera,{left:-13,right:13,top:13,bottom:-13,near:1,far:75});scene.add(sun,sun.target);
const lantern=new THREE.PointLight(0xffc27a,0,13,1.6);scene.add(lantern);
const sunDir=new THREE.Vector3(),envs={},pmrem=new THREE.PMREMGenerator(renderer);

/* ================= TEXTURES ================= */
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')];}
function tex(c,srgb=true,rep=true){const t=new THREE.CanvasTexture(c);if(srgb)t.encoding=THREE.sRGBEncoding;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=ANI;return t;}
function woodMaps(){const W=512,H=1024,pw=128;const[c,g]=canvas(W,H),[b,h]=canvas(W,H);h.fillStyle='#999';h.fillRect(0,0,W,H);
 for(let i=0;i<4;i++){const k=[-10,8,-2,13][i],x0=i*pw;
  const gr=g.createLinearGradient(x0,0,x0+pw,0);gr.addColorStop(0,`rgb(${168+k},${108+k},${62+k})`);gr.addColorStop(.12,`rgb(${200+k},${138+k},${84+k})`);gr.addColorStop(.88,`rgb(${196+k},${134+k},${80+k})`);gr.addColorStop(1,`rgb(${160+k},${100+k},${56+k})`);g.fillStyle=gr;g.fillRect(x0,0,pw,H);
  for(let j=0;j<20;j++){const x=x0+rnd(8,pw-8),a=rnd(.05,.16),wob=rnd(2,7),ph=rnd(0,6);g.strokeStyle=`rgba(110,60,26,${a})`;h.strokeStyle=`rgba(50,50,50,${a})`;g.lineWidth=h.lineWidth=rnd(1.5,5);
   for(const q of[g,h]){q.beginPath();for(let y=0;y<=H;y+=32){const xx=x+Math.sin(y/H*TAU*2+ph)*wob;y?q.lineTo(xx,y):q.moveTo(xx,y);}q.stroke();}}
  const kx=x0+rnd(34,pw-34),ky=rnd(80,H-80);g.strokeStyle='rgba(100,52,22,.35)';g.lineWidth=2;for(let r=3;r<26;r+=5){g.beginPath();g.ellipse(kx,ky,r*.5,r*1.6,0,0,TAU);g.stroke();}
  const sy=[200,700,430,900][i];
  for(const[q,col]of[[g,'rgba(58,28,10,.85)'],[h,'#000']]){q.fillStyle=col;q.fillRect(x0,0,5,H);q.fillRect(x0,sy,pw,5);}
  g.fillStyle='rgba(255,220,170,.22)';g.fillRect(x0+5,0,3,H);g.fillRect(x0,sy+5,pw,3);
  for(const yy of[sy-18,sy+24])for(const xx of[24,pw-22]){g.fillStyle='#5b4334';g.beginPath();g.arc(x0+xx,yy,5,0,TAU);g.fill();g.fillStyle='rgba(255,240,220,.4)';g.beginPath();g.arc(x0+xx-1.5,yy-1.5,1.8,0,TAU);g.fill();}}
 return[tex(c),tex(b,false)];}
function crackTex(src){const[c,g]=canvas(512,1024);g.drawImage(src,0,0);g.fillStyle='rgba(214,190,150,.4)';g.fillRect(0,0,512,1024);g.strokeStyle='rgba(50,24,8,.85)';g.lineWidth=5;
 for(let i=0;i<12;i++){let x=rnd(0,512),y=rnd(0,1024);g.beginPath();g.moveTo(x,y);for(let j=0;j<6;j++){x+=rnd(-46,46);y+=rnd(10,50);g.lineTo(x,y);}g.stroke();}return tex(c);}
function fasciaTex(col){const[c,g]=canvas(512,128);g.fillStyle='#f6efe2';g.fillRect(0,0,512,128);g.fillStyle=col;g.fillRect(0,0,512,30);g.fillRect(0,114,512,14);g.fillStyle='rgba(0,0,0,.2)';g.fillRect(0,26,512,4);
 for(let i=0;i<2;i++){g.strokeStyle=col;g.lineWidth=5;g.strokeRect(i*256+14,42,228,60);}return tex(c);}
function stripes(a,b,n,slant=0){const[c,g]=canvas(256,64);for(let i=-3;i<n+3;i++){g.fillStyle=i&1?b:a;const x=i*256/n,w=256/n;g.beginPath();g.moveTo(x,0);g.lineTo(x+w,0);g.lineTo(x+w+slant,64);g.lineTo(x+slant,64);g.fill();}return tex(c);}
function text(w,h,draw){const[c,g]=canvas(w,h);g.textAlign='center';g.textBaseline='middle';draw(g);return tex(c,true,false);}
const env2=(g,x,y,w,h,col)=>{g.fillStyle='#fffaf0';g.fillRect(x-w/2,y-h/2,w,h);g.strokeStyle=col;g.lineWidth=w/14;g.strokeRect(x-w/2,y-h/2,w,h);g.beginPath();g.moveTo(x-w/2,y-h/2);g.lineTo(x,y+h*.1);g.lineTo(x+w/2,y-h/2);g.stroke();};
function cloudSprite(){const[c,g]=canvas(256,256);for(let i=0;i<34;i++){const a=rnd(0,TAU),q=Math.sqrt(Math.random()),x=128+Math.cos(a)*q*70,y=135+Math.sin(a)*q*42,r=rnd(22,52);const gr=g.createRadialGradient(x,y-r*.3,0,x,y,r);gr.addColorStop(0,'rgba(255,255,255,.8)');gr.addColorStop(.5,'rgba(250,251,254,.45)');gr.addColorStop(1,'rgba(240,244,250,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2);}
 const s=g.createLinearGradient(0,90,0,215);s.addColorStop(0,'rgba(120,145,180,0)');s.addColorStop(1,'rgba(120,145,180,.4)');g.globalCompositeOperation='source-atop';g.fillStyle=s;g.fillRect(0,0,256,256);return tex(c,true,false);}
function seaTexture(){const[c,g]=canvas(512,512);g.fillStyle='#d3deea';g.fillRect(0,0,512,512);for(let i=0;i<170;i++){const x=rnd(0,512),y=rnd(0,512),r=rnd(20,66);for(const ox of[-512,0,512])for(const oy of[-512,0,512]){const X=x+ox,Y=y+oy;if(X<-70||X>582||Y<-70||Y>582)continue;const gr=g.createRadialGradient(X,Y,0,X,Y,r);gr.addColorStop(0,'rgba(255,255,255,.75)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(X-r,Y-r,r*2,r*2);}}return tex(c);}

const [WOOD,WOODB]=woodMaps();
const std=o=>new THREE.MeshStandardMaterial(o);
const MAT={
 wood:std({map:WOOD,bumpMap:WOODB,bumpScale:.02,roughness:.72}),
 crack:std({map:crackTex(WOOD.image),roughness:.9}),
 fascia:std({roughness:.55}),
 paint:std({vertexColors:true,roughness:.62}),
 shiny:std({vertexColors:true,roughness:.28,metalness:.55}),
 ring:std({map:stripes('#e2382c','#f8f4ec',8),roughness:.45}),
 hazard:std({map:stripes('#ffcb2e','#22303c',8,32),roughness:.45}),
 pole:std({map:stripes('#ffffff','#e2382c',6,32),roughness:.4}),
 glow:std({color:0xffe2a0,emissive:0xffa83a,emissiveIntensity:1.6,roughness:.3}),
 arrow:null,goal:null,sign:null,mail:null
};
/* ---- forest ground ---- */
function dabs(cols,n,a,b,W=512,H=512,base){const[c,g]=canvas(W,H);g.fillStyle=base||cols[0];g.fillRect(0,0,W,H);for(let i=0;i<n;i++){const x=rnd(0,W),y=rnd(0,H),r=rnd(a,b),t=rnd(0,TAU);g.fillStyle=cols[i%cols.length];for(const ox of[-W,0,W])for(const oy of[-H,0,H]){const X=x+ox,Y=y+oy;if(X<-b||X>W+b||Y<-b||Y>H+b)continue;g.beginPath();g.ellipse(X,Y,r,r*.5,t,0,TAU);g.fill();}}return[c,g];}
const GREENS=['#6fae3d','#82bf49','#5f9d36','#95cc58','#77b544'];
function turfTex(path){const[c,g]=dabs(GREENS,2600,3,9);
 const D=['#c79a63','#b98a54','#d3a970','#bd9059'];const blob=(x,y,r,i)=>{for(const oy of[-512,0,512]){g.fillStyle=D[i%4];g.beginPath();g.ellipse(x,y+oy,r,r*.7,i,0,TAU);g.fill();}};
 if(path===1)for(let i=0;i<620;i++){const y=rnd(0,512),q=(Math.random()+Math.random()-1);blob(256+q*112+Math.sin(y/512*TAU)*16,y,rnd(5,20)*(1-Math.abs(q)*.5),i);}
 if(path===2)for(let i=0;i<620;i++){const a=rnd(0,TAU),q=Math.random()*rnd(.4,1)*190;blob(256+Math.cos(a)*q,256+Math.sin(a)*q,rnd(5,19),i);}
 if(path)for(let i=0;i<70;i++){const x=path===1?rnd(170,342):rnd(120,392),y=rnd(10,502),r=rnd(3,7);g.fillStyle='rgba(90,60,30,.35)';g.beginPath();g.ellipse(x+1,y+2,r,r*.7,0,0,TAU);g.fill();g.fillStyle=['#e6d3b0','#cdb896','#b7a68c'][i%3];g.beginPath();g.ellipse(x,y,r,r*.7,0,0,TAU);g.fill();}
 return tex(c);}
function barkTex(moss){const[c,g]=canvas(256,512);g.fillStyle='#8a5c38';g.fillRect(0,0,256,512);for(let i=0;i<150;i++){const x=rnd(0,256),y=rnd(0,512),h=rnd(40,170);g.strokeStyle=['rgba(60,34,18,.5)','rgba(178,128,84,.4)','rgba(100,64,38,.6)'][i%3];g.lineWidth=rnd(2,7);for(const oy of[-512,0,512]){g.beginPath();g.moveTo(x,y+oy);g.quadraticCurveTo(x+rnd(-8,8),y+oy+h/2,x+rnd(-4,4),y+oy+h);g.stroke();}}
 if(moss)for(let i=0;i<900;i++){const x=rnd(0,256),e=Math.abs(x-128)/128;if(Math.random()>.35+e*.6)continue;const y=rnd(0,512),r=rnd(3,11);g.fillStyle=GREENS[i%5];for(const oy of[-512,0,512]){g.beginPath();g.ellipse(x,y+oy,r,r*.7,i,0,TAU);g.fill();}}
 return tex(c);}
function ringsTex(){const[c,g]=canvas(256,256);g.fillStyle='#e3bd84';g.fillRect(0,0,256,256);for(let r=6;r<150;r+=rnd(6,11)){g.strokeStyle=`rgba(140,88,44,${rnd(.35,.7)})`;g.lineWidth=rnd(1.5,3.5);g.beginPath();for(let a=0;a<=TAU+.1;a+=.2){const q=r*(1+.03*Math.sin(a*3+r));a?g.lineTo(128+Math.cos(a)*q,128+Math.sin(a)*q):g.moveTo(128+q,128);}g.stroke();}g.strokeStyle='#75492a';g.lineWidth=16;g.beginPath();g.arc(128,128,122,0,TAU);g.stroke();return tex(c,true,false);}
function padTex(a,b,v){const[c,g]=canvas(256,256);const r=g.createLinearGradient(0,0,256,0);r.addColorStop(0,b);r.addColorStop(.5,a);r.addColorStop(1,b);g.fillStyle=r;g.fillRect(0,0,256,256);g.strokeStyle=v;g.lineWidth=8;g.beginPath();g.moveTo(128,0);g.lineTo(128,256);g.stroke();g.lineWidth=4;for(let y=20;y<330;y+=42)for(const s of[-1,1]){g.beginPath();g.moveTo(128,y);g.quadraticCurveTo(128+s*60,y-26,128+s*128,y-64);g.stroke();}return tex(c,true,false);}
function soilTex(){const[c,g]=dabs(['#8d6240','#9c6f49','#7d5536','#a87b53'],900,6,26,512,512);for(let i=0;i<46;i++){const x=rnd(20,490),y=rnd(20,490),r=rnd(7,20);g.fillStyle='#6b4a31';g.beginPath();g.ellipse(x+2,y+4,r,r*.7,0,0,TAU);g.fill();g.fillStyle=['#b3a18b','#c4b49d','#9d8c78'][i%3];g.beginPath();g.ellipse(x,y,r,r*.68,0,0,TAU);g.fill();}return tex(c);}
function rayTex(){const[c,g]=canvas(64,256);const a=g.createLinearGradient(0,0,64,0);a.addColorStop(0,'#000');a.addColorStop(.5,'#fff');a.addColorStop(1,'#000');g.fillStyle=a;g.fillRect(0,0,64,256);const b=g.createLinearGradient(0,0,0,256);b.addColorStop(0,'#000');b.addColorStop(.25,'rgba(0,0,0,0)');b.addColorStop(.5,'rgba(0,0,0,.2)');b.addColorStop(1,'#000');g.fillStyle=b;g.fillRect(0,0,64,256);return tex(c,true,false);}
Object.assign(MAT,{
 turf:std({map:turfTex(1),roughness:.95}),turf2:std({map:turfTex(2),roughness:.95}),grass:std({map:turfTex(0),roughness:.95}),
 leaf:std({map:tex(dabs(['#ffffff','#d9e8c4','#b9d19c','#f3ffdf','#9fbd80'],1500,7,17,512,512,'#c4d9a6')[0]),vertexColors:true,roughness:.85}),
 bark:std({map:barkTex(0),roughness:.95}),hollow:std({map:barkTex(0),color:0xc9a27c,roughness:1,side:THREE.BackSide}),moss:std({map:barkTex(1),roughness:.95}),rings:std({map:ringsTex(),roughness:.8}),soil:std({map:soilTex(),roughness:1}),
 pad:std({map:padTex('#8fd052','#5aa53a','#d7f2a4'),roughness:.55}),pad2:std({map:padTex('#f3a83b','#d9672a','#ffe0a0'),roughness:.7}),
 cap:std({vertexColors:true,roughness:.35}),
 wing:new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.55,side:THREE.DoubleSide,depthWrite:false}),
 ray:new THREE.MeshBasicMaterial({map:rayTex(),color:0xffefb0,transparent:true,opacity:.13,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,depthWrite:false,toneMapped:false,fog:false})
});

/* ================= GEOMETRY BATCH: everything static in a level becomes a few meshes ================= */
const G={lo:new THREE.SphereGeometry(1,8,6),half:new THREE.CylinderGeometry(1,1,1,16,1,true,-Math.PI/2,Math.PI),cap2:new THREE.CircleGeometry(1,18,Math.PI,Math.PI),disc:new THREE.CircleGeometry(1,32),trunk:new THREE.CylinderGeometry(.62,1,1,12,1,true),dome:new THREE.SphereGeometry(1,24,10,0,TAU,0,Math.PI/2),clump:new THREE.IcosahedronGeometry(1,1),box:new THREE.BoxGeometry(1,1,1),cyl:new THREE.CylinderGeometry(1,1,1,12),cone:new THREE.ConeGeometry(1,1,12),cone4:new THREE.ConeGeometry(1,1,4),sph:new THREE.SphereGeometry(1,14,10),plane:new THREE.PlaneGeometry(1,1),torus:new THREE.TorusGeometry(.2,.062,8,18),rock:new THREE.IcosahedronGeometry(1,2),
 roof:(()=>{const s=new THREE.Shape();s.moveTo(-.5,0);s.lineTo(.5,0);s.lineTo(0,1);const g=new THREE.ExtrudeGeometry(s,{depth:1,bevelEnabled:false});g.translate(0,0,-.5);return g;})()};
{const p=G.rock.attributes.position;const v=new THREE.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const n=1+.16*Math.sin(v.x*5+v.y*3)*Math.cos(v.z*4+v.y*2);p.setXYZ(i,v.x*n,v.y*n,v.z*n);}G.rock.computeVertexNormals();}
{const p=G.clump.attributes.position,n=G.clump.attributes.normal,v=new THREE.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).normalize();n.setXYZ(i,v.x,v.y,v.z);const k=1+.13*Math.sin(v.x*6+v.y*4)*Math.cos(v.z*5-v.y*3);p.setXYZ(i,v.x*k,v.y*k,v.z*k);}}
const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(0,0,0,'YXZ'),_p=new THREE.Vector3(),_s=new THREE.Vector3(),_n=new THREE.Matrix3(),_v=new THREE.Vector3(),_c=new THREE.Color();
const mtx=(x,y,z,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0)=>new THREE.Matrix4().compose(_p.set(x,y,z),_q.setFromEuler(_e.set(rx,ry,rz)),_s.set(sx,sy,sz));
const CELL=34;
class Batch{constructor(tiled){this.tiled=tiled;this.d={};this.base=new THREE.Matrix4();}
 at(m){this.base.copy(m);return this;}
 add(key,geo,m,col=0xffffff,us=1,vs=1){_m.multiplyMatrices(this.base,m);if(this.tiled)key+='|'+Math.round(_m.elements[12]/CELL)+'|'+Math.round(_m.elements[14]/CELL);const d=this.d[key]||(this.d[key]={p:[],n:[],u:[],c:[]});_n.getNormalMatrix(_m);_c.set(col);
  const a=geo.attributes,ix=geo.index,N=ix?ix.count:a.position.count;
  for(let i=0;i<N;i++){const j=ix?ix.getX(i):i;_v.fromBufferAttribute(a.position,j).applyMatrix4(_m);d.p.push(_v.x,_v.y,_v.z);_v.fromBufferAttribute(a.normal,j).applyMatrix3(_n).normalize();d.n.push(_v.x,_v.y,_v.z);d.u.push(a.uv.getX(j)*us,a.uv.getY(j)*vs);d.c.push(_c.r,_c.g,_c.b);}return this;}
 box(x,y,z,w,h,d,col,ry=0,key='paint'){return this.add(key,G.box,mtx(x,y,z,w,h,d,0,ry),col);}
 cyl(x,y,z,r,h,col,key='paint'){return this.add(key,G.cyl,mtx(x,y,z,r,h,r),col);}
 ball(x,y,z,r,col,key='paint',sy=1){return this.add(key,G.sph,mtx(x,y,z,r,r*sy,r),col);}
 build(shadow=true){const g=new THREE.Group();for(const id in this.d){const k=id.split('|')[0],d=this.d[id],b=new THREE.BufferGeometry();const f=(n,a,s)=>b.setAttribute(n,new THREE.Float32BufferAttribute(a,s));f('position',d.p,3);f('normal',d.n,3);f('uv',d.u,2);if(MAT[k].vertexColors)f('color',d.c,3);
   const m=new THREE.Mesh(b,MAT[k]);m.castShadow=shadow&&!['glow','arrow','ray','wing'].includes(k);m.receiveShadow=true;if(this.tiled){b.computeBoundingSphere();tiles.push({m,c:b.boundingSphere.center,r:b.boundingSphere.radius});m.matrixAutoUpdate=false;}this.d[id]=null;g.add(m);}return g;}}
let tiles=[];
const POST=0x7c4c2a,DARK=0x5b371d,BRASS=0xe0a93a,IRON=0x31414f;
/* a dock with its deck top at y=0, w wide (local x), len long (local z) */
function deck(b,w,len,o={}){if(land)return(land==='forest'?earth:slab)(b,w,len,o);
 b.add(o.crack?'crack':'wood',G.plane,mtx(0,0,0,w,len,1,-Math.PI/2),0,w/2,len/4);
 const h=o.thin||.74;b.box(0,-.07,0,w+.14,.13,len+.14,0xb67a48);
 if(!o.crack){const t=(x,z,ry,l)=>b.add('fascia',G.plane,mtx(x,-.13-h/2,z,l,h,1,0,ry),0,Math.max(1,Math.round(l/2.4)),1);
  t(w/2+.02,0,Math.PI/2,len);t(-w/2-.02,0,-Math.PI/2,len);t(0,len/2+.02,0,w);t(0,-len/2-.02,Math.PI,w);b.box(0,-.13-h,0,w,.06,len,DARK);}
 if(o.depth){const L=o.depth,ny=Math.max(2,Math.round(len/4.5)+1);
  for(let i=0;i<ny;i++){const z=-len/2+.35+(len-.7)*i/(ny-1);if(w<3)b.cyl(0,-.8-L/2,z,.2,L,POST);else{for(const s of[-1,1]){b.cyl(s*(w/2-.35),-.8-L/2,z,.19,L,POST);b.cyl(s*(w/2-.35),-1.6,z,.23,.12,IRON);}b.box(0,-2.1,z,w-.7,.16,.12,DARK);}}
  if(w>=3)for(let z=-len/2+1.3;z<len/2-.7;z+=2.6)for(const s of[-1,1])b.add('ring',G.torus,mtx(s*(w/2+.08),-.55,z,1.15,1.15,1,0,Math.PI/2));}
 return b;}
function lamp(b,x,y,z){if(land==='cloud'){b.add('puff',G.clump,mtx(x,y+.05,z,.4,.28,.4),0xffffff);b.cyl(x,y+1,z,.05,2,0xfff4ff);b.add('glow',starG,mtx(x,y+2.3,z,.4,.4,.45));return;}if(land==='forest'){b.cyl(x,y+.55,z,.13,1.1,0xfff0d8).ball(x,y+1.1,z,.2,0xfff0d8);b.add('glow',G.dome,mtx(x,y+1.05,z,.52,.42,.52));for(const[a,q]of[[.4,.3],[2.3,.34],[4.2,.28]])b.ball(x+Math.cos(a)*q,y+1.33,z+Math.sin(a)*q,.07,0xffffff);b.cyl(x+.3,y+.2,z+.15,.06,.4,0xfff0d8);b.add('glow',G.dome,mtx(x+.3,y+.38,z+.15,.22,.18,.22));return;}b.cyl(x,y+1.3,z,.075,2.6,IRON).cyl(x,y+.1,z,.16,.2,BRASS,'shiny').box(x,y+2.8,z,.24,.34,.24,0,0,'glow');b.add('paint',G.cone4,mtx(x,y+3.08,z,.27,.24,.27,0,Math.PI/4),IRON);b.ball(x,y+3.22,z,.05,BRASS,'shiny');}
function house(b,x,y,z,ry,w,h,d,wall,roof,sign){const o=b.base.clone();b.at(o.clone().multiply(mtx(x,y,z,1,1,1,0,ry)));
 b.box(0,h/2,0,w,h,d,wall).box(0,.12,0,w+.12,.24,d+.12,0x8a8f98);b.add('paint',G.roof,mtx(0,h,0,w+.6,h*.55,d+.6),roof);b.box(w*.28,h*1.25,-d*.2,.3,h*.5,.3,0xa04a35);
 b.box(0,h*.27,d/2,w*.24,h*.54,.08,0x6d3f22).box(0,h*.27,d/2+.05,w*.18,h*.46,.04,0x99602f);
 for(const s of[-1,1]){b.box(s*w*.31,h*.5,d/2+.02,w*.2,h*.3,.08,0xffffff);b.box(s*w*.31,h*.5,d/2+.05,w*.15,h*.24,.06,0,0,'glow');b.box(s*w*.31,h*.3,d/2+.1,w*.22,.1,.2,roof);}
 if(sign)b.add('sign',G.plane,mtx(0,h*.86,d/2+.09,w*.8,w*.2,1));b.at(o);}

/* ================= FOREST PIECES ================= */
let land=null,tufts=[],swarm=[];
const GR=[0x7cba42,0x93cc55,0x68a53a,0xa7d766];
function flower(b,x,y,z,s=1){const c=[0xffffff,0xffd9ec,0xffe36e,0xc9b6ff,0xff9fb5][Math.floor(rnd(0,5))];b.cyl(x,y+.13*s,z,.016*s,.26*s,0x5c9a38);for(let i=0;i<5;i++){const a=i/5*TAU;b.add('paint',G.lo,mtx(x+Math.cos(a)*.055*s,y+.28*s,z+Math.sin(a)*.055*s,.042*s,.025*s,.042*s),c);}b.ball(x,y+.29*s,z,.036*s,0xffb52e);}
function shroom(b,x,y,z,s,col=0xe8483a){b.cyl(x,y+.16*s,z,.09*s,.34*s,0xfff3df);b.add('cap',G.dome,mtx(x,y+.27*s,z,.28*s,.24*s,.28*s),col);b.add('cap',G.disc,mtx(x,y+.272*s,z,.28*s,.28*s,1,Math.PI/2),0xffe9cf);for(const[a,q,h]of[[.3,.13,.47],[2.2,.17,.44],[4.1,.15,.46],[5.4,.22,.39]])b.ball(x+Math.cos(a)*q*s,y+h*s,z+Math.sin(a)*q*s,.045*s,0xffffff,'paint',.7);}
function tuft(b,x,y,z,s){_v.set(x,y,z).applyMatrix4(b.base);tufts.push([_v.x,_v.y,_v.z,s]);}
/* earth cliff under a w by len lawn, wobbling outwards on the way down */
function cliff(b,w,len,depth,key='soil'){const pts=[],st=1.3,nx=Math.max(2,Math.round(w/st)),nz=Math.max(2,Math.round(len/st));
 for(let i=0;i<nx;i++)pts.push([-w/2+w*i/nx,-len/2,0,-1]);for(let i=0;i<nz;i++)pts.push([w/2,-len/2+len*i/nz,1,0]);for(let i=0;i<nx;i++)pts.push([w/2-w*i/nx,len/2,0,1]);for(let i=0;i<nz;i++)pts.push([-w/2,len/2-len*i/nz,-1,0]);
 const n=pts.length,lv=[[-.1,0,0],[-.7,-.1,.1],[-2,-.35,.32],[-4.2,-.45,.45],[-7.5,-.1,.55],[-depth-.5,.7,.6]],P=[],U=[],I=[];
 lv.forEach(([y,inn,j],l)=>{let first=null;for(let i=0;i<=n;i++){const q=pts[i%n];let v;if(i===n)v=first;else{const k=Math.sin(i*2.3+l*1.7)*j+Math.cos(i*1.1-l*2.1)*j*.6,L=Math.hypot(q[0]/w,q[1]/len)||1,cx=q[0]/w/L,cz=q[1]/len/L;v=[q[0]+(q[2]||cx*.6)*(inn+k),y,q[1]+(q[3]||cz*.6)*(inn+k)];if(!first)first=v;}P.push(...v);U.push(i*st/4,y/4);}});
 for(let l=0;l<lv.length-1;l++)for(let i=0;i<n;i++){const a=l*(n+1)+i,c=a+n+1;I.push(a,a+1,c,a+1,c+1,c);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();b.add(key,g,new THREE.Matrix4());}
function bee(b,x,y,z,bug){if(bug){b.ball(x,y,z,.25,0xe0362f,'shiny',.8).ball(x,y,z+.2,.15,0x241a1c);for(const[u,v]of[[.12,.05],[-.12,.05],[.1,-.13],[-.1,-.13]])b.ball(x+u,y+.16,z+v,.05,0x241a1c);for(const s of[-1,1]){b.ball(x+s*.07,y+.05,z+.32,.035,0xffffff);b.add('wing',G.disc,mtx(x+s*.24,y+.2,z-.05,.22,.13,1,-1.1,s*.5,s*.5));}return;}b.ball(x,y,z,.24,0xffc928,'paint',.88);b.add('paint',G.cyl,mtx(x,y,z-.02,.238,.08,.215,Math.PI/2),0x33261d);b.add('paint',G.cyl,mtx(x,y,z-.15,.19,.06,.17,Math.PI/2),0x33261d);b.ball(x,y+.02,z+.2,.15,0x4a382a);for(const s of[-1,1]){b.ball(x+s*.07,y+.05,z+.32,.035,0xffffff);b.add('wing',G.disc,mtx(x+s*.2,y+.26,z-.03,.2,.12,1,-1.1,s*.5,s*.5));}}
function log(b,w,len,depth){const r=w/2+.05,h=Math.max(.62,w*.42);b.add('moss',G.plane,mtx(0,0,0,w,len,1,-Math.PI/2),0,1,len/4);b.add('bark',G.half,mtx(0,-.01,0,r,len,h,Math.PI/2),0,2,len/4);for(const s of[-1,1])b.add('rings',G.cap2,mtx(0,-.01,s*len/2,r,h,1,0,s>0?0:Math.PI));
 for(const s of[-1,1]){const z=s*(len/2-1.4);b.add('bark',G.trunk,mtx(0,-h*.7-depth/2,z,.5,depth,.5),0,2,depth/4);}
 for(let i=0;i<len/3.4;i++){const z=-len/2+1.2+i*3.2,s=i&1?1:-1;b.add('bark',G.trunk,mtx(s*(r+.15),-.32,z,.13,.55,.13,0,0,-s*1.1),0,1,.5);b.add('leaf',G.clump,mtx(s*(r+.42),-.12,z,.3,.24,.3),GR[i%4]);}
 for(let i=0;i<len*1.2;i++)tuft(b,(i&1?1:-1)*(w/2-rnd(0,.08)),-.03,rnd(-len/2,len/2),rnd(.45,.8));}
function earth(b,w,len,o){
 if(o.crack){b.add('pad2',G.plane,mtx(0,0,0,w,len,1,-Math.PI/2));b.box(0,-.055,0,w+.04,.1,len,0xc25a20);return b;}
 if(o.thin===.45){b.add('pad',G.plane,mtx(0,0,0,w,len,1,-Math.PI/2));b.box(0,-.07,0,w+.1,.13,len+.1,0x4f9634);b.add('leaf',G.sph,mtx(0,-.36,0,w*.46,.3,len*.46),0x6bab3f);
  for(const s of[-1,1])for(const e of[-1,1]){bee(b,s*(w/2+.42),.5,e*(len/2-.45),o.bug);b.add('paint',G.cyl,mtx(s*(w/2+.2),.2,e*(len/2-.45),.018,.62,.018,0,0,-s*.75),0xfff3d6);}return b;}
 if(o.thin){b.add('turf',G.plane,mtx(0,0,0,w,len,1,-Math.PI/2),0,1,len/6);b.box(0,-.105,0,w+.14,.2,len,0x6da63c);b.add('soil',G.box,mtx(0,-.75,0,w-.05,1.15,len),0,len/4,.4);for(let i=0;i<len*1.6;i++)tuft(b,(i&1?1:-1)*(w/2-rnd(0,.35)),-.02,rnd(-len/2,len/2),rnd(.6,1.1));return b;}
 if(w<3.2){log(b,w,len,o.depth);return b;}
 if(o.corner)b.add('turf2',G.plane,mtx(0,0,0,w,len,1,-Math.PI/2));else b.add('turf',G.plane,mtx(0,0,0,w,len,1,-Math.PI/2),0,1,len/6);
 b.box(0,-.105,0,w+.14,.2,len+.02,0x6da63c);cliff(b,w,len,o.depth);
 const edge=(n,f)=>{for(let i=0;i<n;i++)f((i&1?1:-1)*(w/2-Math.random()**2*.7),rnd(-len/2+.1,len/2-.1),i);};
 if(!o.corner){edge(len*3.2,(x,z)=>tuft(b,x,-.02,z,rnd(.6,1.25)));edge(len*.55,(x,z)=>flower(b,x*.98,0,z,rnd(.8,1.3)));edge(Math.round(len/5),(x,z)=>shroom(b,x*.95,0,z,rnd(.5,.95),[0xe8483a,0xf0914a,0xb98ad6][Math.floor(rnd(0,3))]));}
 else for(const s of[-1,1])for(const e of[-1,1]){for(let i=0;i<7;i++)tuft(b,s*(w/2-rnd(0,1.1)),-.02,e*(w/2-rnd(0,1.1)),rnd(.7,1.3));flower(b,s*(w/2-.4),0,e*(w/2-.7),1.2);}
 return b;}
const hillY=(c,t)=>c.H*(1-Math.cos(t/c.len*TAU*c.N))/2,hillS=(c,t)=>c.H*Math.PI*c.N/c.len*Math.sin(t/c.len*TAU*c.N);
/* a lawn that rolls up and down: origin at its start, running along local z */
function hills(b,w,c,depth){const n=Math.round(c.len*2.2),mk=(key,f,us)=>{const P=[],N=[],U=[],I=[];for(let i=0;i<=n;i++){const t=c.len*i/n;for(const[x,y,z,nx,ny,nz,u,v]of f(t,hillY(c,t),hillS(c,t))){P.push(x,y,z);N.push(nx,ny,nz);U.push(u,v);}}const m=P.length/3/(n+1);for(let i=0;i<n;i++)for(let j=0;j<m;j+=2){const a=i*m+j;I.push(a,a+m,a+1,a+1,a+m,a+m+1);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);b.add(key,g,new THREE.Matrix4(),THEME[land].lip);};
 const T=THEME[land];mk(T.top,(t,y,s)=>{const l=Math.hypot(1,s);return[[-w/2,y,t,0,1/l,-s/l,0,t/(T.tile||6)],[w/2,y,t,0,1/l,-s/l,land==='forest'?1:w/(T.tile||6),t/(T.tile||6)]];});
 const q=w/2+.07;mk('paint',(t,y)=>[[q,y-.01,t,1,.3,0,0,0],[q,y-.22,t,1,0,0,0,0]]);mk('paint',(t,y)=>[[-q,y-.22,t,-1,0,0,0,0],[-q,y-.01,t,-1,.3,0,0,0]]);
 const e=w/2-.02;mk(T.side,(t,y)=>[[e,y-.1,t,1,.1,0,t/4,y/4],[e+.5,-depth,t,1,.1,0,t/4,-depth/4]]);mk(T.side,(t,y)=>[[-e-.5,-depth,t,-1,.1,0,t/4,-depth/4],[-e,y-.1,t,-1,.1,0,t/4,y/4]]);
 for(let i=0;i<c.len*3.2;i++){const t=rnd(.1,c.len-.1);if(land!=='forest'&&land!=='garden')continue;tuft(b,(i&1?1:-1)*(w/2-Math.random()**2*.7),hillY(c,t)-.03,t,rnd(.6,1.25));if(i%6===0)flower(b,(i&4?1:-1)*(w/2-rnd(.1,.6)),hillY(c,t)-.02,t,rnd(.8,1.3));}}
/* a hollow log arching over the path */
function tunnel(b,w,len){const T=THEME[land].tube,fo=land==='forest';const r=w/2+.55,cy=1.35;const g=new THREE.CylinderGeometry(1,1,1,28,1,true,Math.PI/2-.55,Math.PI+1.1);b.add(T[0],g,mtx(0,cy,0,r+.4,len-1,r+.4,Math.PI/2),0,4,len/4);b.add(T[1],g,mtx(0,cy,0,r,len-1,r,Math.PI/2),0,4,len/4);
 for(const s of[-1,1])b.add(T[2],new THREE.RingGeometry(r,r+.4,28,1,-.55,Math.PI+1.1),mtx(0,cy,s*(len/2-.5),1,1,1,0,s>0?0:Math.PI));
 if(fo)for(let i=0;i<len;i++){const a=rnd(-.9,.9),z=rnd(-len/2+1.4,len/2-1.4);b.add('leaf',G.clump,mtx(Math.sin(a)*(r+.4),cy+Math.cos(a)*(r+.4),z,rnd(.5,1),rnd(.25,.45),rnd(.5,1)),GR[i%4]);}
 for(let i=0;i<len/3;i++)for(const s of[-1,1]){const z=-len/2+1.6+i*3;b.cyl(s*(w/2-.25),.18,z,.05,.36,0xfff0d8);b.add('glow',G.dome,mtx(s*(w/2-.25),.34,z,.22,.17,.22));}
 if(fo)for(const s of[-1,1])shroom(b,s*(r+.1),.02,-len/2+.4,1.5);}
function hog(b){b.ball(0,-.55,0,.46,0x8a6242);for(let i=0;i<120;i++){const a=i*2.4,h=1-i/120*1.35,q=Math.sqrt(Math.max(0,1-h*h)),x=Math.cos(a)*q,z=Math.sin(a)*q;if(z>.62&&h<.62)continue;const m=new THREE.Matrix4().compose(new THREE.Vector3(x*.52,-.55+h*.5,z*.52),new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(x,h+.25,z-.45).normalize()),new THREE.Vector3(.065,.27,.065));b.add('paint',G.cone4,m,i%3?0x5f4029:0xa67c55);}
 b.ball(0,-.62,.32,.27,0xf0d3ab);b.ball(0,-.64,.6,.065,0x2a1c14);for(const s of[-1,1]){b.ball(s*.13,-.53,.53,.05,0x1d1410).ball(s*.12,-.51,.575,.017,0xffffff).ball(s*.2,-.66,.5,.05,0xf6a59b,'paint',.6).ball(s*.2,-.38,.33,.09,0xe0b98c);b.ball(s*.22,-.98,.22,.1,0xe0b98c,'paint',.6).ball(s*.22,-.98,-.2,.1,0xe0b98c,'paint',.6);}}
function bunny(b,x,y,z,ry,c=0xf7efe2){const o=b.base.clone();b.at(o.clone().multiply(mtx(x,y,z,1,1,1,0,ry)));b.ball(0,.27,0,.27,c).ball(0,.62,.08,.2,c).ball(0,.28,-.26,.1,0xffffff).ball(0,.58,.27,.03,0xf28fa0);for(const s of[-1,1]){b.add('paint',G.sph,mtx(s*.09,.92,.02,.055,.2,.04,-.1,0,-s*.14),c);b.add('paint',G.sph,mtx(s*.09,.92,.045,.03,.15,.03,-.1,0,-s*.14),0xf9b6bf);b.ball(s*.085,.66,.24,.032,0x241812).ball(s*.13,.57,.22,.035,0xf9b6bf,'paint',.6).ball(s*.13,.06,.16,.09,c,'paint',.6);}b.at(o);}
function tree(b,x,z,y0,h,r){const t=rnd(0,TAU),c=[0x8cc152,0x74ad42,0x9fce5f,0x5f9a3c][Math.floor(rnd(0,4))];b.add('bark',G.trunk,mtx(x,y0+h/2,z,r,h,r,0,t),0,3,h/5);b.add('bark',G.trunk,mtx(x,y0+.9,z,r*1.7,2,r*1.7,0,t),0,3,.5);
 const q=r*3.4+1.4;for(let i=0;i<7;i++){const a=t+i*2.4,k=i<5?q*.72:q*.2;b.add('leaf',G.clump,mtx(x+Math.cos(a)*k,y0+h+(i<5?rnd(-.6,1):q*.62),z+Math.sin(a)*k,q*rnd(.62,.82),q*rnd(.46,.6),q*rnd(.62,.82),0,a),c);}
 for(let i=0;i<2;i++){const a=t+i*3+1;b.add('bark',G.trunk,mtx(x+Math.cos(a)*r*1.5,y0+h*.78+i,z+Math.sin(a)*r*1.5,r*.28,r*3.4,r*.28,0,-a,-.95),0,1,1);}}
function pine(b,x,z,y0,h){b.add('bark',G.trunk,mtx(x,y0+h/2,z,.4,h,.4),0,2,h/5);for(let i=0;i<5;i++){const s=3.1-i*.52;b.add('leaf',G.cone,mtx(x,y0+h*.62+i*1.55,z,s,2.5,s),[0x4f8f45,0x5d9e4c][i&1]);}}
const tuftGeo=(()=>{const P=[],N=[],C=[];for(let i=0;i<6;i++){const a=i/6*TAU+.3,q=.05+(i%3)*.03,h=.2+(i%3)*.06,x=Math.cos(a),z=Math.sin(a),w=.03;P.push(x*q-z*w,0,z*q+x*w,x*q+z*w,0,z*q-x*w,x*(q+.1),h,z*(q+.1));for(let j=0;j<3;j++){N.push(x*.3,1,z*.3);const k=j===2?1.12:.62;C.push(k,k,k);}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));return g;})();
const swayT={value:0},tuftM=std({vertexColors:true,side:THREE.DoubleSide,roughness:.9});
tuftM.onBeforeCompile=s=>{s.uniforms.sw=swayT;s.vertexShader='uniform float sw;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n float k=position.y*position.y*3.;transformed.x+=sin(sw*1.8+instanceMatrix[3].x*.7+instanceMatrix[3].z*.4)*k*.35;transformed.z+=cos(sw*1.4+instanceMatrix[3].z*.8)*k*.25;');};
function plantTufts(group){const by={};for(const t of tufts)(by[Math.round(t[0]/CELL)+'|'+Math.round(t[2]/CELL)]||=[]).push(t);for(const k in by)plantTile(group,by[k],k.split('|'));}
function plantTile(group,tufts,[cx,cz]){const m=new THREE.InstancedMesh(tuftGeo,tuftM,tufts.length);tiles.push({m,c:new THREE.Vector3(cx*CELL,0,cz*CELL),r:CELL*.75});tufts.forEach(([x,y,z,s],i)=>{m.setMatrixAt(i,mtx(x,y,z,s*1.5,s*1.35,s*1.5,0,rnd(0,TAU)));m.setColorAt(i,_c.set(GR[i%4]));});m.receiveShadow=true;m.frustumCulled=false;group.add(m);}
