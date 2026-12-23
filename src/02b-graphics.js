
/* ================= PICTURE PIPELINE, part 2: from light values to the final frame =================
 scene (HDR, smoothed edges) > corner shading > wet reflections > far blur > glow > sun rays > film curve and colours */
const FX=(()=>{
 const gl=renderer.getContext(),ok=renderer.capabilities.isWebGL2&&(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'));
 const HF=THREE.HalfFloatType,fs=new THREE.Scene(),oc=new THREE.OrthographicCamera(-1,1,1,-1,0,1),tri=new THREE.BufferGeometry();
 tri.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));tri.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,2,0,0,2],2));const quad=new THREE.Mesh(tri);quad.frustumCulled=false;fs.add(quad);
 const V='varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}';
 const mk=(u,f)=>new THREE.ShaderMaterial({uniforms:u,vertexShader:V,fragmentShader:'varying vec2 vU;\n'+f,depthTest:false,depthWrite:false,toneMapped:false,blending:THREE.NoBlending});
 const cam={nf:{value:new THREE.Vector2(.1,900)},tn:{value:new THREE.Vector2()}},DEP=`uniform highp sampler2D tD;uniform vec2 nf,tn;
 float Z(vec2 u){float d=texture2D(tD,u).x;return nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}
 vec3 P(vec2 u,float z){return vec3((u*2.-1.)*tn*z,-z);}
 float IGN(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}`;
 const val=v=>({value:v}),v2=()=>val(new THREE.Vector2());
 const ao=mk({tD:val(null),...cam,px:v2(),n:val(10),fade:val(60)},DEP+`uniform vec2 px;uniform float n,fade;
 void main(){float z=Z(vU);if(z>fade){gl_FragColor=vec4(1.,z,0.,1.);return;}vec3 p=P(vU,z);
  vec2 a=vec2(px.x,0.),b=vec2(0.,px.y);float l=Z(vU-a),r=Z(vU+a),d=Z(vU-b),u=Z(vU+b);
  vec3 dx=abs(l-z)<abs(r-z)?p-P(vU-a,l):P(vU+a,r)-p,dy=abs(d-z)<abs(u-z)?p-P(vU-b,d):P(vU+b,u)-p;vec3 N=normalize(cross(dx,dy));
  float s=0.,ph=IGN(gl_FragCoord.xy)*6.2832,R=.95;
  for(int i=0;i<14;i++){if(float(i)>=n)break;float k=(float(i)+.5)/n,an=ph+k*6.2832*2.4,rr=R*k*k+.03;vec2 o=vec2(cos(an),sin(an))*rr/(tn*2.*z);o=clamp(o,-.22,.22);vec2 q=vU+o;float zz=Z(q);vec3 w=P(q,zz)-p;float dd=dot(w,w);s+=max(dot(w,N)-.012-.0012*z,0.)/(dd+.018)*smoothstep(R*R*1.7,R*R*.3,dd)*(.35+k);}
  float o=clamp(1.-s*.5/n*2.1,0.,1.);gl_FragColor=vec4(mix(o,1.,smoothstep(fade*.45,fade,z)),z,0.,1.);}`);
 const blur=mk({t:val(null),px:v2()},`uniform sampler2D t;uniform vec2 px;void main(){vec2 c=texture2D(t,vU).xy;float s=0.,w=0.;for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){vec2 q=texture2D(t,vU+vec2(x,y)*px).xy;float k=exp(-abs(q.y-c.y)*7./(.35+c.y*.06))*(1.-.12*float(x*x+y*y)*.5);k=max(k,.0001);s+=q.x*k;w+=k;}gl_FragColor=vec4(s/w,c.y,0.,1.);}`);
 const ssr=mk({tD:val(null),tC:val(null),...cam,pr:val(new THREE.Matrix4()),up:val(new THREE.Vector3()),sx:val(new THREE.Vector3()),iv:val(new THREE.Matrix4()),tN:val(NOISE),time:val(0),rain:val(0)},DEP+`uniform sampler2D tC,tN;uniform mat4 pr,iv;uniform vec3 up,sx;uniform float time,rain;
 void main(){vec4 c=texture2D(tC,vU);float m=clamp(1.-c.a,0.,1.);if(m<.04){gl_FragColor=vec4(0.);return;}float z=Z(vU);vec3 p=P(vU,z);vec3 w=(iv*vec4(p,1.)).xyz;vec2 rp=(texture2D(tN,w.xz*.7+time*.05).ba-.5)*(.02+.1*rain);vec3 fw=cross(sx,up);vec3 N=normalize(up+sx*rp.x+fw*rp.y),Vd=normalize(p),R=reflect(Vd,N);
  float F=.06+.94*pow(1.-max(dot(-Vd,N),0.),4.);float st=.12+z*.012,t=st*(.4+IGN(gl_FragCoord.xy));vec3 hit=vec3(0.);float a=0.;
  for(int i=0;i<26;i++){vec3 q=p+R*t;if(q.z>-.15)break;vec4 h=pr*vec4(q,1.);vec2 u=h.xy/h.w*.5+.5;if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)break;float zz=Z(u),df=-q.z-zz;if(df>0.&&df<st*2.6+.25){for(int j=0;j<4;j++){st*=.5;t+=df>0.?-st:st;q=p+R*t;h=pr*vec4(q,1.);u=h.xy/h.w*.5+.5;df=-q.z-Z(u);}vec2 e=smoothstep(vec2(0.),vec2(.1),u)*smoothstep(vec2(1.),vec2(.9),u);if(zz<300.){hit=min(texture2D(tC,u).rgb,vec3(9.));a=e.x*e.y;}break;}st*=1.13;t+=st;}
  gl_FragColor=vec4(hit,a*m*clamp(F*1.5+.12,0.,.85));}`);
 const dof=mk({tC:val(null),tD:val(null),...cam,px:v2(),foc:val(new THREE.Vector2(14,60))},DEP+`uniform sampler2D tC;uniform vec2 px,foc;float K(float z){return smoothstep(foc.x,foc.y,z);}
 void main(){float k=K(Z(vU));vec3 s=texture2D(tC,vU).rgb;s=min(s,vec3(12.));float w=1.,ph=IGN(gl_FragCoord.xy)*6.2832;for(int i=0;i<14;i++){float f=(float(i)+.5)/14.,a=ph+float(i)*2.39996;vec2 q=vU+vec2(cos(a),sin(a))*sqrt(f)*px*max(k,.25);float kk=K(Z(q));float ww=kk>=k-.12?1.:kk*.6;s+=min(texture2D(tC,q).rgb,vec3(12.))*ww;w+=ww;}gl_FragColor=vec4(s/w,k);}`);
 const down=mk({t:val(null),px:v2(),first:val(0),exp:val(1)},`uniform sampler2D t;uniform vec2 px;uniform float first,exp;vec3 S(vec2 o){vec3 c=min(texture2D(t,vU+o*px).rgb,vec3(60.));if(first>.5){c*=exp;float l=max(c.r,max(c.g,c.b));c*=smoothstep(3.2,9.,l)/(1.+l*.02);}return c;}
 void main(){vec3 a=S(vec2(-1.)),b=S(vec2(1.,-1.)),c=S(vec2(-1.,1.)),d=S(vec2(1.)),e=S(vec2(0.));gl_FragColor=vec4((a+b+c+d)*.2+e*.2,1.);}`);
 const upm=mk({t:val(null),b:val(null),px:v2(),k:val(1)},`uniform sampler2D t,b;uniform vec2 px;uniform float k;void main(){vec3 s=texture2D(t,vU).rgb*4.;for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,i==0||i==2?-1.:1.);s+=texture2D(t,vU+o*px).rgb+texture2D(t,vU+vec2(i<2?o.x*1.4:0.,i<2?0.:o.x*1.4)*vec2(i==0||i==2?1.:-1.)*px).rgb*2.;}gl_FragColor=vec4(texture2D(b,vU).rgb+s/16.*k,1.);}`);
 const rays=mk({tC:val(null),tD:val(null),...cam,sp:v2(),asp:val(1)},DEP+`uniform sampler2D tC;uniform vec2 sp;uniform float asp;void main(){vec2 d=(sp-vU)/22.*.9;vec2 u=vU+d*IGN(gl_FragCoord.xy);float s=0.,w=1.;for(int i=0;i<22;i++){float z=Z(u);vec2 e=(u-sp)*vec2(asp,1.);s+=(z>380.?1.:0.)*w*smoothstep(.55,.0,length(e));w*=.955;u+=d;}gl_FragColor=vec4(s/22.,0.,0.,1.);}`);
 const fin=mk({tC:val(null),tA:val(null),tB:val(null),tR:val(null),tF:val(null),tG:val(null),px:v2(),on:val(new THREE.Vector4()),uExp:HDRu,rayC:val(new THREE.Color()),aoC:val(new THREE.Color(.25,.2,.3)),vig:val(.2),sat:val(1.08),time:val(0),bk:val(.05),shp:val(.35)},`uniform sampler2D tC,tA,tB,tR,tF,tG;uniform vec2 px;uniform vec4 on;uniform float uExp,vig,sat,time,bk,shp;uniform vec3 rayC,aoC;
 vec3 ACES(vec3 c){c=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*c;c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.432951)+.238081);return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.);}
 void main(){vec3 c=texture2D(tC,vU).rgb;
  if(shp>0.){vec3 a=min(texture2D(tC,vU+vec2(px.x,0.)).rgb,8.)+min(texture2D(tC,vU-vec2(px.x,0.)).rgb,8.)+min(texture2D(tC,vU+vec2(0.,px.y)).rgb,8.)+min(texture2D(tC,vU-vec2(0.,px.y)).rgb,8.);vec3 m=min(c,8.);c+=clamp((m-a*.25)*shp,-.12*m,.12*m);}
  if(on.y>.5){vec4 f=texture2D(tF,vU);c=mix(c,f.rgb,smoothstep(.04,.45,f.a));}
  if(on.x>.5){float a=texture2D(tA,vU).x;c*=mix(aoC,vec3(1.),a)*mix(.82,1.,a);}
  if(on.z>.5){vec4 r=vec4(0.);for(int y=-1;y<=2;y++)for(int x=-1;x<=2;x++){vec4 q=texture2D(tR,vU+(vec2(x,y)-.5)*px*2.);r+=vec4(q.rgb*q.a,q.a);}if(r.a>.001)c=mix(c,r.rgb/r.a,r.a/16.);}
  c*=uExp;if(on.w>.5){c+=texture2D(tB,vU).rgb*bk;c+=rayC*texture2D(tG,vU).x;}
  c=ACES(c);float l=dot(c,vec3(.2126,.7152,.0722));c=max(mix(vec3(l),c,sat),0.);c=mix(c,c*c*(3.-2.*c),.16);
  vec2 q=vU-.5;c*=1.-vig*smoothstep(.12,.62,dot(q,q)*1.35);c=mix(c*12.92,1.055*pow(max(c,vec3(.0031308)),vec3(1./2.4))-.055,step(.0031308,c));
  c+=(fract(sin(dot(gl_FragCoord.xy+time,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;gl_FragColor=vec4(c,1.);}`);
 let seen=false,main=null,T_={},W=0,H=0,q0=0,dead=!ok;const black=new THREE.DataTexture(new Uint8Array(4),1,1);black.needsUpdate=true;
 const rt=(w,h,o={})=>new THREE.WebGLRenderTarget(Math.max(1,w|0),Math.max(1,h|0),{type:HF,depthBuffer:false,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,...o});
 function free(){if(main){main.depthTexture.dispose();main.dispose();main=null;}for(const k in T_)[].concat(T_[k]).forEach(t=>t.dispose());T_={};}
 function size(w,h){if(main&&w===W&&h===H&&q0===Q)return;free();W=w;H=h;q0=Q;main=rt(w,h,{depthBuffer:true,samples:Q>1||ratio<1.6?4:2});main.depthTexture=new THREE.DepthTexture(w,h,THREE.UnsignedIntType);main.depthTexture.minFilter=main.depthTexture.magFilter=THREE.NearestFilter;
  if(Q>1){T_.a=rt(w/2,h/2);T_.a2=rt(w/2,h/2);T_.b=[];let x=w,y=h;for(let i=0;i<(Q>2?6:5);i++){x/=2;y/=2;T_.b.push(rt(x,y));}T_.u=T_.b.slice(0,-1).map(t=>rt(t.width,t.height));}
  if(Q>2){T_.f=rt(w/2,h/2);T_.r=rt(w/2,h/2);T_.g=rt(w/4,h/4);}}
 const pass=(m,to)=>{quad.material=m;renderer.setRenderTarget(to);renderer.render(fs,oc);};
 const sv=new THREE.Vector3(),sv2=new THREE.Vector3();
 const api={get on(){return!dead;},W:{wet:0,ray:0,ao:1,foc:[16,75],aoC:null},
  /* plain drawing straight to the page, used for the shop pictures and on very old devices */
  direct(f){const t=renderer.toneMapping,e=HDRu.value;renderer.toneMapping=THREE.ACESFilmicToneMapping;HDRu.value=0;renderer.setRenderTarget(null);f();renderer.toneMapping=t;HDRu.value=e;},
  exposure(e){renderer.toneMappingExposure=e;HDRu.value=dead?0:e/.6;renderer.toneMapping=dead?THREE.ACESFilmicToneMapping:THREE.NoToneMapping;},
  render(sc,cm,time){if(dead){renderer.render(sc,cm);return;}const c=renderer.domElement;size(c.width,c.height);const w=api.W;
   renderer.setRenderTarget(main);if(!seen){seen=true;if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){renderer.setRenderTarget(null);dead=true;free();setWorld(lvW);renderer.render(sc,cm);return;}}renderer.render(sc,cm);
   cam.nf.value.set(cm.near,cm.far);const th=Math.tan(cm.fov*Math.PI/360);cam.tn.value.set(th*cm.aspect,th);const D=main.depthTexture,C=main.texture,U=fin.uniforms;U.tC.value=C;U.px.value.set(1/W,1/H);U.time.value=time%61;const on=U.on.value.set(0,0,0,0);
   for(const k of['tA','tB','tR','tF','tG'])U[k].value=black;
   if(Q>1){on.x=1;ao.uniforms.tD.value=D;ao.uniforms.px.value.set(2/W,2/H);ao.uniforms.n.value=Q>2?14:8;pass(ao,T_.a);blur.uniforms.t.value=T_.a.texture;blur.uniforms.px.value.set(2/W,2/H);pass(blur,T_.a2);U.tA.value=T_.a2.texture;
    on.w=1;const b=T_.b;for(let i=0;i<b.length;i++){const s=i?b[i-1]:null,u=down.uniforms;u.t.value=s?s.texture:C;u.first.value=i?0:1;u.exp.value=HDRu.value;u.px.value.set(s?1/s.width:1/W,s?1/s.height:1/H);pass(down,b[i]);}
    let up=b[b.length-1];for(let i=b.length-2;i>=0;i--){const u=upm.uniforms;u.t.value=up.texture;u.b.value=b[i].texture;u.px.value.set(1/up.width,1/up.height);pass(upm,T_.u[i]);up=T_.u[i];}U.tB.value=up.texture;}
   if(Q>2){if(w.foc){on.y=1;const u=dof.uniforms;u.tC.value=C;u.tD.value=D;u.px.value.set(.0042*H/W,.0042);u.foc.value.set(...w.foc);pass(dof,T_.f);U.tF.value=T_.f.texture;}
    if(w.wet){on.z=1;const u=ssr.uniforms;u.tC.value=C;u.tD.value=D;u.pr.value.copy(cm.projectionMatrix);u.up.value.set(0,1,0).transformDirection(cm.matrixWorldInverse);u.sx.value.set(1,0,0).transformDirection(cm.matrixWorldInverse);u.iv.value.copy(cm.matrixWorld);u.time.value=time;u.rain.value=w.rain?1:0;pass(ssr,T_.r);U.tR.value=T_.r.texture;}
    U.rayC.value.setRGB(0,0,0);if(w.ray){sv.copy(cm.position).addScaledVector(sunDir,300).project(cm);sv2.set(0,0,-1).transformDirection(cm.matrixWorld);const f=sv2.dot(sunDir);if(f>.2){rays.uniforms.tC.value=C;rays.uniforms.tD.value=D;rays.uniforms.sp.value.set(sv.x*.5+.5,sv.y*.5+.5);rays.uniforms.asp.value=W/H;pass(rays,T_.g);U.tG.value=T_.g.texture;const k=w.ray*THREE.MathUtils.smoothstep(f,.2,.6);U.rayC.value.copy(sun.color).multiplyScalar(k);}}}
   U.shp.value=Q>1?.3:0;if(w.aoC)U.aoC.value.set(w.aoC);U.bk.value=w.bloom||.05;pass(fin,null);},
  free,setDead(){dead=true;free();}};
 return api;})();

