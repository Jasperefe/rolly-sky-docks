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
const FRESH=()=>({v:4,lang:'',last:null,mus:1,gift:null,gfx:0,gauto:0,gday:0,spin:0,bag:{s:0,m:0},done:0,party:0,vid:{},unlocked:0,best:{},cheese:0,own:['w0','h1','s0','f0','f7','o0','o1'],use:{w:'w0',h:'h1',s:'s0',f:'f0',o:'o1'},mute:0,daily:{}});
let save=FRESH();
function adopt(d){if(!d||typeof d!=='object')return;
 if(d.v===2){const up=n=>+n>=5?+n+5:+n;d={...d,v:3,daily:{},unlocked:up(d.unlocked||0),own:[...(d.own||[]),'f7','o0','o1'],best:Object.fromEntries(Object.entries(d.best||{}).map(([k,b])=>[up(k),b]))};} // the forest went in as world 2, so later levels moved up by five
 if(d.v===3){const to=n=>[0,1,2,4,7][Math.floor(n/5)]*10+n%5;d={...d,v:4,daily:{},best:Object.fromEntries(Object.entries(d.best||{}).map(([k,b])=>[to(+k),b]))};delete d.unlocked;} // 25 levels became 100: finished ones stay finished
 if(d.v===4){save={...FRESH(),...d,use:{...FRESH().use,...d.use}};return;}
 if(d.unlocked!=null){save.unlocked=d.unlocked;for(const b of Object.values(d.best||{}))save.cheese+=(b.c||0)*3;}} // first version's saves: keep progress, turn its cheese into money
try{adopt(JSON.parse(localStorage.getItem('rolly-save')||'null'));}catch(e){}
const persist=()=>{try{localStorage.setItem('rolly-save',JSON.stringify(save));}catch(e){}};

/* ================= RENDERER ================= */
const renderer=new THREE.WebGLRenderer({antialias:false,stencil:false,powerPreference:'high-performance'});
let ratio=Math.min(2,devicePixelRatio||1);renderer.setPixelRatio(ratio);
renderer.outputEncoding=THREE.sRGBEncoding;renderer.physicallyCorrectLights=false;renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
$('stage').appendChild(renderer.domElement);
const ANI=Math.min(8,renderer.capabilities.getMaxAnisotropy());
const scene=new THREE.Scene();scene.fog=new THREE.Fog(0xffffff,60,260);
const camera=new THREE.PerspectiveCamera(60,1,.1,900);
let ratio0=ratio;const PXCAP=[0,1.3e6,1.9e6,2.9e6];
function resize(){const w=innerWidth,h=innerHeight;ratio=Math.min(ratio0,Math.max(.6,Math.sqrt(PXCAP[Q||2]/(w*h))));renderer.setPixelRatio(ratio);renderer.setSize(w,h);camera.aspect=w/h;camera.fov=w<h?70:55;camera.updateProjectionMatrix();}
addEventListener('resize',()=>resize());


/* ================= PICTURE PIPELINE, part 1 =================
The scene is drawn in real light values (HDR) into a hidden picture; part 2 (gfx.part) turns that into the final frame.
OUT() lets hand-picked screen colours (sky, sea, sparks) pass through that step unchanged. */
const HDRu={value:0},OUTG=`uniform float uExp;
#if __VERSION__<300
#define textureLod(s,u,l) texture2D(s,u)
#endif

 vec3 OUT(vec3 c){if(uExp<=0.)return c;c=clamp(c,0.,.965);vec3 y=mat3(.643038,.059269,.005962,.311187,.931436,.063929,.045775,.009295,.930118)*c;vec3 A=1.-.983729*y,B=.0245786-.432951*y,C=.000090537+.238081*y;
  vec3 v=(sqrt(max(B*B+4.*A*C,0.))-B)/(2.*A);return max(mat3(1.764741,-.147028,-.036337,-.675778,1.160252,-.162436,-.088963,-.013224,1.198773)*v,0.)/uExp;}
 vec3 S2L(vec3 c){return pow(max(c,0.),vec3(2.2));}`;
/* one tiling noise picture feeds clouds, puddles, grain and sparkle: R soft noise, G billowing puffs, B and A the slope of R */
const NOISE=(()=>{const N=256,P=[1,0,3,2].length,D=new Uint8Array(N*N*4),H=new Float32Array(N*N),W=new Float32Array(N*N);let s=7;const r=()=>{s=s*16807%2147483647;return s/2147483647;};
 for(let o=0,f=4,a=.5;o<6;o++,f*=2,a*=.52){const g=Array.from({length:f*f},r),q=N/f;for(let y=0;y<N;y++){const gy=y/q,y0=gy|0,ty=gy-y0,sy=ty*ty*(3-2*ty),y1=(y0+1)%f;for(let x=0;x<N;x++){const gx=x/q,x0=gx|0,tx=gx-x0,sx=tx*tx*(3-2*tx),x1=(x0+1)%f;const u=g[y0*f+x0],v=g[y0*f+x1],w=g[y1*f+x0],z=g[y1*f+x1];H[y*N+x]+=a*(u+(v-u)*sx+(w-u)*sy+(u-v-w+z)*sx*sy);}}}
 for(let o=0,f=5,a=.58;o<3;o++,f*=2,a*=.45){const pt=Array.from({length:f*f},()=>[r(),r()]),q=N/f;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const gx=x/q,gy=y/q,ix=gx|0,iy=gy|0;let d=9;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const p=pt[(iy+j+f)%f*f+(ix+i+f)%f],dx=ix+i+p[0]-gx,dy=iy+j+p[1]-gy,e=dx*dx+dy*dy;if(e<d)d=e;}W[y*N+x]+=a*Math.max(0,1-d*1.05);}}
 let lo=9,hi=-9;for(const h of H){if(h<lo)lo=h;if(h>hi)hi=h;}for(let i=0;i<H.length;i++)H[i]=(H[i]-lo)/(hi-lo);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x,k=i*4,gx=H[y*N+(x+1)%N]-H[y*N+(x+N-1)%N],gy=H[(y+1)%N*N+x]-H[(y+N-1)%N*N+x];D[k]=H[i]*255;D[k+1]=Math.min(1,W[i])*255;D[k+2]=clamp(128+gx*900,0,255);D[k+3]=clamp(128+gy*900,0,255);}
 const t=new THREE.DataTexture(D,N,N,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=ANI;t.needsUpdate=true;return t;})();