/* every surface is prepared behind the loading screen, a few at a time, also the ones that only show up later (scarf glider, shield, splashes) */
const warmed=new Set();let warmRT=null;
async function warm(a,b){if(!warmRT)warmRT=FX.on?new THREE.WebGLRenderTarget(8,8,{type:THREE.HalfFloatType}):new THREE.WebGLRenderTarget(8,8,{encoding:THREE.sRGBEncoding});glowLights(0);
 const n=glowL.filter(l=>l.visible).length,todo=[];scene.traverse(o=>{if(!o.material||!(o.isMesh||o.isPoints||o.isLine))return;let need=false;for(const m of[].concat(o.material)){const k=[m.uuid,n,o.isInstancedMesh?1:0,m.normalMap?1:0,m.map?1:0,FX.on?1:0].join();if(!warmed.has(k)){warmed.add(k);need=true;}}if(need)todo.push(o);});
 const cam=camera.clone();cam.layers.set(7);cam.updateMatrixWorld();const lights=[];scene.traverse(o=>{if(o.isLight)lights.push(o);});let t=performance.now();
 for(let i=0;i<todo.length;i++){const o=todo[i],up=[],fc=o.frustumCulled;for(let p=o;p;p=p.parent)if(!p.visible){up.push(p);p.visible=true;}o.frustumCulled=false;o.layers.enable(7);for(const l of lights)l.layers.enable(7);
  renderer.setRenderTarget(warmRT);try{renderer.render(scene,cam);}finally{renderer.setRenderTarget(null);o.layers.disable(7);for(const l of lights)l.layers.disable(7);o.frustumCulled=fc;for(const p of up)p.visible=false;}
  if(performance.now()-t>18){load(a+(b-a)*(i+1)/todo.length,.4);await nap();t=performance.now();}}}
let glowN=0;
function glowLights(dt){const on=WORLDS[lvW].night&&emit.length;glowL.forEach((l,i)=>{const v=!!on&&i<Q;if(l.visible!==v)l.visible=v;});if(!on)return;const n=Math.min(Q,3);
 if(glowN--<=0){glowN=6;const fx=Math.sin(camYaw)*2.5,fz=Math.cos(camYaw)*2.5,p=ball.p;for(const e of emit)e.d=(e.x-p.x-fx)**2+(e.y-p.y)**2+(e.z-p.z-fz)**2;const best=emit.filter(e=>e.d<190).sort((a,b)=>a.d-b.d),pick=[];for(const e of best){if(pick.length>=n)break;if(pick.every(q=>Math.hypot(q.x-e.x,q.z-e.z)>2.2))pick.push(e);}for(const l of glowL){const u=l.userData;if(u.want&&!pick.includes(u.want))u.want=null;}for(const e of pick)if(!glowL.some(l=>l.userData.want===e)){const l=glowL.slice(0,n).find(l=>!l.userData.want);if(l)l.userData.want=e;}}
 for(const l of glowL){const u=l.userData;if(u.e!==u.want){u.k-=dt*3.5;if(u.k<=0){u.k=0;u.e=u.want;if(u.e){l.position.set(u.e.x,u.e.y,u.e.z);l.color.copy(u.e.c);}}}else if(u.e)u.k=Math.min(1,u.k+dt*3.5);l.intensity=u.e?u.k*u.e.k*2.1:0;}}