/* graphics level: 1 low, 2 medium, 3 max. "Auto" starts from a guess and steps down if the device can't keep up */
const phone=matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<900,gpuN=(()=>{try{const g=renderer.getContext(),e=g.getExtension('WEBGL_debug_renderer_info');return e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):'';}catch(x){return'';}})(),qGuess=/swiftshader|llvmpipe|basic render/i.test(gpuN)||!renderer.capabilities.isWebGL2?1:phone||/intel|mali|adreno|powervr/i.test(gpuN)?2:3;
if(save.gauto&&save.gday!==dayNum()){save.gauto=Math.min(3,save.gauto+1);save.gday=dayNum();}
var Q=save.gfx||Math.min(save.gauto||3,qGuess);
resize();
const skyU={top:{value:new THREE.Color()},mid:{value:new THREE.Color()},hor:{value:new THREE.Color()},sunC:{value:new THREE.Color()},cl:{value:new THREE.Color()},sd:{value:new THREE.Vector3(0,1,0)},t:{value:0},cover:{value:.5},night:{value:0},tN:{value:NOISE},uExp:HDRu};
const skyMat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,depthTest:false,toneMapped:false,uniforms:skyU,
 vertexShader:'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:OUTG+`uniform vec3 top,mid,hor,sunC,cl,sd;uniform float t,cover,night;uniform sampler2D tN;varying vec3 vP;
 float H(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
 float D(vec2 q){float a=texture2D(tN,q*.11).r,b=texture2D(tN,q*.31+.37).g,c=texture2D(tN,q*.83+.11).r;return a*.62+b*.24+c*.17;}
 void main(){vec3 d=normalize(vP);float h=max(d.y,0.);vec3 c=mix(hor,mid,smoothstep(0.,.3,h));c=mix(c,top,smoothstep(.16,.85,h));
 float s=max(dot(d,sd),0.);c+=sunC*(pow(s,5.)*.1+pow(s,24.)*.16)*(1.-night*.5);
 if(night>.5){vec2 g=vec2(atan(d.x,d.z)*46.,d.y*70.);float r=H(floor(g));vec2 q=fract(g)-.5;float tw=.65+.35*sin(t*3.+r*80.);c+=step(.955,r)*smoothstep(.2,.0,length(q))*smoothstep(.06,.4,d.y)*tw*vec3(.95,.97,1.1);
  float b=texture2D(tN,d.xz/(d.y+.35)*.16+.2).r;c+=mid*smoothstep(.5,.95,b)*.35*smoothstep(.1,.5,d.y);}
 float sunK=smoothstep(.9986,.9992,s)*(night>.5?.9:1.4)+pow(s,900.)*.7;
 if(d.y>.015&&cover>.01){vec2 q=d.xz/(d.y+.2)*1.15+t*.004;float n=D(q),n2=D(q+sd.xz*.16+.01),lo=.68-.24*cover,a=smoothstep(lo,lo+.2,n);
  float lit=clamp(.62+(n-n2)*3.4,0.,1.);vec3 sh=mix(mid,cl,.42)*.9,cc=mix(sh,min(cl*1.04+sunC*.06,1.),lit);cc+=sunC*pow(s,10.)*(1.-a)*.5;a*=smoothstep(.015,.2,d.y)*.92;c=mix(c,cc,a);sunK*=1.-a*.9;}
 vec3 o=OUT(min(c,1.));o+=sunC*sunK*(uExp>0.?mix(26.,3.,night):1.);
 gl_FragColor=vec4(o,1.);
 #include <encodings_fragment>
 }`});
const sky=new THREE.Mesh(new THREE.SphereGeometry(400,48,32),skyMat);sky.renderOrder=-10;sky.frustumCulled=false;scene.add(sky);
const hemi=new THREE.HemisphereLight(0xdcebff,0xe8cfa8,.4);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffffff,2.5);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0005;sun.shadow.normalBias=.025;
Object.assign(sun.shadow.camera,{left:-13,right:13,top:13,bottom:-13,near:1,far:75});scene.add(sun,sun.target);
const lantern=new THREE.PointLight(0xffc27a,0,13,1.6);scene.add(lantern);
/* three wandering lights sit in the lamps, crystals and glow mushrooms closest to the mouse */
const glowL=Array.from({length:3},()=>{const l=new THREE.PointLight(0xffffff,0,9,1.7);l.visible=false;l.userData={e:null,k:0};scene.add(l);return l;});
const sunDir=new THREE.Vector3(),envs={},pmrem=new THREE.PMREMGenerator(renderer);

/* ================= TEXTURES ================= */
const TX=!renderer.capabilities.isWebGL2?1:qGuess>2?2:1.5;
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d',{willReadFrequently:true})];}
function canvasX(w,h){const[c,g]=canvas(w*TX,h*TX);g.scale(TX,TX);return[c,g];}
function tex(c,srgb=true,rep=true){const t=new THREE.CanvasTexture(c);if(srgb)t.encoding=THREE.sRGBEncoding;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=ANI;return t;}
function woodMaps(){const W=512,H=1024,pw=128;const[c,g]=canvasX(W,H),[b,h]=canvasX(W,H);h.fillStyle='#999';h.fillRect(0,0,W,H);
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
/* four boards side by side without seams: every plank in the game cuts its own piece out of this */
function plankTex(){const W=512,H=1024,[c,g]=canvasX(W,H),D=[[199,140,88],[212,154,98],[188,129,79],[206,146,95]];for(let i=0;i<4;i++){const x0=i*128,[r,q,b]=D[i];g.save();g.beginPath();g.rect(x0,0,128,H);g.clip();g.fillStyle=`rgb(${r},${q},${b})`;g.fillRect(x0,0,128,H);
  for(let j=0;j<130;j++){const x=x0+rnd(-4,132),a=rnd(.02,.1),wb=rnd(1,7),ph=rnd(0,6),dk=Math.random()<.68;g.strokeStyle=dk?`rgba(84,46,20,${a})`:`rgba(255,226,180,${a*.8})`;g.lineWidth=rnd(.5,2.6);g.beginPath();for(let y=0;y<=H;y+=16){const u=y/H*TAU,xx=x+Math.sin(u+ph)*wb+Math.sin(u*3+ph*2)*wb*.3;y?g.lineTo(xx,y):g.moveTo(xx,y);}g.stroke();}
  for(let k=0;k<2;k++){const kx=x0+rnd(28,100),ky=rnd(90,H-90);const z=g.createRadialGradient(kx,ky,1,kx,ky,26);z.addColorStop(0,'rgba(60,28,10,.85)');z.addColorStop(.3,'rgba(96,52,22,.5)');z.addColorStop(1,'rgba(96,52,22,0)');g.fillStyle=z;g.save();g.translate(0,ky);g.scale(1,1.7);g.translate(0,-ky);g.fillRect(kx-26,ky-26,52,52);g.restore();g.strokeStyle='rgba(84,44,18,.3)';g.lineWidth=1.6;for(let e=5;e<34;e+=4.5){g.beginPath();g.ellipse(kx,ky,e*.55,e*1.7,0,0,TAU);g.stroke();}}
  g.strokeStyle='rgba(46,22,8,.5)';for(let k=0;k<9;k++){const x=x0+rnd(6,122),y=rnd(0,H);g.lineWidth=rnd(.8,2);g.beginPath();g.moveTo(x,y);g.lineTo(x+rnd(-3,3),y+rnd(30,150));g.stroke();}g.restore();}return tex(c);}
function crackTex(src){const[c,g]=canvasX(512,1024);g.drawImage(src,0,0,512,1024);g.fillStyle='rgba(214,190,150,.4)';g.fillRect(0,0,512,1024);g.strokeStyle='rgba(50,24,8,.85)';g.lineWidth=5;
 for(let i=0;i<12;i++){let x=rnd(0,512),y=rnd(0,1024);g.beginPath();g.moveTo(x,y);for(let j=0;j<6;j++){x+=rnd(-46,46);y+=rnd(10,50);g.lineTo(x,y);}g.stroke();}return tex(c);}
function fasciaTex(col){const[c,g]=canvasX(512,128);g.fillStyle='#f6efe2';g.fillRect(0,0,512,128);g.fillStyle=col;g.fillRect(0,0,512,30);g.fillRect(0,114,512,14);g.fillStyle='rgba(0,0,0,.2)';g.fillRect(0,26,512,4);
 for(let i=0;i<2;i++){g.strokeStyle=col;g.lineWidth=5;g.strokeRect(i*256+14,42,228,60);}return tex(c);}
function stripes(a,b,n,slant=0){const[c,g]=canvas(256,64);for(let i=-3;i<n+3;i++){g.fillStyle=i&1?b:a;const x=i*256/n,w=256/n;g.beginPath();g.moveTo(x,0);g.lineTo(x+w,0);g.lineTo(x+w+slant,64);g.lineTo(x+slant,64);g.fill();}return tex(c);}
function text(w,h,draw){const[c,g]=canvasX(w,h);g.textAlign='center';g.textBaseline='middle';draw(g);return tex(c,true,false);}
const env2=(g,x,y,w,h,col)=>{g.fillStyle='#fffaf0';g.fillRect(x-w/2,y-h/2,w,h);g.strokeStyle=col;g.lineWidth=w/14;g.strokeRect(x-w/2,y-h/2,w,h);g.beginPath();g.moveTo(x-w/2,y-h/2);g.lineTo(x,y+h*.1);g.lineTo(x+w/2,y-h/2);g.stroke();};
function cloudSprite(){const[c,g]=canvas(256,256);for(let i=0;i<34;i++){const a=rnd(0,TAU),q=Math.sqrt(Math.random()),x=128+Math.cos(a)*q*70,y=135+Math.sin(a)*q*42,r=rnd(22,52);const gr=g.createRadialGradient(x,y-r*.3,0,x,y,r);gr.addColorStop(0,'rgba(255,255,255,.8)');gr.addColorStop(.5,'rgba(250,251,254,.45)');gr.addColorStop(1,'rgba(240,244,250,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2);}
 const s=g.createLinearGradient(0,90,0,215);s.addColorStop(0,'rgba(120,145,180,0)');s.addColorStop(1,'rgba(120,145,180,.4)');g.globalCompositeOperation='source-atop';g.fillStyle=s;g.fillRect(0,0,256,256);return tex(c,true,false);}



/* pictures computed point by point from the noise: rock, snow, ice, cloth, clouds */
const nz=(u,v,ch=0)=>{const d=NOISE.image.data,x=(u-Math.floor(u))*256,y=(v-Math.floor(v))*256,a=x|0,b=y|0,s=x-a,t=y-b,a1=(a+1)&255,b1=(b+1)&255,q=(i,j)=>d[(j*256+i)*4+ch];return((q(a,b)*(1-s)+q(a1,b)*s)*(1-t)+(q(a,b1)*(1-s)+q(a1,b1)*s)*t)/255;};
const hx=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
function pix(w,h,f){const[c,g]=canvas(Math.round(w*TX),Math.round(h*TX)),W=c.width,H=c.height,im=g.createImageData(W,H),d=im.data;for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i+=4){const r=f(x/W,y/H);d[i]=r[0];d[i+1]=r[1];d[i+2]=r[2];d[i+3]=255;}g.putImageData(im,0,0);return c;}
const ramp=(cols,t)=>{t=clamp(t,0,.9999)*(cols.length-1);const i=t|0,k=t-i,a=cols[i],b=cols[i+1];return[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k];};
const ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x);};
/* layered, cracked rock */
const rockPix=(w,h,cols,vein,stretch=1)=>{const C=cols.map(hx),V=vein&&hx(vein);return pix(w,h,(u,v)=>{const a=nz(u,v),b=nz(u+.37,v+.61),p=u*2+(a-.5)*.45,q=v*2*stretch+(b-.5)*.45,m=nz(p,q),n=nz(u*6+b*.4,v*6*stretch+a*.4),f=nz(u*17,v*17*stretch),k=ss(.0,.05,Math.abs(nz(u*3+b*.5,v*3+a*.5)-.5)),k2=ss(0,.035,Math.abs(nz(u*7+a*.3+.2,v*7+b*.3)-.5)),L=Math.round(m*7)/7;let r=ramp(C,(L*.45+m*.2+n*.27+f*.2-.08)*(.55+.45*k)*(.8+.2*k2));if(V){const t=ss(.8,.9,nz(u*4+.3,v*4,1))*ss(.5,.7,n);r=r.map((x,i)=>x+(V[i]-x)*t);}return r;});};
/* rubs dirt, wear and fine grain into a drawn picture */
function weather(c,k=.3,fr=3,fine=.12){const g=c.getContext('2d'),W=c.width,H=c.height,im=g.getImageData(0,0,W,H),d=im.data;for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i+=4){const u=x/W,v=y/H,m=1+(nz(u*fr,v*fr)*.65+nz(u*fr*4,v*fr*4)*.35-.5)*k*2+(nz(u*19,v*19)-.5)*fine*2;d[i]*=m;d[i+1]*=m;d[i+2]*=m;}g.putImageData(im,0,0);return c;}
const [WOOD,WOODB]=woodMaps();
/* ================= SURFACES =================
One recipe for every material: fine grain with real slope, colour drift, rim light, light shining through, sparkle, wet puddles and mist near the bottom.
 g:[grain size, slope, colour drift, large patches]  s:[sparkle, shine-through, rim, how wet it can get]  rel: depth taken from the picture itself  refl: mirror strength */
const EV={wet:{value:0},rainT:{value:0},mistY:{value:-99},mistC:{value:new THREE.Color()},sunV:{value:new THREE.Vector3(0,1,0)},sunL:{value:new THREE.Color()},rimC:{value:new THREE.Color()},det:{value:Q>1?1:0},tN:{value:NOISE}};
THREE.ShaderChunk.fog_fragment=THREE.ShaderChunk.fog_fragment.replace('gl_FragColor.rgb = mix(','fogFactor=pow(fogFactor,FOGP);\n\tgl_FragColor.rgb = mix(').replace('#ifdef USE_FOG','#ifdef USE_FOG\n#define FOGP 1.9');
const skinV=s=>s.replace('#include <common>','#include <common>\nvarying vec3 vWp,vLp,vLn;').replace('#include <project_vertex>',`#include <project_vertex>
 vec4 wp_=vec4(transformed,1.);vLn=objectNormal;
 #ifdef USE_INSTANCING
 wp_=instanceMatrix*wp_;vLn=mat3(instanceMatrix)*vLn;
 #endif
 vLp=wp_.xyz*vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz));vWp=(modelMatrix*wp_).xyz;`);
const skinF=s=>s.replace('#include <common>',`#include <common>
 varying vec3 vWp,vLp,vLn;uniform sampler2D tN;uniform vec4 uG,uS;uniform float uRf,wet,rainT,mistY,det;uniform vec3 mistC,sunV,sunL,rimC;uniform mat3 normalMatrix;float gn=.5,pud=0.,damp=0.;vec3 gr=vec3(0.);
 vec2 h22(vec2 p){p=fract(p*vec2(127.31,311.77));p+=dot(p,p.yx+19.19);return fract(vec2(p.x*p.y,p.x+p.y));}`)
 .replace('#include <color_fragment>',`#include <color_fragment>
 vec3 on=normalize(vLn);
 if(det>.5){vec3 w=on*on;w*=w;w/=w.x+w.y+w.z;vec3 q=vLp*uG.x;vec4 a=texture2D(tN,q.zy),b=texture2D(tN,q.xz),c=texture2D(tN,q.xy);gn=a.r*w.x+b.r*w.y+c.r*w.z;gr=vec3(0.,a.a-.5,a.b-.5)*w.x+vec3(b.b-.5,0.,b.a-.5)*w.y+vec3(c.b-.5,c.a-.5,0.)*w.z;gr-=on*dot(gr,on);diffuseColor.rgb*=1.+(gn-.5)*uG.z;}
 if(uG.w>0.){float m=texture2D(tN,vWp.xz*.021+vWp.y*.013).r,m2=texture2D(tN,vWp.zx*.063).r;diffuseColor.rgb*=1.+(m*.6+m2*.4-.5)*uG.w*1.5;}
 #ifdef USE_NORMALMAP
 float cav=texture2D(normalMap,vUv).a;diffuseColor.rgb*=mix(.62,1.08,smoothstep(.05,.62,cav));
 #endif
 if(wet*uS.w>0.){float fl=smoothstep(.7,.95,on.y),p=texture2D(tN,vWp.xz*.037).r*.68+texture2D(tN,vWp.xz*.13).r*.32;pud=smoothstep(.5,.6,p)*fl*uS.w*wet;damp=wet*uS.w;diffuseColor.rgb*=mix(1.,.66,damp)*mix(1.,.72,pud);}`)
 .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
 #ifdef USE_NORMALMAP
 roughnessFactor*=mix(1.2,.84,cav);
 #endif
 roughnessFactor=clamp(roughnessFactor*(1.+(gn-.5)*.5),.03,1.);roughnessFactor=mix(roughnessFactor,min(roughnessFactor,.36),damp*.8);roughnessFactor=mix(roughnessFactor,.045,pud);`)
 .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 normal=normalize(normal-normalMatrix*gr*uG.y*2.6);
 if(pud>0.){vec2 rn=vec2(0.);if(rainT>0.)for(int i=0;i<2;i++){vec2 q=vWp.xz*(i==0?1.7:2.6)+float(i)*7.3,ic=floor(q);vec2 h=h22(ic+floor(rainT*1.1+h22(ic).x)*3.7),d=fract(q)-.3-h*.4;float ph=fract(rainT*1.1+h22(ic).x),l=length(d),k=l-ph*.42;rn+=d/max(l,.01)*sin(k*46.)*exp(-k*k*260.)*(1.-ph)*.5;}
  normal=normalize(mix(normal,normalize(geometryNormal+normalMatrix*vec3(rn.x,0.,rn.y)),pud*.96));}`)
 .replace('#include <output_fragment>',`
 vec3 V_=normalize(vViewPosition);float nv=clamp(dot(normal,V_),0.,1.),dl=clamp(dot(reflectedLight.directDiffuse,vec3(.5)),0.,1.);
 outgoingLight+=(diffuseColor.rgb*.75+.25)*rimC*pow(1.-nv,3.5)*uS.z*(1.-pud);
 if(uS.y>0.)outgoingLight+=diffuseColor.rgb*sunL*uS.y*(pow(clamp(dot(-V_,sunV),0.,1.),4.)*.55+.16*clamp(.5-dot(normal,sunV),0.,1.));
 if(uS.x>0.&&det>.5){vec2 q=(vLp.xz+vLp.y*.7)*34.;vec2 h=h22(floor(q));float s=step(.93,h.x)*smoothstep(.42,.1,length(fract(q)-.5))*pow(max(0.,sin(h.y*40.+dot(V_,vec3(23.,17.,29.)))),12.);outgoingLight+=sunL*s*uS.x*dl*5.*smoothstep(14.,4.,length(vViewPosition));}
 #include <output_fragment>
 #ifdef OPAQUE
 gl_FragColor.a=1.-clamp(max(uRf*smoothstep(.6,.95,abs(on.y)),max(pud,damp*.3*smoothstep(.7,.95,on.y))),0.,1.);
 #endif`)
 .replace('#include <fog_fragment>',`#include <fog_fragment>
 gl_FragColor.rgb=mix(gl_FragColor.rgb,mistC,smoothstep(mistY+7.,mistY+.8,vWp.y));`);