function setQ(q){Q=q;EV.det.value=Q>1?1:0;seaU.steps.value=[0,3,7,14][Q];for(const m of trk?[trk.m]:[])m.visible=false;setWorld(lvW);FX.free();shadowSize(Q>2?2048:Q>1?1536:1024);resize();gfxUI();}
function shadowSize(n){if(sun.shadow.mapSize.x===n)return;sun.shadow.mapSize.set(n,n);sun.shadow.map?.dispose();sun.shadow.map=null;}
/* automatic mode: watch the real speed and step down until it runs smoothly */
let gT=0,gN=0,gSkip=1;
function gfxWatch(raw){if(raw>2.5)return;gT+=raw;gN++;if(gT<1.8||gN<6)return;const a=gT/gN;gT=gN=0;if(gSkip>0){gSkip--;return;}if(a<.0235)return;gSkip=1;
 const drop=f=>{ratio0=Math.max(.7,ratio*f);resize();},down=q=>{if(!save.gfx){save.gauto=q;save.gday=dayNum();persist();setQ(q);return true;}return false;};
 if(ratio>1.55)drop(.8);else if(a>.034&&Q>1&&down(Q-1));else if(ratio>1.05)drop(.82);else if(Q>1&&down(Q-1));else if(ratio>.75)drop(.85);}
function gfxUI(){for(const e of document.querySelectorAll('.gfx'))e.innerHTML=`<b>${T('gfx')}</b>`+['auto','low','mid','max'].map((k,i)=>`<button data-q="${i}" class="${save.gfx===i?'on':''}">${T(k)}</button>`).join('');}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.gfx [data-q]');if(!b)return;save.gfx=+b.dataset.q;if(!save.gfx)save.gauto=0;persist();ratio0=Math.min(2,devicePixelRatio||1);gSkip=2;setQ(save.gfx||qGuess);});
renderer.domElement.addEventListener('webglcontextrestored',()=>{warmed.clear();warmRT=null;for(const k in envs)delete envs[k];FX.free();setWorld(lvW);});
/* if the graphics chip gives up, come back one step lower */
renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();save.gfx=0;save.gauto=Math.max(1,Q-1);save.gday=dayNum();persist();let n=0;try{n=+sessionStorage.getItem('rolly-lost')||0;sessionStorage.setItem('rolly-lost',n+1);}catch(x){n=9;}if(n<2)setTimeout(()=>location.reload(),500);});