const ALLM=[];
function skin(m,o){const uG={value:new THREE.Vector4(...(o.g||[.55,.22,.16,0]))},uS={value:new THREE.Vector4(...(o.s||[0,0,.22,0]))},uRf={value:o.refl||0};m.userData.u={uG,uS,uRf};
 m.onBeforeCompile=q=>{Object.assign(q.uniforms,EV,{uG,uS,uRf});q.vertexShader=skinV(q.vertexShader);q.fragmentShader=skinF(q.fragmentShader);if(m.userData.more)m.userData.more(q);};m.customProgramCacheKey=()=>'skin'+(m.userData.moreKey||'');return m;}
const split=o=>{const{g,s,rel,relImg,refl,...r}=o;return[r,{g,s,rel,relImg,refl}];};
let lazyRel=[];
const addRel=(m,k)=>{if(!k.rel||!m.map&&!k.relImg)return m;const f=()=>{m.normalMap=relief(k.relImg||m.map.image,k.rel);if(m.map)m.normalMap.repeat.copy(m.map.repeat);m.needsUpdate=true;};lazyRel?lazyRel.push(f):f();return m;};
const std=o=>{const[r,k]=split(o);return addRel(skin(new THREE.MeshStandardMaterial(r),k),k);},phys=o=>{const[r,k]=split(o);return addRel(skin(new THREE.MeshPhysicalMaterial(r),k),k);};
/* turns a drawn picture into depth: slope in RGB, "how high does this spot sit" in A */
function relief(c,k=1,inv){const W=c.width,H=c.height,d=c.getContext('2d').getImageData(0,0,W,H).data,h=new Float32Array(W*H),nd=NOISE.image.data;
 for(let i=0,p=0;i<h.length;i++,p+=4){const x=i%W,y=i/W|0;let v=(d[p]*.3+d[p+1]*.59+d[p+2]*.11)/255;if(inv)v=1-v;h[i]=v+(nd[(((y*3)&255)*256+((x*3)&255))*4]/255-.5)*.1;}
 const b=new Float32Array(W*H),t=new Float32Array(W*H),R=Math.max(3,W>>6),n=2*R+1;
 for(let y=0;y<H;y++){let s=0,o=y*W;for(let x=-R;x<=R;x++)s+=h[o+(x+W)%W];for(let x=0;x<W;x++){t[o+x]=s/n;s+=h[o+(x+R+1)%W]-h[o+(x-R+W)%W];}}
 for(let x=0;x<W;x++){let s=0;for(let y=-R;y<=R;y++)s+=t[((y+H)%H)*W+x];for(let y=0;y<H;y++){b[y*W+x]=s/n;s+=t[((y+R+1)%H)*W+x]-t[((y-R+H)%H)*W+x];}}
 const o=new Uint8Array(W*H*4),q=k*3.2*W/512;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,u=(h[y*W+(x+W-1)%W]-h[y*W+(x+1)%W])*q,v=(h[((y+1)%H)*W+x]-h[((y+H-1)%H)*W+x])*q,l=127/Math.hypot(u,v,1),j=((H-1-y)*W+x)*4;o[j]=128+u*l;o[j+1]=128+v*l;o[j+2]=128+l;o[j+3]=clamp(128+(h[i]-b[i])*520,0,255);}
 const T=new THREE.DataTexture(o,W,H,THREE.RGBAFormat);T.wrapS=T.wrapT=THREE.RepeatWrapping;T.magFilter=THREE.LinearFilter;T.minFilter=THREE.LinearMipmapLinearFilter;T.generateMipmaps=true;T.anisotropy=ANI;T.needsUpdate=true;return T;}
/* a screen colour turned into the light value that ends up as that colour */
function screenCol(c,hex){if(!HDRu.value)return rawColor(c,hex);const s=[(hex>>16&255)/255,(hex>>8&255)/255,(hex&255)/255].map(v=>Math.min(.965,v<.04045?v/12.92:((v+.055)/1.055)**2.4)),m=(M,v)=>[0,1,2].map(i=>M[i]*v[0]+M[i+3]*v[1]+M[i+6]*v[2]);
 const y=m([.643038,.059269,.005962,.311187,.931436,.063929,.045775,.009295,.930118],s).map(y=>{const A=1-.983729*y,B=.0245786-.432951*y,C=.000090537+.238081*y;return(Math.sqrt(Math.max(B*B+4*A*C,0))-B)/(2*A);}),r=m([1.764741,-.147028,-.036337,-.675778,1.160252,-.162436,-.088963,-.013224,1.198773],y);return c.setRGB(...r.map(v=>Math.max(0,v)/HDRu.value));}
const rawColor=(c,hex)=>{c.r=(hex>>16&255)/255;c.g=(hex>>8&255)/255;c.b=(hex&255)/255;return c;};

const MAT={
 wood:std({map:WOOD,rel:1.1,relImg:WOODB.image,roughness:.72,g:[1.3,.1,.12,.35],s:[0,0,.2,1]}),plank:std({map:plankTex(),vertexColors:true,rel:.9,roughness:.62,g:[1.6,.1,.12,.4],s:[0,0,.2,1]}),
 crack:std({map:crackTex(WOOD.image),rel:1.2,roughness:.9,s:[0,0,.2,1]}),
 fascia:std({roughness:.5,g:[.7,.1,.2,.3],s:[0,0,.2,.6]}),
 paint:std({vertexColors:true,roughness:.6,g:[.55,.2,.22,0]}),rockV:std({map:tex(rockPix(512,512,['#6f6a66','#a7a19b','#d2ccc4','#f4efe6'],0,1.6)),rel:2.6,vertexColors:true,roughness:.92,g:[.3,.3,.3,.3],s:[0,0,.3,0]}),snowV:std({vertexColors:true,roughness:.85,g:[.35,.6,.05,0],s:[1,.35,.5,0]}),plaster:std({vertexColors:true,roughness:.85,g:[.5,.4,.3,.2]}),
 shiny:std({vertexColors:true,roughness:.26,metalness:.7,g:[.8,.06,.12,0]}),
 ring:std({map:stripes('#e2382c','#f8f4ec',8),roughness:.45}),
 hazard:std({map:stripes('#ffcb2e','#22303c',8,32),roughness:.45}),
 pole:std({map:stripes('#ffffff','#e2382c',6,32),roughness:.4}),
 glow:std({color:0xffe2a0,emissive:0xff9a2c,emissiveIntensity:3.4,roughness:.3}),
 arrow:null,goal:null,sign:null,mail:null
};
/* ---- forest ground ---- */
function dabs(cols,n,a,b,W=512,H=512,base){const[c,g]=canvasX(W,H);g.fillStyle=base||cols[0];g.fillRect(0,0,W,H);for(let i=0;i<n;i++){const x=rnd(0,W),y=rnd(0,H),r=rnd(a,b),t=rnd(0,TAU);g.fillStyle=cols[i%cols.length];for(const ox of[-W,0,W])for(const oy of[-H,0,H]){const X=x+ox,Y=y+oy;if(X<-b||X>W+b||Y<-b||Y>H+b)continue;g.beginPath();g.ellipse(X,Y,r,r*.5,t,0,TAU);g.fill();}}return[c,g];}
const GREENS=['#6fae3d','#82bf49','#5f9d36','#95cc58','#77b544'];
function turfTex(path){const[c,g]=dabs(['#5c9433','#6fa83e','#548a2f','#7db548','#649c38'],900,8,26);
 const wrap=(x,y,p,f)=>{for(const ox of[-512,0,512])for(const oy of[-512,0,512]){const X=x+ox,Y=y+oy;if(X<-p||X>512+p||Y<-p||Y>512+p)continue;f(X,Y);}};
 for(let i=0;i<(TX>1.6?9000:5000);i++){const x=rnd(0,512),y=rnd(0,512),a=rnd(0,TAU),l=rnd(5,13);g.strokeStyle=['#3f7422','#a2d35c','#83bd4a','#6aa53b','#94c852','#4f8a2b','#b9dc74'][i%7];g.globalAlpha=rnd(.35,.9);g.lineWidth=rnd(.7,1.8);wrap(x,y,14,(X,Y)=>{g.beginPath();g.moveTo(X,Y);g.lineTo(X+Math.cos(a)*l,Y+Math.sin(a)*l);g.stroke();});}g.globalAlpha=1;
 if(!path)return tex(c);
 /* worn earth: soft patches first, then thousands of crumbs, then a few half-buried stones */
 const at=()=>{if(path===1){const y=rnd(0,512),q=(Math.random()+Math.random()+Math.random())/1.5-1;return[256+q*104+Math.sin(y/512*TAU)*16+Math.sin(y/512*TAU*3)*7,y,Math.abs(q)];}const a=rnd(0,TAU),q=Math.random()**.62;return[256+Math.cos(a)*q*168,256+Math.sin(a)*q*168,q];};
 const oy=path===1?[-512,0,512]:[0];
 for(let i=0;i<240;i++){const[x,y,q]=at(),r=rnd(18,40)*(1-q*.45);for(const o of oy){const z=g.createRadialGradient(x,y+o,0,x,y+o,r),k=['172,130,84','156,115,72','186,144,96'][i%3];z.addColorStop(0,`rgba(${k},.62)`);z.addColorStop(.55,`rgba(${k},.4)`);z.addColorStop(1,`rgba(${k},0)`);g.fillStyle=z;g.fillRect(x-r,y+o-r,r*2,r*2);}}
 for(let i=0;i<(TX>1.6?9000:5000);i++){const[x,y]=at(),r=rnd(.5,2.1);g.globalAlpha=rnd(.25,.85);g.fillStyle=['#8a6238','#c9a06a','#6f4c2a','#dcb984','#a57d4e'][i%5];g.beginPath();g.ellipse(x,y,r,r*rnd(.5,1),i,0,TAU);g.fill();}g.globalAlpha=1;
 for(let i=0;i<46;i++){const[x,y]=at(),r=rnd(2.5,7.5),t=rnd(0,3),q=rnd(.6,.9);g.fillStyle='rgba(58,36,16,.55)';g.beginPath();g.ellipse(x+.8,y+1.6,r*1.12,r*q*1.12,t,0,TAU);g.fill();const z=g.createRadialGradient(x-r*.3,y-r*.4,0,x,y,r),k=[[205,188,160],[178,162,140],[190,172,150]][i%3];z.addColorStop(0,`rgb(${k.map(v=>v+30)})`);z.addColorStop(1,`rgb(${k.map(v=>v-34)})`);g.fillStyle=z;g.beginPath();g.ellipse(x,y,r,r*q,t,0,TAU);g.fill();}
 return tex(c);}
function barkTex(moss){const[c,g]=canvasX(256,512);g.fillStyle='#8a5c38';g.fillRect(0,0,256,512);for(let i=0;i<150;i++){const x=rnd(0,256),y=rnd(0,512),h=rnd(40,170);g.strokeStyle=['rgba(60,34,18,.5)','rgba(178,128,84,.4)','rgba(100,64,38,.6)'][i%3];g.lineWidth=rnd(2,7);for(const oy of[-512,0,512]){g.beginPath();g.moveTo(x,y+oy);g.quadraticCurveTo(x+rnd(-8,8),y+oy+h/2,x+rnd(-4,4),y+oy+h);g.stroke();}}
 if(moss)for(let i=0;i<9000;i++){const x=rnd(0,256),y=rnd(0,512),e=Math.abs(x-128)/128;if(Math.random()>ss(.42,.66,nz(x/256*2+.3,y/512*3)*.75+e*.38))continue;const r=rnd(.7,2.6);g.fillStyle=GREENS[i%5];for(const oy of[-512,0,512]){g.beginPath();g.ellipse(x,y+oy,r,r*.7,i,0,TAU);g.fill();}}
 return tex(c);}
function ringsTex(){const[c,g]=canvasX(256,256);g.fillStyle='#e3bd84';g.fillRect(0,0,256,256);for(let r=6;r<150;r+=rnd(6,11)){g.strokeStyle=`rgba(140,88,44,${rnd(.35,.7)})`;g.lineWidth=rnd(1.5,3.5);g.beginPath();for(let a=0;a<=TAU+.1;a+=.2){const q=r*(1+.03*Math.sin(a*3+r));a?g.lineTo(128+Math.cos(a)*q,128+Math.sin(a)*q):g.moveTo(128+q,128);}g.stroke();}g.strokeStyle='#75492a';g.lineWidth=16;g.beginPath();g.arc(128,128,122,0,TAU);g.stroke();return tex(c,true,false);}
function padTex(a,b,v){const[c,g]=canvasX(256,256);const r=g.createLinearGradient(0,0,256,0);r.addColorStop(0,b);r.addColorStop(.5,a);r.addColorStop(1,b);g.fillStyle=r;g.fillRect(0,0,256,256);g.strokeStyle=v;g.lineWidth=8;g.beginPath();g.moveTo(128,0);g.lineTo(128,256);g.stroke();g.lineWidth=4;for(let y=20;y<330;y+=42)for(const s of[-1,1]){g.beginPath();g.moveTo(128,y);g.quadraticCurveTo(128+s*60,y-26,128+s*128,y-64);g.stroke();}return tex(c,true,false);}
function soilTex(){const c=rockPix(512,512,['#4a2f1c','#79522f','#9c6f44','#c39a68']),g=c.getContext('2d');g.save();g.scale(TX,TX);for(let i=0;i<44;i++){const x=rnd(20,490),y=rnd(20,490),r=rnd(5,17),t=rnd(0,3);g.fillStyle='rgba(38,22,10,.6)';g.beginPath();g.ellipse(x+1.5,y+3.5,r*1.08,r*.76,t,0,TAU);g.fill();const z=g.createRadialGradient(x-r*.3,y-r*.4,0,x,y,r),k=[[179,161,139],[196,180,157],[157,140,120]][i%3];z.addColorStop(0,`rgb(${k.map(v=>v+28)})`);z.addColorStop(1,`rgb(${k.map(v=>v-46)})`);g.fillStyle=z;g.beginPath();g.ellipse(x,y,r,r*.7,t,0,TAU);g.fill();}g.restore();return tex(c);}
function rayTex(){const[c,g]=canvas(64,256);const a=g.createLinearGradient(0,0,64,0);a.addColorStop(0,'#000');a.addColorStop(.5,'#fff');a.addColorStop(1,'#000');g.fillStyle=a;g.fillRect(0,0,64,256);const b=g.createLinearGradient(0,0,0,256);b.addColorStop(0,'#000');b.addColorStop(.25,'rgba(0,0,0,0)');b.addColorStop(.5,'rgba(0,0,0,.2)');b.addColorStop(1,'#000');g.fillStyle=b;g.fillRect(0,0,64,256);return tex(c,true,false);}
Object.assign(MAT,{
 turf:std({map:turfTex(1),rel:1.3,roughness:.9,g:[.8,.3,.3,.7],s:[0,.12,.3,0]}),turf2:std({map:turfTex(2),rel:1.3,roughness:.9,g:[.8,.3,.3,.7],s:[0,.12,.3,0]}),grass:std({map:turfTex(0),rel:1.3,roughness:.9,g:[.5,.4,.4,.8],s:[0,.12,.3,0]}),
 leaf:std({map:tex(dabs(['#ffffff','#d9e8c4','#b9d19c','#f3ffdf','#9fbd80'],1500,7,17,512,512,'#c4d9a6')[0]),vertexColors:true,rel:1.4,roughness:.8,g:[.4,.5,.4,.3],s:[0,.5,.4,0]}),
 bark:std({map:barkTex(0),rel:2.4,roughness:.92,g:[.5,.3,.3,.3]}),hollow:std({map:barkTex(0),color:0xc9a27c,roughness:1,side:THREE.BackSide}),moss:std({map:barkTex(1),rel:2,roughness:.9,g:[.6,.3,.3,.4]}),rings:std({map:ringsTex(),rel:1.4,roughness:.75}),soil:std({map:soilTex(),rel:2.2,roughness:.98,g:[.22,.7,.55,.4]}),
 pad:std({map:padTex('#8fd052','#5aa53a','#d7f2a4'),rel:1,roughness:.5,s:[0,.5,.4,0]}),pad2:std({map:padTex('#f3a83b','#d9672a','#ffe0a0'),rel:1,roughness:.65,s:[0,.4,.4,0]}),
 cap:std({vertexColors:true,roughness:.3,g:[.5,.08,.1,0],s:[0,.22,.35,0]}),
 wing:new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.55,side:THREE.DoubleSide,depthWrite:false}),
 ray:new THREE.MeshBasicMaterial({map:rayTex(),color:new THREE.Color(0xffefb0).multiplyScalar(6),transparent:true,opacity:.13,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,depthWrite:false,toneMapped:false,fog:false})
});
MAT.ray.onBeforeCompile=q=>{q.fragmentShader=q.fragmentShader.replace('#include <fog_fragment>','gl_FragColor.a*=smoothstep(5.,15.,1./gl_FragCoord.w);');};

/* ================= GEOMETRY BATCH: everything static in a level becomes a few meshes ================= */
/* smooth ball of triangles with shared corners */
function ico(d,f){const g=new THREE.IcosahedronGeometry(1,d),p=g.attributes.position,map={},P=[],I=[];for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v*4096)).join();if(map[k]===undefined){map[k]=P.length/3;const v=new THREE.Vector3().fromBufferAttribute(p,i).normalize();v.multiplyScalar(f(v.x,v.y,v.z));P.push(v.x,v.y,v.z);}I.push(map[k]);}
 const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(P,3));const U=[];for(let i=0;i<P.length;i+=3)U.push(Math.atan2(P[i],P[i+2])/TAU+.5,P[i+1]*.5+.5);o.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));o.setIndex(I);o.computeVertexNormals();return o;}
const bump=(x,y,z,f)=>Math.sin(x*f+y*f*.7+1.3)*Math.cos(z*f*.9-y*f*.4)+.5*Math.sin(y*f*1.9+z*f*1.3)*Math.cos(x*f*2.1+.7);
const fClump=(x,y,z)=>{let m=0;for(const[a,b,c]of LOBES){const d=x*a+y*b+z*c;if(d>m)m=d;}return .86+.24*m**7+.025*bump(x,y,z,6);},LOBES=Array.from({length:15},(_,i)=>{const y=1-(i+.5)/15*2,a=i*2.39996,q=Math.sqrt(1-y*y);return[Math.cos(a)*q,y,Math.sin(a)*q];});
const fRock=(x,y,z)=>{let m=1.02;for(let i=0;i<13;i++){const v=1-(i+.5)/13*2,a=i*2.39996+.5,q=Math.sqrt(1-v*v),d=x*Math.cos(a)*q+y*v+z*Math.sin(a)*q;if(d>.55)m=Math.min(m,(.84+.1*Math.sin(i*5.1))/d);}return m+.03*bump(x,y,z,5)+.012*bump(z,x,y,13);};
function trunkGeo(n,k,wav){const g=new THREE.CylinderGeometry(.62,1,1,n,k,true),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(z,x),t=.5-y,e=Math.max(0,t-.86)/.14,q=1+wav*(Math.sin(a*5+y*3)*.05+Math.sin(a*11+y*7)*.025+e*e*(.22+.2*Math.sin(a*5)));p.setX(i,x*q);p.setZ(i,z*q);}g.computeVertexNormals();return g;}
const cy=(n,k=1)=>new THREE.CylinderGeometry(1,1,1,n,k),cn=(n,k=1)=>new THREE.ConeGeometry(1,1,n,k),sp=(a,b)=>new THREE.SphereGeometry(1,a,b);
const G={lo:sp(8,6),half:new THREE.CylinderGeometry(1,1,1,28,1,true,-Math.PI/2,Math.PI),cap2:new THREE.CircleGeometry(1,28,Math.PI,Math.PI),disc:new THREE.CircleGeometry(1,40),trunk:trunkGeo(14,2,0),dome:new THREE.SphereGeometry(1,32,14,0,TAU,0,Math.PI/2),clump:ico(4,fClump),box:new THREE.BoxGeometry(1,1,1),cyl:cy(16),cone:cn(18),cone4:new THREE.ConeGeometry(1,1,4),sph:sp(20,14),plane:new THREE.PlaneGeometry(1,1),torus:new THREE.TorusGeometry(.2,.062,8,20),rock:ico(7,fRock),
 roof:(()=>{const s=new THREE.Shape();s.moveTo(-.5,0);s.lineTo(.5,0);s.lineTo(0,1);const g=new THREE.ExtrudeGeometry(s,{depth:1,bevelEnabled:false});g.translate(0,0,-.5);return g;})()};
/* the same shape in other finenesses: [above this size, shape], largest first */
const hiQ=Q>2,LOD=new Map([[G.sph,[[2.2,sp(hiQ?44:30,hiQ?28:18)],[.5,sp(hiQ?28:20,hiQ?18:13)],[.16,sp(16,11)],[.05,sp(10,7)],[0,sp(6,5)]]],[G.lo,[[.7,sp(16,10)],[.1,G.lo],[0,sp(6,4)]]],[G.cyl,[[1,cy(40)],[.3,cy(26)],[.07,G.cyl],[0,cy(8)]]],[G.cone,[[1,cn(26)],[.2,cn(16)],[0,cn(8)]]],
 [G.clump,[[2,ico(hiQ?6:4,fClump)],[1,ico(hiQ?4:3,fClump)],[.5,ico(hiQ?3:2,fClump)],[0,ico(1,fClump)]]],[G.rock,[[1.4,ico(hiQ?9:6,fRock)],[.4,ico(5,fRock)],[0,ico(2,fRock)]]],[G.trunk,[[.7,trunkGeo(hiQ?28:20,8,1)],[.3,trunkGeo(16,3,.6)],[0,G.trunk]]],[G.disc,[[1.2,new THREE.CircleGeometry(1,72)],[.1,G.disc],[0,new THREE.CircleGeometry(1,12)]]]]);
/* a box whose edges catch the light: 24 corners pushed in by a real-size bevel */
const BV=(()=>{const V=[],T=[],id={};const fc=[[0,1],[0,-1],[1,1],[1,-1],[2,1],[2,-1]];for(const[a,s]of fc){const u=(a+1)%3,v=(a+2)%3,b=V.length;for(const[i,j]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const c=[0,0,0];c[a]=s;c[u]=i;c[v]=j;id[a+c.join()]=V.length;V.push({c,a,uv:a===1?[(c[0]+1)/2,(1-c[2])/2]:a===0?[(1-c[2]*s)/2,(c[1]+1)/2]:[(c[0]*s+1)/2,(c[1]+1)/2]});}
  s>0?T.push(b,b+1,b+2,b,b+2,b+3):T.push(b,b+2,b+1,b,b+3,b+2);}
 const tri=(a,b,c)=>{const n=V[a].c,p=q=>V[q].c.map((x,i)=>i===V[q].a?x:x*.8),A=p(a),B=p(b),C=p(c),u=B.map((x,i)=>x-A[i]),v=C.map((x,i)=>x-A[i]),k=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const m=A.map((x,i)=>x+B[i]+C[i]);k[0]*m[0]+k[1]*m[1]+k[2]*m[2]>0?T.push(a,b,c):T.push(a,c,b);};
 for(let e=0;e<3;e++){const u=(e+1)%3,v=(e+2)%3;for(const i of[-1,1])for(const j of[-1,1]){const p=[0,0,0],q=[0,0,0];p[u]=q[u]=i;p[v]=q[v]=j;p[e]=-1;q[e]=1;const a=id[u+p.join()],b=id[u+q.join()],c=id[v+p.join()],d=id[v+q.join()];tri(a,b,c);tri(b,d,c);}}
 for(const x of[-1,1])for(const y of[-1,1])for(const z of[-1,1]){const k=[x,y,z].join();tri(id['0'+k],id['1'+k],id['2'+k]);}return{V,T};})();
const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(0,0,0,'YXZ'),_p=new THREE.Vector3(),_s=new THREE.Vector3(),_n=new THREE.Matrix3(),_v=new THREE.Vector3(),_c=new THREE.Color();
const mtx=(x,y,z,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0)=>new THREE.Matrix4().compose(_p.set(x,y,z),_q.setFromEuler(_e.set(rx,ry,rz)),_s.set(sx,sy,sz));
const CELL=34,axis=(m,i)=>Math.hypot(m.elements[i*4],m.elements[i*4+1],m.elements[i*4+2]);
class Buf{constructor(T,n){this.T=T;this.a=new T(n);this.n=0;}need(k){if(this.n+k>this.a.length){const b=new this.T(Math.max(this.a.length*2,this.n+k));b.set(this.a.subarray(0,this.n));this.a=b;}}out(){return this.a.slice(0,this.n);}}
class Batch{constructor(tiled){this.tiled=tiled;this.d={};this.base=new THREE.Matrix4();}
 at(m){this.base.copy(m);return this;}
 slot(key){if(this.tiled)key+='|'+Math.round(_m.elements[12]/CELL)+'|'+Math.round(_m.elements[14]/CELL);return this.d[key]||(this.d[key]={p:new Buf(Float32Array,1536),n:new Buf(Float32Array,1536),u:new Buf(Float32Array,1024),c:new Buf(Float32Array,1536),i:new Buf(Uint32Array,2048)});}
 add(key,geo,m,col=0xffffff,us=1,vs=1,uo=0,vo=0){_m.multiplyMatrices(this.base,m);const d=this.slot(key),E=_m.elements;_n.getNormalMatrix(_m);const K=_n.elements;_c.set(col);
  const lod=LOD.get(geo);if(lod){const r=Math.max(axis(m,0),axis(m,geo===G.cyl||geo===G.trunk||geo===G.cone?2:1),axis(m,2));for(const[t,g]of lod)if(r>=t){geo=g;break;}}
  const b0=d.p.n/3;
  if(geo===G.box){const L=[axis(m,0),axis(m,1),axis(m,2)],r=Math.min(.045,Math.min(...L)*.24),N=BV.V.length;d.p.need(N*3);d.n.need(N*3);d.u.need(N*2);d.c.need(N*3);d.i.need(BV.T.length);
   for(const q of BV.V){const x=q.c.map((s,i)=>s*(.5-(i===q.a?0:r/L[i]))),k=q.a*3,s=q.c[q.a];d.p.a.set([E[0]*x[0]+E[4]*x[1]+E[8]*x[2]+E[12],E[1]*x[0]+E[5]*x[1]+E[9]*x[2]+E[13],E[2]*x[0]+E[6]*x[1]+E[10]*x[2]+E[14]],d.p.n);d.p.n+=3;const l=s/Math.hypot(K[k],K[k+1],K[k+2]);d.n.a.set([K[k]*l,K[k+1]*l,K[k+2]*l],d.n.n);d.n.n+=3;d.u.a[d.u.n++]=q.uv[0]*us+uo;d.u.a[d.u.n++]=q.uv[1]*vs+vo;d.c.a.set([_c.r,_c.g,_c.b],d.c.n);d.c.n+=3;}
   for(const t of BV.T)d.i.a[d.i.n++]=t+b0;return this;}
  const a=geo.attributes,P=a.position.array,N=a.normal.array,U=a.uv&&a.uv.array,C=a.color&&a.color.array,n=a.position.count,ix=geo.index,M=ix?ix.count:n,flip=_m.determinant()<0;
  d.p.need(n*3);d.n.need(n*3);d.u.need(n*2);d.c.need(n*3);d.i.need(M);const dp=d.p.a,dn=d.n.a,du=d.u.a,dc=d.c.a;let p=d.p.n,q=d.n.n,u=d.u.n,c=d.c.n;
  for(let i=0;i<n;i++){const j=i*3,x=P[j],y=P[j+1],z=P[j+2],e=N[j],f=N[j+1],g=N[j+2];dp[p++]=E[0]*x+E[4]*y+E[8]*z+E[12];dp[p++]=E[1]*x+E[5]*y+E[9]*z+E[13];dp[p++]=E[2]*x+E[6]*y+E[10]*z+E[14];
   const nx=K[0]*e+K[3]*f+K[6]*g,ny=K[1]*e+K[4]*f+K[7]*g,nz=K[2]*e+K[5]*f+K[8]*g,l=1/(Math.hypot(nx,ny,nz)||1);dn[q++]=nx*l;dn[q++]=ny*l;dn[q++]=nz*l;du[u++]=U?U[i*2]*us+uo:0;du[u++]=U?U[i*2+1]*vs+vo:0;dc[c++]=C?_c.r*C[j]:_c.r;dc[c++]=C?_c.g*C[j+1]:_c.g;dc[c++]=C?_c.b*C[j+2]:_c.b;}
  d.p.n=p;d.n.n=q;d.u.n=u;d.c.n=c;const I=d.i.a;let w=d.i.n;for(let i=0;i<M;i+=3)for(const o of flip?[0,2,1]:[0,1,2])I[w++]=(ix?ix.array[i+o]:i+o)+b0;d.i.n=w;return this;}
 box(x,y,z,w,h,d,col,ry=0,key='paint'){return this.add(key,G.box,mtx(x,y,z,w,h,d,0,ry),col);}
 cyl(x,y,z,r,h,col,key='paint'){return this.add(key,G.cyl,mtx(x,y,z,r,h,r),col);}
 ball(x,y,z,r,col,key='paint',sy=1){return this.add(key,G.sph,mtx(x,y,z,r,r*sy,r),col);}
 build(shadow=true){const g=new THREE.Group();for(const id in this.d){const k=id.split('|')[0],d=this.d[id],b=new THREE.BufferGeometry();const f=(n,a,s)=>b.setAttribute(n,new THREE.BufferAttribute(a.out(),s));f('position',d.p,3);f('normal',d.n,3);f('uv',d.u,2);if(MAT[k].vertexColors)f('color',d.c,3);const I=d.i.out();b.setIndex(new THREE.BufferAttribute(d.p.n/3<65536?Uint16Array.from(I):I,1));
   const m=new THREE.Mesh(b,MAT[k]);m.castShadow=shadow&&!['glow','arrow','ray','wing'].includes(k);m.receiveShadow=true;if(this.tiled){b.computeBoundingSphere();tiles.push({m,c:b.boundingSphere.center,r:b.boundingSphere.radius});m.matrixAutoUpdate=false;}this.d[id]=null;g.add(m);}return g;}}
let tiles=[];
const POST=0x7c4c2a,DARK=0x5b371d,BRASS=0xe0a93a,IRON=0x31414f;
/* real planks: every board is its own piece with its own height, tone and grain */
function planks(b,w,len,tone=1){const n=Math.max(2,Math.round(w/.54)),pw=w/n;for(let i=0;i<n;i++){let z=-len/2,k=0;const x=-w/2+(i+.5)*pw;while(z<len/2-.01){let L=k++?rnd(2.4,4.4):rnd(1,4);if(len/2-z-L<1)L=len/2-z;const t=rnd(.8,1.1)*tone,h=rnd(-.014,.003),c=_c.setRGB(t*rnd(.97,1.03),t,t*rnd(.9,1.02)).getHex();
  b.add('plank',G.box,mtx(x,h-.05,z+L/2,pw-.018,.1,L-.02,rnd(-.0012,.0012)),c,.21,L/4.4,Math.floor(rnd(0,4))*.25+.02,Math.random());
  if(hiQ&&w>2)for(const e of[z+.13,z+L-.13])for(const s of[-1,1])b.add('shiny',nailG,mtx(x+s*pw*.27,h+.002,e,.017,.017,1,-Math.PI/2),0x4a4038);z+=L;}}}
const nailG=new THREE.CircleGeometry(1,5);
/* a dock with its deck top at y=0, w wide (local x), len long (local z) */
function deck(b,w,len,o={}){if(land)return(land==='forest'?earth:slab)(b,w,len,o);
 if(o.crack){const n=Math.max(2,Math.round(len/.5)),d=len/n;for(let i=0;i<n;i++)b.add('crack',G.box,mtx(rnd(-.06,.06),rnd(-.075,-.055),-len/2+(i+.5)*d,w-rnd(0,.22),.12,d-.05,0,rnd(-.012,.012),rnd(-.012,.012)),0xffffff,w/2,.12,Math.random(),Math.random());return b;}
 planks(b,w,len);const h=o.thin||.74;b.box(0,-.17,0,w,.1,len,0x4d2f1a);
 for(const s of[-1,1]){b.box(s*(w/2+.035),-.062,0,.1,.16,len+.17,0xb67a48);b.box(0,-.072,s*(len/2+.035),w,.15,.1,0xb67a48);}
 {const t=(x,z,ry,l)=>b.add('fascia',G.plane,mtx(x,-.13-h/2,z,l,h,1,0,ry),0,Math.max(1,Math.round(l/2.4)),1);
  t(w/2+.02,0,Math.PI/2,len);t(-w/2-.02,0,-Math.PI/2,len);t(0,len/2+.02,0,w);t(0,-len/2-.02,Math.PI,w);b.box(0,-.13-h,0,w+.1,.1,len+.1,DARK);}
 if(o.depth){const L=o.depth,ny=Math.max(2,Math.round(len/4.5)+1);
  for(let i=0;i<ny;i++){const z=-len/2+.35+(len-.7)*i/(ny-1);if(w<3)b.cyl(0,-.8-L/2,z,.2,L,POST);else{for(const s of[-1,1]){b.cyl(s*(w/2-.35),-.8-L/2,z,.19,L,POST);for(const y of[-1.6,-1.78,-4.4])b.cyl(s*(w/2-.35),y,z,.225,.09,y>-1.7?IRON:0xcdb98e,y>-1.7?'shiny':'paint');}b.box(0,-2.1,z,w-.7,.16,.12,DARK);
   if(i<ny-1){const D=(len-.7)/(ny-1);for(const s of[-1,1])b.add("paint",G.box,mtx(s*(w/2-.35),-3.3,z+D/2,.09,Math.hypot(2.2,D),.12,Math.atan2(D,2.2)*(i&1?1:-1)),DARK);}}}
  if(w>=3)for(let z=-len/2+1.3;z<len/2-.7;z+=2.6)for(const s of[-1,1])b.add('ring',G.torus,mtx(s*(w/2+.08),-.55,z,1.15,1.15,1,0,Math.PI/2));}
 return b;}
let emit=[];function emitAt(b,x,y,z,c,k){_v.set(x,y,z).applyMatrix4(b.base);emit.push({x:_v.x,y:_v.y,z:_v.z,c:new THREE.Color(c),k});}
function lamp(b,x,y,z){emitAt(b,x,y+(land==='forest'?1.5:2.7),z,0xffb765,1.25);if(land==='cloud'){b.add('puff',G.clump,mtx(x,y+.05,z,.4,.28,.4),0xffffff);b.cyl(x,y+1,z,.05,2,0xfff4ff);b.add('glow',starG,mtx(x,y+2.3,z,.4,.4,.45));return;}if(land==='forest'){b.cyl(x,y+.55,z,.13,1.1,0xfff0d8).ball(x,y+1.1,z,.2,0xfff0d8);b.add('glow',G.dome,mtx(x,y+1.05,z,.52,.42,.52));for(const[a,q]of[[.4,.3],[2.3,.34],[4.2,.28]])b.ball(x+Math.cos(a)*q,y+1.33,z+Math.sin(a)*q,.07,0xffffff);b.cyl(x+.3,y+.2,z+.15,.06,.4,0xfff0d8);b.add('glow',G.dome,mtx(x+.3,y+.38,z+.15,.22,.18,.22));return;}b.cyl(x,y+1.3,z,.075,2.6,IRON).cyl(x,y+.1,z,.16,.2,BRASS,'shiny').box(x,y+2.8,z,.24,.34,.24,0,0,'glow');b.add('paint',G.cone4,mtx(x,y+3.08,z,.27,.24,.27,0,Math.PI/4),IRON);b.ball(x,y+3.22,z,.05,BRASS,'shiny');}
function house(b,x,y,z,ry,w,h,d,wall,roof,sign){const o=b.base.clone();b.at(o.clone().multiply(mtx(x,y,z,1,1,1,0,ry)));
 b.box(0,h/2,0,w,h,d,wall).box(0,.12,0,w+.12,.24,d+.12,0x8a8f98);b.add('paint',G.roof,mtx(0,h,0,w+.6,h*.55,d+.6),roof);b.box(w*.28,h*1.25,-d*.2,.3,h*.5,.3,0xa04a35);
 b.box(0,h*.27,d/2,w*.24,h*.54,.08,0x6d3f22).box(0,h*.27,d/2+.05,w*.18,h*.46,.04,0x99602f);
 for(const s of[-1,1]){b.box(s*w*.31,h*.5,d/2+.02,w*.2,h*.3,.08,0xffffff);b.box(s*w*.31,h*.5,d/2+.05,w*.15,h*.24,.06,0,0,'glow');b.box(s*w*.31,h*.3,d/2+.1,w*.22,.1,.2,roof);}
 if(sign)b.add('sign',G.plane,mtx(0,h*.86,d/2+.09,w*.8,w*.2,1));b.at(o);}

/* ================= FOREST PIECES ================= */
let land=null,tufts=[],swarm=[];
/* ================= LEAVES AND GRASS: thousands of small cards, drawn in one go per map tile ================= */
let leafs=[];
const leafTex=(()=>{const S=256,[c,g]=canvas(S,S),[m,h]=canvas(S,S);g.fillStyle='#8fae6c';g.fillRect(0,0,S,S);h.fillStyle='#000';h.fillRect(0,0,S,S);
 const leaf=(x,y,a,l,w,t)=>{for(const[q,k]of[[g,0],[h,1]]){q.save();q.translate(x,y);q.rotate(a);q.beginPath();q.moveTo(0,0);q.bezierCurveTo(w,-l*.25,w*.85,-l*.75,0,-l);q.bezierCurveTo(-w*.85,-l*.75,-w,-l*.25,0,0);if(k)q.fillStyle='#fff';else{const r=q.createLinearGradient(-w,0,w,0);r.addColorStop(0,`rgb(${t*.72|0},${t*.8|0},${t*.62|0})`);r.addColorStop(.48,`rgb(${t*.95|0},${t|0},${t*.8|0})`);r.addColorStop(.52,`rgb(${t*.8|0},${t*.88|0},${t*.66|0})`);r.addColorStop(1,`rgb(${t|0},${t|0},${t*.86|0})`);q.fillStyle=r;}q.fill();if(!k){q.strokeStyle='rgba(255,255,220,.5)';q.lineWidth=1.6;q.beginPath();q.moveTo(0,0);q.lineTo(0,-l*.92);q.stroke();}q.restore();}};
 for(let r=0;r<5;r++)for(let i=0,n=[24,21,16,11,6][r];i<n;i++){const a=i/n*TAU+r*.7+rnd(-.2,.2),q=[82,66,46,26,7][r]+rnd(-7,7);leaf(128+Math.sin(a)*q,128-Math.cos(a)*q,a+rnd(-.8,.8),rnd(28,41),rnd(9,13),[140,166,194,224,250][r]*rnd(.92,1.02));}
 const A=g.getImageData(0,0,S,S).data,B=h.getImageData(0,0,S,S).data,o=new Uint8Array(S*S*4);for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=(y*S+x)*4,j=((S-1-y)*S+x)*4;o[j]=A[i];o[j+1]=A[i+1];o[j+2]=A[i+2];o[j+3]=B[i];}
 const t=new THREE.DataTexture(o,S,S,THREE.RGBAFormat);t.encoding=THREE.sRGBEncoding;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=ANI;t.needsUpdate=true;return t;})();
const swayT={value:0},cardG=(()=>{const g=new THREE.PlaneGeometry(1,1,2,2),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,-.55*(p.getX(i)**2+p.getY(i)**2));g.computeVertexNormals();return g;})();
const leafM=std({map:leafTex,alphaTest:.42,side:THREE.DoubleSide,roughness:.62,g:[.5,0,.2,.35],s:[0,.95,.35,0]});leafM.alphaToCoverage=true;
leafM.userData.moreKey='leaf';leafM.userData.more=q=>{q.uniforms.sw=swayT;q.vertexShader='attribute vec3 dir;uniform float sw;\n'+q.vertexShader.replace('#include <defaultnormal_vertex>','#include <defaultnormal_vertex>\n transformedNormal=normalMatrix*dir;').replace('vLn=objectNormal;','vLn=dir;').replace('vLn=mat3(instanceMatrix)*vLn;','')
  .replace('#include <begin_vertex>','#include <begin_vertex>\n {vec3 ip=instanceMatrix[3].xyz;transformed.x+=sin(sw*1.5+ip.x*.6+ip.y)*.05;transformed.y+=cos(sw*1.9+ip.z*.7)*.05;}');
 q.fragmentShader=q.fragmentShader.replace('#include <alphatest_fragment>','float la=clamp((diffuseColor.a-.42)/max(fwidth(diffuseColor.a),.02)+.5,0.,1.);if(la<.05)discard;').replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n normal=normalize(vNormal);geometryNormal=normal;').replace('#include <fog_fragment>','#include <fog_fragment>\n gl_FragColor.a=la;');};
const leafD=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:leafTex,alphaTest:.42,side:THREE.DoubleSide});
/* a crown: dark core inside, leaf cards outside. Everything in the batch's own space */
const coreG=ico(1,fClump);
function crown(b,x,y,z,rx,ry,rz,col,n,s,core=.8){b.add('leaf',coreG,mtx(x,y,z,rx*core,ry*core,rz*core,0,n),_c.set(col).multiplyScalar(.3).getHex());if(Q<2){b.add('leaf',G.clump,mtx(x,y,z,rx,ry,rz,0,n),col);return;}
 if(Q<3){n=Math.ceil(n*.55);s*=1.28;}const base=b.base;_c.set(col);const C=[_c.r,_c.g,_c.b];for(let i=0;i<n;i++){const v=1-(i+.5)/n*1.85,a=i*2.39996+x,q=Math.sqrt(Math.max(0,1-v*v)),k=rnd(.8,1.05),d=[Math.cos(a)*q,v,Math.sin(a)*q],p=new THREE.Vector3(x+d[0]*rx*k,y+d[1]*ry*k,z+d[2]*rz*k).applyMatrix4(base),m=new THREE.Vector3(d[0]/rx,d[1]/ry+.18/ry,d[2]/rz).transformDirection(base),l=rnd(.78,1.16)*(.8+.28*(v*.5+.5));leafs.push([p,m,s*rnd(.75,1.25),C.map((c,j)=>c*l*(j===0?rnd(.88,1.15):1))]);}}
const Z1=new THREE.Vector3(0,0,1);
function byTile(list,f){const by={};for(const t of list){const[x,z]=f(t);(by[Math.round(x/CELL)+'|'+Math.round(z/CELL)]||=[]).push(t);}return by;}
function sphereOf(g,pts,pad){const c=new THREE.Vector3(),b=new THREE.Box3().setFromPoints(pts);b.getCenter(c);g.boundingSphere=new THREE.Sphere(c,b.getSize(_s).length()/2+pad);}
function plantLeaves(group){const by=byTile(leafs,t=>[t[0].x,t[0].z]);for(const k in by){const L=by[k],g=cardG.clone(),D=new Float32Array(L.length*3),m=new THREE.InstancedMesh(g,leafM,L.length);
  L.forEach(([p,d,s,c],i)=>{D.set([d.x,d.y,d.z],i*3);_v.copy(d).add(_p.set(rnd(-.7,.7),rnd(-.5,.5),rnd(-.7,.7))).normalize();_q.setFromUnitVectors(Z1,_v);const r=new THREE.Quaternion().setFromAxisAngle(Z1,rnd(0,TAU));m.setMatrixAt(i,new THREE.Matrix4().compose(p,_q.clone().multiply(r),_s.set(s,s,s)));m.setColorAt(i,_c.setRGB(...c));});
  g.setAttribute('dir',new THREE.InstancedBufferAttribute(D,3));sphereOf(g,L.map(t=>t[0]),2);m.customDepthMaterial=leafD;m.castShadow=m.receiveShadow=true;m.matrixAutoUpdate=false;tiles.push({m,c:g.boundingSphere.center,r:g.boundingSphere.radius});group.add(m);}leafs=[];}
/* a tuft of bent blades: dark at the root, light at the tip */
const tuftGeo=(()=>{const P=[],N=[],C=[],I=[],n=hiQ?7:5;for(let i=0;i<n;i++){const a=i/n*TAU+.3,q=.03+(i%3)*.03,h=.2+(i*7%4)*.045,x=Math.cos(a),z=Math.sin(a),w=.021,b=P.length/3;
  for(const[t,o,k]of[[0,0,1],[.55,.05,.8]])for(const s of[-1,1]){P.push(x*(q+o)-z*w*k*s,h*t,z*(q+o)+x*w*k*s);N.push(x*.35,1,z*.35);const c=.42+t*.55;C.push(c,c,c*.9);}P.push(x*(q+.15),h*.97,z*(q+.15));N.push(x*.35,1,z*.35);C.push(1.22,1.2,1);I.push(b,b+1,b+2,b+1,b+3,b+2,b+2,b+3,b+4);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);return g;})();
const tuftM=std({vertexColors:true,side:THREE.DoubleSide,roughness:.78,g:[.5,0,0,.5],s:[0,.8,.1,0]}),wheelU={value:new THREE.Vector3()};
tuftM.userData.moreKey='tuft';tuftM.userData.more=s=>{s.uniforms.sw=swayT;s.uniforms.wp=wheelU;s.vertexShader='uniform float sw;uniform vec3 wp;\n'+s.vertexShader.replace('#include <defaultnormal_vertex>','#include <defaultnormal_vertex>\n transformedNormal=normalMatrix*normalize(vec3(normal.x*.6,1.,normal.z*.6));')
 .replace(/#include <project_vertex>[\s\S]*?vWp=\(modelMatrix\*wp_\)\.xyz;/,`vec4 g_=instanceMatrix*vec4(transformed,1.);{float k=position.y*position.y*3.;g_.x+=sin(sw*1.8+instanceMatrix[3].x*.7+instanceMatrix[3].z*.4)*k*.35;g_.z+=cos(sw*1.4+instanceMatrix[3].z*.8)*k*.25;
  vec2 dw=g_.xz-wp.xz;float dl=length(dw),pw=smoothstep(.62,.12,dl)*step(abs(instanceMatrix[3].y-wp.y),.8)*step(.02,position.y);g_.xz+=dw/max(dl,.05)*pw*.3;g_.y-=pw*position.y*.9;}
  vec4 wp_=g_;vLn=vec3(0.,1.,0.);vLp=vWp=wp_.xyz;vec4 mvPosition=viewMatrix*g_;gl_Position=projectionMatrix*mvPosition;`);
 s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n normal=normalize(vNormal);geometryNormal=normal;');};
function plantTufts(group){const by=byTile(tufts,t=>[t[0],t[2]]);for(const k in by){const L=by[k],g=tuftGeo.clone(),m=new THREE.InstancedMesh(g,tuftM,L.length);L.forEach(([x,y,z,s,h],i)=>{m.setMatrixAt(i,mtx(x,y,z,s*1.5,s*1.35*(h||1),s*1.5,0,rnd(0,TAU)));m.setColorAt(i,_c.set(GR[i%4]).multiplyScalar(rnd(.8,1.15)));});sphereOf(g,L.map(t=>new THREE.Vector3(t[0],t[1],t[2])),1);m.receiveShadow=true;m.matrixAutoUpdate=false;tiles.push({m,c:g.boundingSphere.center,r:g.boundingSphere.radius});group.add(m);}tufts=[];}
/* short grass over a whole lawn, leaving the path free */
function lawn(b,w,len,free,yOf){if(Q<2)return;const n=Math.round(w*len*(hiQ?12:6));for(let i=0;i<n;i++){const x=rnd(-w/2,w/2),z=rnd(-len/2,len/2);if(free(x,z)>Math.random()*.9+.1)continue;tuft(b,x,(yOf?yOf(z):0)-.02,z,rnd(.42,.72),rnd(.5,.85));}}
const skirtG=(()=>{const n=hiQ?26:18,P=[0,.5,0],I=[],U=[0,1];const R=[[.42,.12],[.78,-.24],[1,-.5]];R.forEach(([r,y],l)=>{for(let i=0;i<n;i++){const a=i/n*TAU,o=i&1,k=l===2?(o?.74:1):l===1?(o?.93:1):1;P.push(Math.cos(a)*r*k,y+(l===2?(o?.09:-.03):0),Math.sin(a)*r*k);U.push(i/n*4,y+.5);}});
 for(let i=0;i<n;i++){const j=(i+1)%n;I.push(0,1+j,1+i);for(let l=0;l<2;l++){const a=1+l*n+i,b=1+l*n+j,c=a+n,d=b+n;I.push(a,b,c,b,d,c);}}const b=P.length/3;P.push(0,-.3,0);U.push(0,0);for(let i=0;i<n;i++)I.push(b,1+2*n+i,1+2*n+(i+1)%n);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g;})();
/* floating islands: a grassy top hanging over layered rock */
const isles=[0,1,2].map(s=>{const n=hiQ?56:34,mk=(rings,f,col)=>{const P=[],U=[],C=[],I=[],m=rings.length;for(let l=0;l<m;l++)for(let i=0;i<=n;i++){const a=i/n*TAU,[r,y,c]=f(rings[l],a,l);P.push(Math.cos(a)*r,y,Math.sin(a)*r);U.push(Math.cos(a)*r*1.6,col?y*1.4+a:Math.sin(a)*r*1.6);C.push(c,c*.97,c*.92);}for(let l=0;l<m-1;l++)for(let i=0;i<n;i++){const a=l*(n+1)+i,b=a+n+1;I.push(a,a+1,b,a+1,b+1,b);}const g=new THREE.BufferGeometry();for(const[k,v,z]of[['position',P,3],['uv',U,2],['color',C,3]])g.setAttribute(k,new THREE.Float32BufferAttribute(v,z));g.setIndex(I);g.computeVertexNormals();
  const N=g.attributes.normal;for(let l=0;l<m;l++){const a=l*(n+1),b=a+n,x=N.getX(a)+N.getX(b),y=N.getY(a)+N.getY(b),z=N.getZ(a)+N.getZ(b),q=Math.hypot(x,y,z)||1;for(const i of[a,b])N.setXYZ(i,x/q,y/q,z/q);}return g;};
 const W=(a,k)=>1+.09*Math.sin(a*3+s*2)+.05*Math.sin(a*5+s*4+k)+.03*Math.sin(a*9+k*2);
 return{top:mk([.001,.2,.42,.62,.8,.93,1.02,1.05,1],(r,a,l)=>[r*W(a,0),l<7?.62*(1-r*r)+.05*Math.sin(a*4+r*6+s)*r:l===7?-.09+.04*Math.sin(a*13):-.17+.05*Math.sin(a*13),1]),
  side:mk([[.99,-.02],[.97,-.16],[.9,-.3],[.93,-.42],[.8,-.6],[.82,-.72],[.64,-.95],[.6,-1.12],[.42,-1.36],[.34,-1.52],[.14,-1.8],[.001,-2]],([r,y],a,l)=>[r*W(a,l*.5)*(1+.07*Math.sin(a*7+l*1.7+s)),y+.05*Math.sin(a*6+l),.78+.3*(l&1)+.1*Math.sin(a*5+l*2)],1)};});

const GR=[0x7cba42,0x93cc55,0x68a53a,0xa7d766];
function flower(b,x,y,z,s=1){const c=[0xffffff,0xffd9ec,0xffe36e,0xc9b6ff,0xff9fb5][Math.floor(rnd(0,5))];b.cyl(x,y+.13*s,z,.016*s,.26*s,0x5c9a38);for(let i=0;i<5;i++){const a=i/5*TAU;b.add('paint',G.lo,mtx(x+Math.cos(a)*.055*s,y+.28*s,z+Math.sin(a)*.055*s,.042*s,.025*s,.042*s),c);}b.ball(x,y+.29*s,z,.036*s,0xffb52e);}
function shroom(b,x,y,z,s,col=0xe8483a){b.cyl(x,y+.16*s,z,.09*s,.34*s,0xfff3df);b.add('cap',G.dome,mtx(x,y+.27*s,z,.28*s,.24*s,.28*s),col);b.add('cap',G.disc,mtx(x,y+.272*s,z,.28*s,.28*s,1,Math.PI/2),0xffe9cf);for(const[a,q,h]of[[.3,.13,.47],[2.2,.17,.44],[4.1,.15,.46],[5.4,.22,.39]])b.ball(x+Math.cos(a)*q*s,y+h*s,z+Math.sin(a)*q*s,.045*s,0xffffff,'paint',.7);}
function tuft(b,x,y,z,s,h){if(Q<2&&Math.random()<.4)return;_v.set(x,y,z).applyMatrix4(b.base);tufts.push([_v.x,_v.y,_v.z,s,h]);}
/* earth cliff under a w by len lawn: ledges, bulges and rounded corners on the way down */
function cliff(b,w,len,depth,key='soil'){const pts=[],st=hiQ?.62:1,nx=Math.max(3,Math.round(w/st)),nz=Math.max(3,Math.round(len/st));
 for(let i=0;i<nx;i++)pts.push([-w/2+w*i/nx,-len/2,0,-1]);for(let i=0;i<nz;i++)pts.push([w/2,-len/2+len*i/nz,1,0]);for(let i=0;i<nx;i++)pts.push([w/2-w*i/nx,len/2,0,1]);for(let i=0;i<nz;i++)pts.push([-w/2,len/2-len*i/nz,-1,0]);
 const n=pts.length,ys=[-.08,-.3,-.62,-1.05,-1.6,-2.3,-3.1,-4.1,-5.4,-7,-9.5,-depth-.5].filter((y,i,a)=>i===a.length-1||y>-depth),P=[],U=[],I=[],sd=rnd(0,50);
 ys.forEach((y,l)=>{const d=-y,base=d<2?-.18*d:d<5?-.36-.04*(d-2):-.48+.06*(d-5),am=Math.min(1,d*1.1);let first=null;for(let i=0;i<=n;i++){const q=pts[i%n];let v;if(i===n)v=first;else{const s=i*st+sd,cx=Math.min(1,Math.max(0,1-(w/2-Math.abs(q[0]))/1.1)),cz=Math.min(1,Math.max(0,1-(len/2-Math.abs(q[1]))/1.1)),cr=cx*cz,
   k=am*(.3*Math.sin(s*1.05+y*.7)+.17*Math.cos(s*2.3-y*1.5)+.1*Math.sin(s*4.1+y*3.1)+.26*(((y*.62+Math.sin(s*.6)*.35)%1+1)%1-.5))+base-cr*cr*am*.75,gx=q[2]||cx*Math.sign(q[0])*cr,gz=q[3]||cz*Math.sign(q[1])*cr;v=[q[0]+gx*k,y+am*.1*Math.sin(s*3.3+l),q[1]+gz*k];if(!first)first=v;}P.push(...v);U.push(i*st/4,y/4);}});
 for(let l=0;l<ys.length-1;l++)for(let i=0;i<n;i++){const a=l*(n+1)+i,c=a+n+1;I.push(a,a+1,c,a+1,c+1,c);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();
 {const N=g.attributes.normal;for(let l=0;l<ys.length;l++){const a=l*(n+1),c=a+n,x=N.getX(a)+N.getX(c),y=N.getY(a)+N.getY(c),z=N.getZ(a)+N.getZ(c),m=Math.hypot(x,y,z)||1;for(const i of[a,c])N.setXYZ(i,x/m,y/m,z/m);}}
 b.add(key,g,new THREE.Matrix4());g.dispose();}
function bee(b,x,y,z,bug){if(bug){b.ball(x,y,z,.25,0xe0362f,'shiny',.8).ball(x,y,z+.2,.15,0x241a1c);for(const[u,v]of[[.12,.05],[-.12,.05],[.1,-.13],[-.1,-.13]])b.ball(x+u,y+.16,z+v,.05,0x241a1c);for(const s of[-1,1]){b.ball(x+s*.07,y+.05,z+.32,.035,0xffffff);b.add('wing',G.disc,mtx(x+s*.24,y+.2,z-.05,.22,.13,1,-1.1,s*.5,s*.5));}return;}b.ball(x,y,z,.24,0xffc928,'paint',.88);b.add('paint',G.cyl,mtx(x,y,z-.02,.238,.08,.215,Math.PI/2),0x33261d);b.add('paint',G.cyl,mtx(x,y,z-.15,.19,.06,.17,Math.PI/2),0x33261d);b.ball(x,y+.02,z+.2,.15,0x4a382a);for(const s of[-1,1]){b.ball(x+s*.07,y+.05,z+.32,.035,0xffffff);b.add('wing',G.disc,mtx(x+s*.2,y+.26,z-.03,.2,.12,1,-1.1,s*.5,s*.5));}}
function log(b,w,len,depth){const r=w/2+.05,h=Math.max(.62,w*.42);b.add('moss',G.plane,mtx(0,0,0,w,len,1,-Math.PI/2),0,1,len/4);b.add('bark',G.half,mtx(0,-.01,0,r,len,h,Math.PI/2),0,2,len/4);for(const s of[-1,1])b.add('rings',G.cap2,mtx(0,-.01,s*len/2,r,h,1,0,s>0?0:Math.PI));
 for(const s of[-1,1]){const z=s*(len/2-1.4);b.add('bark',G.trunk,mtx(0,-h*.7-depth/2,z,.5,depth,.5),0,2,depth/4);}
 for(let i=0;i<len/3.4;i++){const z=-len/2+1.2+i*3.2,s=i&1?1:-1;b.add('bark',G.trunk,mtx(s*(r+.15),-.32,z,.13,.55,.13,0,0,-s*1.1),0,1,.5);b.add('leaf',G.clump,mtx(s*(r+.42),-.12,z,.3,.24,.3),GR[i%4]);}
 for(let i=0;i<len*1.2;i++)tuft(b,(i&1?1:-1)*(w/2-rnd(0,.08)),-.03,rnd(-len/2,len/2),rnd(.45,.8));}
function earth(b,w,len,o){
 if(o.crack){b.add('pad2',G.plane,mtx(0,0,0,w,len,1,-Math.PI/2));b.box(0,-.055,0,w+.04,.1,len,0xc25a20);return b;}
 if(o.thin===.45){b.add('pad',G.plane,mtx(0,0,0,w,len,1,-Math.PI/2));b.box(0,-.07,0,w+.1,.13,len+.1,0x4f9634);b.add('leaf',G.sph,mtx(0,-.36,0,w*.46,.3,len*.46),0x6bab3f);
  for(const s of[-1,1])for(const e of[-1,1]){bee(b,s*(w/2+.42),.5,e*(len/2-.45),o.bug);b.add('paint',G.cyl,mtx(s*(w/2+.2),.2,e*(len/2-.45),.018,.62,.018,0,0,-s*.75),0xfff3d6);}return b;}
 if(o.thin){b.add('turf',G.plane,mtx(0,0,0,w,len,1,-Math.PI/2),0,1,len/6);b.add('grass',G.box,mtx(0,-.105,0,w+.14,.2,len),0xffffff,len/5,.09);b.add('soil',G.box,mtx(0,-.75,0,w-.05,1.15,len),0,len/4,.4);for(let i=0;i<len*1.6;i++)tuft(b,(i&1?1:-1)*(w/2-rnd(0,.35)),-.02,rnd(-len/2,len/2),rnd(.6,1.1));return b;}
 if(w<3.2){log(b,w,len,o.depth);return b;}
 if(o.corner)b.add('turf2',G.plane,mtx(0,0,0,w,len,1,-Math.PI/2));else b.add('turf',G.plane,mtx(0,0,0,w,len,1,-Math.PI/2),0,1,len/6);
 lawn(b,w,len,o.corner?(x,z)=>1.3-Math.hypot(x,z)/w*2.6:x=>1.55-Math.abs(x)/w*4.4);b.add('grass',G.box,mtx(0,-.115,0,w+.14,.2,len+.02),0xffffff,(w+len)/7,.09);if(Q>1)for(let i=0;i<(w+len)*(hiQ?7:3);i++){const s=i&1?1:-1,e=i%4<2&&!0;tuft(b,e?s*(w/2+rnd(.0,.07)):rnd(-w/2,w/2),-.07,e?rnd(-len/2,len/2):s*(len/2+rnd(-.02,.03)),rnd(.5,.85),rnd(.6,1));}cliff(b,w,len,o.depth);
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
function tree(b,x,z,y0,h,r){const t=rnd(0,TAU),c=[0x8cc152,0x74ad42,0xa4cf55,0x5f9a3c][Math.floor(rnd(0,4))];b.add('bark',G.trunk,mtx(x,y0+h/2,z,r,h,r,0,t),0,3,h/5);
 const q=r*3.4+1.4;for(let i=0;i<7;i++){const a=t+i*2.4,k=i<5?q*.74:q*.2,x2=x+Math.cos(a)*k,y2=y0+h+(i<5?rnd(-.7,1.1):q*.62),z2=z+Math.sin(a)*k;crown(b,x2,y2,z2,q*rnd(.62,.8),q*rnd(.48,.6),q*rnd(.62,.8),c,46,1.75,.72);
  if(i<5&&i%2===0){const m=new THREE.Matrix4().compose(new THREE.Vector3((x+x2)/2,(y0+h*.74+y2)/2,(z+z2)/2),new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(x2-x,y2-y0-h*.74,z2-z).normalize()),new THREE.Vector3(r*.3,Math.hypot(k,y2-y0-h*.74),r*.3));b.add('bark',G.trunk,m,0,1,1.5);}}}
function pine(b,x,z,y0,h){b.add('bark',G.trunk,mtx(x,y0+h/2,z,.4,h,.4),0,2,h/5);for(let i=0;i<8;i++){const s=3.3-i*.38;b.add('leaf',skirtG,mtx(x,y0+h*.52+i*1.12,z,s,2.1,s,0,i*1.3),[0x4f8f45,0x5d9e4c][i&1],2,1);}}
