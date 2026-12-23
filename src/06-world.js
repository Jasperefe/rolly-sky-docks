
/* ================= CLOUDS, WEATHER, PARTICLES ================= */
let seaY=-12;
/* the cloud sea is a height map the eye marches through, so the puffs have real depth; in the meadow worlds the same sheet is the ground far below */
const seaU={tN:{value:NOISE},map:{value:null},hor:skyU.hor,mid:skyU.mid,sunC:skyU.sunC,sd:skyU.sd,t:{value:0},tint:{value:new THREE.Color()},y:{value:0},far:{value:200},floorK:{value:0},steps:{value:12},uExp:HDRu};
const sea=new THREE.Mesh(new THREE.CircleGeometry(620,72),new THREE.ShaderMaterial({toneMapped:false,uniforms:seaU,extensions:{derivatives:true},
 vertexShader:'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
 fragmentShader:OUTG+`uniform sampler2D tN,map;uniform vec3 hor,mid,sunC,sd,tint;uniform float t,y,far,floorK,steps;varying vec3 vW;
 float HH(vec2 p,float l){vec2 q=p+vec2(t*.5,0.);float a=textureLod(tN,q*.0052,l).r,b=textureLod(tN,q*.0125+.3,l).g,c=textureLod(tN,q*.041+.1,l+.5).g;return clamp(a*.62+b*.36+c*.14-.12,0.,1.);}
 void main(){vec3 D=normalize(vW-cameraPosition);float dist=length(vW.xz-cameraPosition.xz);vec3 c;
 if(floorK>.5){vec2 p=vW.xz;float m=texture2D(tN,p*.011).r,m2=texture2D(tN,p*.045).g;c=texture2D(map,p/11.).rgb*tint*1.25;c*=mix(.62,1.18,m)*mix(.8,1.1,m2);c=mix(c,c*vec3(1.15,1.05,.7),smoothstep(.55,.8,m2)*.5);}
 else{float l=clamp(log2(dist*.02),0.,5.),TH=4.6*smoothstep(260.,40.,dist);vec3 P=vW;float n=max(steps*smoothstep(240.,30.,dist),1.),st=TH/n,h=HH(P.xz,l),ph=h,py=1.;
  if(TH>.2){vec2 dx=D.xz/max(-D.y,.07)*st;for(int i=0;i<18;i++){if(float(i)>=n)break;float yy=1.-float(i)/n;h=HH(P.xz,l);if(h>yy)break;ph=h;py=yy;P.xz+=dx;P.y-=st;}float yy=(P.y-vW.y)/TH+1.;float k=clamp((py-ph)/max((py-ph)+(h-yy),.001),0.,1.);P.xz-=dx*(1.-k);h=HH(P.xz,l);}
  float e=1.6+dist*.02;vec2 g=vec2(HH(P.xz+vec2(e,0.),l)-HH(P.xz-vec2(e,0.),l),HH(P.xz+vec2(0.,e),l)-HH(P.xz-vec2(0.,e),l))/(2.*e);vec3 nn=normalize(vec3(-g.x*15.,1.,-g.y*15.));
  float df=clamp(dot(nn,sd)*.6+.42,0.,1.),occ=smoothstep(.12,.72,h);vec3 sh=mix(mid,tint,.2)*mix(.6,.86,occ),li=min(tint*1.03+sunC*.05,1.05);c=mix(sh,li,smoothstep(.08,.95,df)*mix(.2,1.,occ));
  c+=sunC*pow(max(dot(D,sd),0.),6.)*.16*occ;}
 float f=smoothstep(far*.3,far*1.25,dist);f=mix(f,f*f,.5);c=mix(c,hor+sunC*(pow(max(dot(normalize(vec3(D.x,0.,D.z)),sd),0.),5.)*.1),f);
 gl_FragColor=vec4(OUT(min(c,1.)),1.);
 #include <encodings_fragment>
 }`}));sea.rotation.x=-Math.PI/2;sea.frustumCulled=false;scene.add(sea);
const cloudTex0=cloudSprite(),floorTex=(()=>{const t=turfTex(0);return t;})();
const cloudU={op:{value:.85},map:{value:cloudTex0},cam:{value:new THREE.Vector3()},t:{value:0},y:{value:0},tint:{value:new THREE.Color()},fogC:{value:new THREE.Color()},far:{value:200},uExp:HDRu};
{const n=150,g=new THREE.InstancedBufferGeometry();g.index=G.plane.index;g.setAttribute('position',G.plane.attributes.position);g.setAttribute('uv',G.plane.attributes.uv);const o=[];
 for(let i=0;i<n;i++)o.push(rnd(0,260),rnd(-1.5,1.6),rnd(0,260),rnd(13,28));g.setAttribute('o',new THREE.InstancedBufferAttribute(new Float32Array(o),4));g.instanceCount=n;
 const m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,toneMapped:false,uniforms:cloudU,
  vertexShader:`attribute vec4 o;uniform vec3 cam;uniform float t,y;varying vec2 vU;varying float vD,vS;void main(){vU=uv;vec2 q=mod(o.xz+vec2(t*1.2,0.)-cam.xz,260.)-130.;vD=length(q);vS=o.w;vec3 w=vec3(q.x+cam.x,y+o.y,q.y+cam.z);vec4 v=viewMatrix*vec4(w,1.);v.xy+=position.xy*vec2(o.w*1.8,o.w*.46);gl_Position=projectionMatrix*v;}`,
  fragmentShader:OUTG+`uniform sampler2D map;uniform vec3 tint,fogC;uniform float far,op;varying vec2 vU;varying float vD,vS;void main(){vec4 c=texture2D(map,vU);float f=smoothstep(far*.2,far*.8,vD);gl_FragColor=vec4(OUT(mix(c.rgb*tint,fogC,f)),c.a*op*smoothstep(130.,95.,vD)*smoothstep(4.,16.,vD));
  #include <encodings_fragment>
  }`}));m.frustumCulled=false;scene.add(m);}
function streaks(n,S,color,op){const p=[],e=[];for(let i=0;i<n;i++){const a=[rnd(0,S),rnd(0,S),rnd(0,S)];p.push(...a,...a);e.push(0,1);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('e',new THREE.Float32BufferAttribute(e,1));
 const u={cam:{value:new THREE.Vector3()},off:{value:new THREE.Vector3()},dir:{value:new THREE.Vector3()},op:{value:op},col:{value:new THREE.Color(color)},uExp:HDRu};
 const m=new THREE.LineSegments(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,toneMapped:false,uniforms:u,vertexShader:`attribute float e;uniform vec3 cam,off,dir;varying float a;void main(){vec3 q=mod(position+off-cam,${S}.)-${S/2}.+cam;a=e;gl_Position=projectionMatrix*viewMatrix*vec4(q+dir*e,1.);}`,fragmentShader:OUTG+'uniform vec3 col;uniform float op;varying float a;void main(){gl_FragColor=vec4(OUT(col*.8),op*a);\n#include <encodings_fragment>\n}'}));
 m.frustumCulled=false;m.visible=false;scene.add(m);return{m,u,S,vel:new THREE.Vector3(),step(dt){u.cam.value.copy(camera.position);const o=u.off.value.addScaledVector(this.vel,dt);o.x%=S;o.y%=S;o.z%=S;}};}
const rain=streaks(900,22,0xf4faff,.8);rain.vel.set(2,-26,1);rain.u.dir.value.set(.06,-.75,.03);
const gusts=streaks(90,30,0xffffff,0);
/* fireflies and pollen drifting in the forest light */
const moteU={cam:{value:new THREE.Vector3()},t:swayT,h:{value:800},col:{value:new THREE.Color()},fall:{value:.1},size:{value:.13},uExp:HDRu};
const motes=(()=>{const p=[];for(let i=0;i<240;i++)p.push(rnd(0,24),rnd(0,24),rnd(0,24));const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));const m=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,uniforms:moteU,vertexShader:'uniform vec3 cam;uniform float t,h,fall,size;varying float a;void main(){vec3 q=position+vec3(sin(t*.4+position.y),sin(t*.6+position.x)*.8+t*fall,cos(t*.5+position.z));q=mod(q-cam,24.)-12.+cam;a=.45+.55*sin(t*2.2+position.x*9.);vec4 v=viewMatrix*vec4(q,1.);gl_PointSize=size*h/-v.z;gl_Position=projectionMatrix*v;a*=smoothstep(12.,7.,length(q-cam))*smoothstep(1.,3.,-v.z);}',fragmentShader:'uniform float uExp;varying float a;uniform vec3 col;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(uExp>0.?col*2.6:sqrt(col),max(0.,a)*(smoothstep(.5,0.,d)*.4+smoothstep(.2,.06,d)));}'}));m.frustumCulled=false;m.visible=false;scene.add(m);return m;})();
const flutU={cam:moteU.cam,t:swayT,c1:{value:new THREE.Color()},c2:{value:new THREE.Color()},wind:{value:.6},uExp:HDRu};
const flut=(()=>{const g=new THREE.InstancedBufferGeometry(),b=new THREE.PlaneGeometry(.17,.11,2,1),p=b.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,Math.abs(p.getX(i))*.35);g.index=b.index;g.setAttribute('position',p);g.setAttribute('uv',b.attributes.uv);const o=[],n=hiQ?90:40;for(let i=0;i<n;i++)o.push(rnd(0,26),rnd(0,16),rnd(0,26),Math.random());g.setAttribute('o',new THREE.InstancedBufferAttribute(new Float32Array(o),4));g.instanceCount=n;
 const m=new THREE.Mesh(g,new THREE.ShaderMaterial({side:THREE.DoubleSide,transparent:true,depthWrite:false,toneMapped:false,uniforms:flutU,vertexShader:`attribute vec4 o;uniform vec3 cam;uniform float t,wind;varying vec2 vU;varying float vL,vA,vK;void main(){vU=uv;vK=o.w;float s=o.w*40.;vec3 q=o.xyz+vec3(t*wind+sin(t*.9+s)*.9,-t*(.42+o.w*.35),cos(t*.7+s)*.8);q=mod(q-cam+vec3(13.,8.,13.),vec3(26.,16.,26.))-vec3(13.,8.,13.);
  float a=t*(1.4+o.w*2.)+s,b=t*1.1+s*2.;vec3 p=position*(.8+o.w*.7);p.yz=mat2(cos(a),-sin(a),sin(a),cos(a))*p.yz;p.xz=mat2(cos(b),-sin(b),sin(b),cos(b))*p.xz;vL=.7+.3*sin(a);vec4 v=viewMatrix*vec4(q+cam+p,1.);vA=smoothstep(13.,9.,length(q))*smoothstep(1.2,2.6,-v.z);gl_Position=projectionMatrix*v;}`,
  fragmentShader:OUTG+`uniform vec3 c1,c2;varying vec2 vU;varying float vL,vA,vK;void main(){vec2 q=(vU-.5)*2.;float d=abs(q.y)+q.x*q.x*.85;if(d>.95)discard;vec3 c=mix(c1,c2,vK)*vL*(1.-.25*smoothstep(.08,.0,abs(q.y)));gl_FragColor=vec4(OUT(c),vA);
  #include <encodings_fragment>
  }`}));m.frustumCulled=false;m.visible=false;scene.add(m);return m;})();
const PN=520,parts=[];let pi=0;
const pg=new THREE.BufferGeometry();for(const[k,n]of[['position',3],['color',3],['sa',2]])pg.setAttribute(k,new THREE.BufferAttribute(new Float32Array(PN*n),n));
const points=new THREE.Points(pg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,toneMapped:false,uniforms:{h:{value:800},uExp:HDRu},vertexShader:'attribute vec3 color;attribute vec2 sa;uniform float h;varying vec4 v;void main(){v=vec4(color,sa.y);vec4 p=viewMatrix*vec4(position,1.);gl_PointSize=sa.x*h/-p.z;gl_Position=projectionMatrix*p;}',fragmentShader:OUTG+'varying vec4 v;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(uExp>0.?OUT(S2L(v.rgb)):v.rgb,v.a*smoothstep(.5,.2,d));}'}));points.frustumCulled=false;scene.add(points);
for(let i=0;i<PN;i++)parts.push({l:0,m:1,p:new THREE.Vector3(),v:new THREE.Vector3(),g:0,s:0,gr:0,a:1});
function puff(n,p,o){for(let i=0;i<n;i++){const q=parts[pi];const c=pg.attributes.color,h=o.c[i%o.c.length];c.setXYZ(pi,(h>>16&255)/255,(h>>8&255)/255,(h&255)/255);c.needsUpdate=true;pi=(pi+1)%PN;
 q.l=q.m=rnd(.6,1)*(o.l||.7);q.p.set(p.x+rnd(-1,1)*(o.r||.1),p.y+(o.y||0),p.z+rnd(-1,1)*(o.r||.1));q.v.set(rnd(-1,1)*o.v+(o.dir?o.dir[0]:0),rnd(.1,1)*(o.up??o.v),rnd(-1,1)*o.v+(o.dir?o.dir[1]:0));q.g=o.g||0;q.s=o.s||.15;q.gr=o.gr||0;q.a=o.a||1;}}
function stepParts(dt){const P=pg.attributes.position,A=pg.attributes.sa;for(let i=0;i<PN;i++){const q=parts[i];if(q.l>0){q.l-=dt;q.v.y-=q.g*dt;q.p.addScaledVector(q.v,dt);P.setXYZ(i,q.p.x,q.p.y,q.p.z);const k=Math.max(0,q.l/q.m);A.setXY(i,q.s*(1+q.gr*(1-k)),k*q.a);}else A.setXY(i,0,0);}P.needsUpdate=A.needsUpdate=true;}

const fasc={},_p2c=new THREE.Color();
function setWorld(i){const w=WORLDS[i];readyLand(w.land);
 skyU.top.value.set(w.top);skyU.mid.value.set(w.mid);skyU.hor.value.set(w.hor);skyU.sunC.value.set(w.sunC);skyU.cl.value.set(w.cl);skyU.cover.value=w.cover;skyU.night.value=w.night&&w.land!=='cave'?1:0;
 sunDir.setFromSphericalCoords(1,THREE.MathUtils.degToRad(90-w.el),THREE.MathUtils.degToRad(w.az));skyU.sd.value.copy(sunDir);
 FX.exposure(w.exp);screenCol(scene.fog.color,w.hor);scene.fog.near=w.near;scene.fog.far=w.far;cloudU.fogC.value.set(w.hor);cloudU.far.value=w.far;cloudU.tint.value.set(w.cloud);land=w.land||null;seaU.floorK.value=w.floor?1:0;seaU.map.value=floorTex;seaU.tint.value.set(w.floor?0xffffff:w.cloud);seaU.far.value=w.far;seaU.steps.value=[0,3,7,14][Q];sea.visible=true;
 _c.set(w.cloud).lerp(_p2c.set(w.mid),w.floor?0:.22);if(w.floor)_c.set(0x5f8a3c).lerp(_p2c.set(w.hor),.25);screenCol(EV.mistC.value,_c.getHex());cloudU.op.value=w.floor?w.mist:(w.mist||.85)*.42;motes.visible=!!w.motes;{const f=w.wind?[0xd8602c,0xf0b23a,2.4]:({forest:[0x8fc04a,0xe8c04a,.5],garden:[0xff9ec4,0xffffff,.7],candy:[0xff8fbb,0xffe08a,.4]})[w.land];flut.visible=!!f&&Q>1;if(f){flutU.c1.value.set(f[0]);flutU.c2.value.set(f[1]);flutU.wind.value=f[2];}}if(w.motes){const[c,add,fall,size]=w.motes;moteU.col.value.set(c);moteU.fall.value=fall;moteU.size.value=size;motes.material.blending=add?THREE.AdditiveBlending:THREE.NormalBlending;}
 sun.color.set(w.sunC);sun.intensity=w.sunI;hemi.intensity=w.hemi;lantern.intensity=w.land==='cave'?1.7:w.night===1?1.1:0;EV.sunL.value.set(w.sunC).multiplyScalar(w.sunI*.32);EV.rimC.value.set(w.mid).lerp(_p2c.set(w.sunC),.35).multiplyScalar(w.night===1?.5:.42);EV.wet.value=w.rain?1:w.land==='cave'?.85:0;Object.assign(FX.W,{wet:w.rain||w.land==='cave'||w.land==='snow',rain:w.rain,ray:w.ray??(w.night===1||w.rain?0:.55),foc:w.foc||[24,110],aoC:w.aoC||0x3a2c40,bloom:w.bloom||.05});
 if(!envs[i]){const e0=HDRu.value;HDRu.value=0;const s=new THREE.Scene();const d=new THREE.Mesh(new THREE.SphereGeometry(50,24,16),skyMat);s.add(d);const f=new THREE.Mesh(new THREE.CircleGeometry(49,24),new THREE.MeshBasicMaterial({color:w.cloud}));f.rotation.x=-Math.PI/2;f.position.y=-6;s.add(f);envs[i]=pmrem.fromScene(s,.015,.1,100).texture;HDRu.value=e0;}
 scene.environment=envs[i];MAT.fascia.map=fasc[i]||(fasc[i]=fasciaTex(w.trim));MAT.fascia.needsUpdate=true;
 rain.m.visible=!!w.rain;gusts.m.visible=!!w.wind;}

const kept=new Set([tuftGeo,cardG,nailG,skirtG,...isles.flatMap(i=>[i.top,i.side]),...Object.values(G),...[...LOD.values()].flat().map(l=>l[1])]);
/* ================= PLAYER ================= */
const R=.5,wheel=new THREE.Group(),spin=new THREE.Group();wheel.add(spin);scene.add(wheel);
const mouse=new THREE.Group(),lean=new THREE.Group();mouse.add(lean);scene.add(mouse);
/* fluffy fur: thin shells around each part; every hair keeps its own spot, length and bend from root to tip */
const N_SH=hiQ?26:Q>1?16:9;
function furMat(len,dens,face){const m=std({color:0xf6dfc0,roughness:.92,g:[.5,0,0,0],s:[0,.42,.5,0]});m.userData.moreKey='fur'+len+dens+face;m.userData.more=q=>{q.uniforms.sw=swayT;q.vertexShader='attribute float sh;varying float vSh;varying vec3 vB;uniform float sw;\n'+q.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 vSh=sh;vB=position;float L=${len.toFixed(3)}*(1.-${face.toFixed(2)}*smoothstep(.02,.26,position.z)*smoothstep(-.3,-.02,-abs(position.x)+.12));transformed+=normal*sh*L;transformed.y-=sh*sh*L*.6;transformed.x+=sin(sw*2.3+position.y*9.)*sh*sh*L*.12;`);
 q.fragmentShader='varying float vSh;varying vec3 vB;\n'+q.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 {vec3 fn=normalize(vB);vec2 o=fn.xz/(abs(fn.x)+abs(fn.y)+abs(fn.z));if(fn.y<0.)o=(1.-abs(o.yx))*vec2(o.x>=0.?1.:-1.,o.y>=0.?1.:-1.);
  vec4 cl=texture2D(tN,o*.9);float DN=length(fwidth(o))*${dens.toFixed(1)}>.5?${(dens*.4).toFixed(1)}:${dens.toFixed(1)};vec2 fq=o*DN+(cl.ba-.5)*vSh*5.+vec2(0.,vSh*.9);vec2 fc=floor(fq),h=h22(fc+3.1),fd=fract(fq)-.5-(h-.5)*.5;float far=smoothstep(.45,1.3,length(fwidth(o))*DN);h=mix(h,vec2(.55,.5),far);float hl=.42+.58*h.x*mix(.7,1.25,cl.r),w=(1.-vSh/hl);
  if(vSh>.01&&(vSh>hl||length(fd)*(1.-far)>.5*sqrt(max(w,0.))+.04))discard;
  diffuseColor.rgb*=mix(mix(.46,1.16,smoothstep(0.,.85,vSh)),.98,far*.8)*(.9+.2*h.y)*mix(.86,1.1,cl.r);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.05,.95,.84),(1.-vSh)*.6);}`);};return m;}
const furB=furMat(.06,62,0),furH=furMat(.058,72,.72),furE=furMat(.03,46,0),furW=furMat(.022,44,0),furA=furMat(.02,22,0),furS=std({roughness:.95,g:[2.4,.6,.25,0],s:[0,.3,.5,0]}),noDraw=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false});
furW.color.set(0xfff8ec);const belly=std({color:0xfffaf0,roughness:.95,g:[2,.5,.1,0]}),pink=phys({color:0xf79aa6,roughness:.5,clearcoat:.25,g:[1.6,.035,.12,0],s:[0,.35,.5,0]}),eyeM=phys({color:0x120a08,roughness:.04,clearcoat:1}),scarfM=std({roughness:.95,g:[1.4,.4,.1,0],s:[0,.2,.7,0]}),chuteM=std({roughness:.8,side:THREE.DoubleSide,g:[.8,.15,.08,0],s:[0,.7,.3,0]}),leather=std({color:0x8a4f27,roughness:.5,g:[2.2,.5,.3,0]}),brassM=std({color:0xe8ac34,metalness:.85,roughness:.24,g:[1.2,.1,.12,0]});
const put=(par,geo,mat,x,y,z,sx=1,sy=sx,sz=sx)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;m.receiveShadow=true;par.add(m);return m;};
const boxG=(()=>{const b=new Batch(),m=new THREE.Matrix4();MAT.tmp=MAT.paint;b.add('tmp',G.box,m);const g=b.build().children[0].geometry;delete MAT.tmp;return g;})();
const S28=new THREE.SphereGeometry(1,28,20);
function furry(par,mat,x,y,z,sx,sy,sz,geo=S28){const g=geo.clone().scale(sx,sy,sz);g.computeVertexNormals();g.instanceCount=N_SH;const m=new THREE.InstancedMesh(g,mat,N_SH);const a=new Float32Array(N_SH);for(let i=0;i<N_SH;i++){a[i]=i/(N_SH-1);m.setMatrixAt(i,_m.identity());}g.setAttribute('sh',new THREE.InstancedBufferAttribute(a,1));m.position.set(x,y,z);m.frustumCulled=false;par.add(m);const c=put(par,geo,noDraw,x,y,z,sx,sy,sz);return m;}
const head=new THREE.Group(),hatG=new THREE.Group(),tails=new THREE.Group(),armL=new THREE.Group(),armR=new THREE.Group(),tailG=new THREE.Group(),chute=new THREE.Group(),parcel=new THREE.Group(),wear=new THREE.Group(),sleeves=[new THREE.Group(),new THREE.Group()],eyes=[],tuftH=new THREE.Group();let feet,ears=[],mouthO,smile,brow=[],tailS,scarfS,bellyF;
/* a soft strand: each point trails behind the one before it. Used for the tail (round) and the scarf ends (flat) */
function strand(par,mat,n,m,flat){const g=new THREE.BufferGeometry(),P=new Float32Array(n*(m+1)*3),N=new Float32Array(n*(m+1)*3),U=[],I=[];for(let i=0;i<n;i++)for(let j=0;j<=m;j++){U.push(flat?i/n*1.6:i/n*3,flat?j/m*.9:j/m);if(i<n-1&&j<m){const a=i*(m+1)+j,b=a+m+1;I.push(a,a+1,b,a+1,b+1,b);}}
 g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);const o=new THREE.Mesh(g,mat);o.castShadow=true;o.frustumCulled=false;par.add(o);kept.add(g);
 return{o,n,m,flat,w:Array.from({length:n},()=>new THREE.Vector3()),init:0};}
const sA=new THREE.Vector3(),sB=new THREE.Vector3(),sC=new THREE.Vector3(),sD=new THREE.Vector3();
/* rest(i 0..1, out) gives the resting shape in the body's own space; rw/rt are half width and half thickness along the strand */
function flow(s,dt,rest,rw,rt,stiff,side){const M=lean.matrixWorld,n=s.n,p=s.o.geometry.attributes.position.array,q=s.o.geometry.attributes.normal.array,far=sA.setFromMatrixPosition(M).distanceToSquared(s.w[0])>9;
 for(let i=0;i<n;i++){const t=i/(n-1);rest(t,sA);sA.applyMatrix4(M);if(!s.init||far||i===0)s.w[i].copy(sA);else s.w[i].lerp(sA,1-Math.exp(-dt*(stiff*(1-t)**1.6+stiff*.16)));}
 s.init=1;const inv=_m.copy(M).invert();if(!s.l)s.l=s.w.map(()=>new THREE.Vector3());for(let i=0;i<n;i++)s.l[i].copy(s.w[i]).applyMatrix4(inv);
 let c=0;for(let i=0;i<n;i++){const t=i/(n-1);sA.subVectors(s.l[Math.min(n-1,i+1)],s.l[Math.max(0,i-1)]).normalize();sB.copy(side).addScaledVector(sA,-side.dot(sA)).normalize();sC.crossVectors(sA,sB);const a=rw(t),b=rt(t);
  for(let j=0;j<=s.m;j++){const an=j/s.m*TAU,x=Math.cos(an),y=Math.sin(an),e=s.flat?Math.sign(x)*Math.abs(x)**.45:x,f=s.flat?Math.sign(y)*Math.abs(y)**.45:y;sD.copy(s.l[i]).addScaledVector(sB,e*a).addScaledVector(sC,f*b);p[c]=sD.x;p[c+1]=sD.y;p[c+2]=sD.z;sD.set(0,0,0).addScaledVector(sB,x/a).addScaledVector(sC,y/b).normalize();q[c]=sD.x;q[c+1]=sD.y;q[c+2]=sD.z;c+=3;}}
 s.o.geometry.attributes.position.needsUpdate=s.o.geometry.attributes.normal.needsUpdate=true;}
{const L=lean;furry(L,furB,0,.34,0,.32,.31,.3);bellyF=furry(L,furW,0,.32,.165,.215,.215,.195);
 head.position.set(0,.88,.02);L.add(head);const hr=[.375,.33,.335];furry(head,furH,0,0,0,...hr);
 const on=(ax,ay,k)=>{const x=Math.sin(ax)*Math.cos(ay),y=Math.sin(ay),z=Math.cos(ax)*Math.cos(ay);return[x*hr[0]*k,y*hr[1]*k,z*hr[2]*k];};
 furry(head,furW,0,-.1,.245,.17,.125,.13);for(const s of[-1,1])furry(head,furW,s*.062,-.1,.3,.083,.073,.083);
 put(head,S28,pink,0,-.045,.405,.046,.034,.034);
 const white=new THREE.MeshBasicMaterial({color:0xffffff}),blush=new THREE.MeshBasicMaterial({color:0xff9aa8,transparent:true,opacity:.62,depthWrite:false}),iris=phys({color:0x6b3a1c,roughness:.1,clearcoat:1,emissive:0x3a1c08}),line=std({color:0x5a3528,roughness:.8});
 for(const s of[-1,1]){const g=new THREE.Group(),p=on(s*.46,.1,1.035);g.position.set(...p);g.rotation.set(-.06,s*.42,0);head.add(g);const open=new THREE.Group();g.add(open);
  put(open,S28,eyeM,0,0,0,.078,.094,.04);put(open,S28,iris,0,-.032,.016,.056,.05,.028);put(open,S28,eyeM,0,-.012,.026,.034,.044,.022);
  for(const[x,y,r]of[[.024,.036,.026],[-.026,-.03,.013],[.03,-.018,.008]])put(open,S28,white,x,y,.041,r,r,.007).castShadow=false;
  const happy=put(g,new THREE.TorusGeometry(.055,.013,8,18,Math.PI),line,0,-.02,.03);happy.visible=false;const shut=put(g,new THREE.TorusGeometry(.055,.011,8,18,Math.PI),line,0,.02,.03);shut.rotation.z=Math.PI;shut.visible=false;eyes.push({open,happy,shut});
  const c=on(s*.74,-.2,1.03),b=put(head,S28,blush,...c,.062,.042,.02);b.rotation.y=s*.8;b.castShadow=false;b.renderOrder=2;
  const br=put(head,new THREE.CapsuleGeometry(.009,.045,4,8),line,...on(s*.42,.55,1.09));br.rotation.set(0,s*.35,Math.PI/2-s*.2);br.castShadow=false;brow.push(br);
  const wm=new THREE.LineBasicMaterial({color:0xa58b78,transparent:true,opacity:.8});for(let k=-1;k<=1;k++)head.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(s*.12,-.09+k*.012,.36),new THREE.Vector3(s*.27,-.085+k*.035,.35),new THREE.Vector3(s*.4,-.1+k*.065,.28)]),wm));
  const e=new THREE.Group();e.position.set(s*.27,.2,-.04);e.rotation.set(-.1,s*-.3,s*-.42);head.add(e);furry(e,furE,0,.13,0,.205,.2,.062);put(e,S28,pink,0,.122,.066,.138,.135,.036);ears.push(e);}
 smile=new THREE.Group();smile.position.set(0,-.098,.402);head.add(smile);for(const s of[-1,1]){const m=put(smile,new THREE.TorusGeometry(.026,.0075,6,14,Math.PI),line,s*.026,0,0);m.rotation.z=Math.PI;m.castShadow=false;}
 mouthO=new THREE.Group();mouthO.position.set(0,-.142,.372);head.add(mouthO);put(mouthO,S28,std({color:0x7a2430,roughness:.6}),0,0,0,.05,.05,.024);put(mouthO,S28,pink,0,-.022,.012,.032,.02,.016);
 head.add(tuftH);for(const[x,r,h]of[[-.05,.45,.13],[0,.05,.17],[.05,-.4,.13]]){const m=put(tuftH,new THREE.ConeGeometry(.032,h,8),furS,x,.36,.05);m.rotation.set(.35,0,r);}
 hatG.position.set(0,.235,0);hatG.scale.setScalar(1.32);head.add(hatG);
 L.add(wear);
 put(L,new THREE.TorusGeometry(.215,.095,14,30),scarfM,0,.6,.01,1,1,.95).rotation.x=Math.PI/2;L.add(tails);put(tails,S28,scarfM,-.17,.6,-.19,.075,.07,.06);scarfS=[strand(tails,scarfM,12,8,1),strand(tails,scarfM,10,8,1)];
 const cap=new THREE.CapsuleGeometry(.056,.17,8,16);[armL,armR].forEach((a,i)=>{const s=i?1:-1;a.position.set(s*.265,.47,.04);L.add(a);furry(a,furA,0,-.12,0,1,1,1,cap);put(a,S28,pink,0,-.262,.005,.055,.05,.05);for(let k=-1;k<2;k++)put(a,S28,pink,k*.03,-.305,.012,.02,.034,.02).rotation.z=k*.3;put(a,S28,pink,-s*.05,-.258,.02,.02,.03,.02).rotation.z=-s*.9;a.add(sleeves[i]);});
 feet=[-1,1].map(s=>{const f=new THREE.Group();f.position.set(s*.13,.04,.06);L.add(f);put(f,S28,pink,0,0,.03,.09,.052,.135);for(let k=-1;k<2;k++)put(f,S28,pink,k*.045,-.004,.145,.03,.034,.042);put(f,new THREE.CapsuleGeometry(.055,.09,6,12),furS,0,.08,-.02);return f;});
 tailG.position.set(0,.14,-.27);L.add(tailG);tailS=strand(L,pink,22,10);
 const st=put(L,new THREE.TorusGeometry(.35,.024,8,36),leather,0,.36,0,1,1.02,1);st.rotation.set(Math.PI/2-.1,.75,0);
 parcel.position.set(.02,.34,-.45);L.add(parcel);const pb=std({map:tex(pix(128,128,(u,v)=>{const f=nz(u*3,v*3),l=Math.sin(u*TAU*20)*.5+.5;return ramp([[176,118,62],[203,146,86],[222,170,110]],f*.6+l*.12+nz(u*9,v*9)*.25);})),rel:.9,roughness:.85}),tape=phys({color:0xe03a2f,roughness:.3,clearcoat:.5});put(parcel,boxG,pb,0,0,0,.34,.3,.24);put(parcel,boxG,tape,0,0,0,.06,.31,.25);put(parcel,boxG,tape,0,0,0,.35,.055,.25);put(parcel,G.torus,tape,0,.18,0,.35);
 L.add(chute);chute.position.y=.7;chute.visible=false;const cg=new THREE.SphereGeometry(1,28,10,0,TAU,0,1.15);put(chute,cg,chuteM,0,.5,-.05,1.2,1,1.2);
 const ln=[];for(let i=0;i<8;i++){const a=i/8*TAU;ln.push(new THREE.Vector3(i%8<4?.26:-.26,-.1,0),new THREE.Vector3(Math.sin(a)*1.09,.91,Math.cos(a)*1.09-.05));}chute.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(ln),new THREE.LineBasicMaterial({color:0xffffff})));}
lean.traverse(o=>{if(o.isMesh)o.receiveShadow=false;});

const TW=[1024,256],speck=(g,w,h,n,f)=>{for(let i=0;i<n;i++)f(rnd(0,w),rnd(0,h));},fill=(g,c,w,h)=>{g.fillStyle=c;g.fillRect(0,0,w,h);},dot=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();};
const grain=(g,w,h,c)=>{g.strokeStyle=c;for(let j=0;j<34;j++){g.lineWidth=rnd(1,4);const y=rnd(0,h);g.beginPath();g.moveTo(0,y);g.bezierCurveTo(w/3,y+rnd(-8,8),w*.66,y+rnd(-8,8),w,y);g.stroke();}};
const SHOP={
 w:{name:'Wheels',list:[
  ['Post wheel',0,'#c98a4e',g=>{fill(g,'#c98a4e',1024,256);grain(g,1024,256,'rgba(100,54,20,.18)');g.fillStyle='#2b6ea3';g.fillRect(0,0,1024,34);g.fillRect(0,222,1024,34);for(let i=0;i<4;i++)env2(g,128+i*256,128,150,100,'#e03a2f');},g=>{fill(g,'#c98a4e',256,256);for(let r=20;r<128;r+=14){g.strokeStyle='rgba(100,54,20,.3)';g.lineWidth=3;g.beginPath();g.arc(128,128,r,0,TAU);g.stroke();}env2(g,128,128,100,66,'#e03a2f');},0x2b6ea3],
  ['Barrel',30,'#7b4a26',g=>{for(let i=0;i<16;i++){g.fillStyle=i&1?'#8a5630':'#7a4826';g.fillRect(i*64,0,64,256);}g.fillStyle='#54606a';g.fillRect(0,40,1024,30);g.fillRect(0,186,1024,30);},g=>{for(let i=0;i<8;i++){g.fillStyle=i&1?'#94603a':'#83522d';g.fillRect(i*32,0,32,256);}},0x54606a],
  ['Cheddar',50,'#ffc93c',g=>{fill(g,'#ffc93c',1024,256);speck(g,1024,256,34,(x,y)=>dot(g,x,y,rnd(8,26),'#e8a51e'));},g=>{fill(g,'#ffd860',256,256);speck(g,256,256,14,(x,y)=>dot(g,x,y,rnd(8,22),'#e8a51e'));},0xe08a1a],
  ['Melon',70,'#3f9b45',g=>{fill(g,'#3f9b45',1024,256);g.fillStyle='#246b2c';for(let i=0;i<14;i++){g.beginPath();g.moveTo(i*73,0);for(let y=0;y<=256;y+=16)g.lineTo(i*73+Math.sin(y/20+i)*9,y);for(let y=256;y>=0;y-=16)g.lineTo(i*73+30+Math.sin(y/20+i)*9,y);g.fill();}},g=>{fill(g,'#e94b4f',256,256);g.strokeStyle='#f7f3d8';g.lineWidth=14;g.beginPath();g.arc(128,128,116,0,TAU);g.stroke();for(let i=0;i<14;i++){const a=i/14*TAU;dot(g,128+Math.cos(a)*(i&1?80:50),128+Math.sin(a)*(i&1?80:50),6,'#26150f');}},0x246b2c],
  ['Donut',100,'#f57fb0','donut'],
  ['Cookie',120,'#c98b4a',g=>{fill(g,'#c98b4a',1024,256);speck(g,1024,256,50,(x,y)=>dot(g,x,y,rnd(8,18),'#4b2a16'));},g=>{fill(g,'#d79a57',256,256);speck(g,256,256,20,(x,y)=>dot(g,x,y,rnd(8,15),'#4b2a16'));},0xb67a3c],
  ['Racing tyre',160,'#2a2d33',g=>{fill(g,'#2a2d33',1024,256);g.fillStyle='#15171b';for(let i=0;i<32;i++){g.fillRect(i*32,0,8,100);g.fillRect(i*32+16,156,8,100);}g.fillRect(0,120,1024,14);},g=>{fill(g,'#2a2d33',256,256);dot(g,128,128,82,'#d8dee4');for(let i=0;i<5;i++){const a=i/5*TAU;dot(g,128+Math.cos(a)*48,128+Math.sin(a)*48,17,'#2a2d33');}dot(g,128,128,17,'#e03a2f');g.strokeStyle='#fff';g.lineWidth=5;g.beginPath();g.arc(128,128,104,0,TAU);g.stroke();},0x1a1c20],
  ['Gold coin',300,'#ffcf3f',g=>{fill(g,'#ffcf3f',1024,256);g.fillStyle='#c98f10';for(let i=0;i<64;i++)g.fillRect(i*16,0,5,256);},g=>{fill(g,'#ffcf3f',256,256);g.strokeStyle='#c98f10';g.lineWidth=9;g.beginPath();g.arc(128,128,104,0,TAU);g.stroke();env2(g,128,128,104,70,'#c98f10');},0xffcf3f,1],
  ['Lollipop',140,'#ff5f8f',g=>{for(let i=0;i<16;i++){g.fillStyle=['#ff5f8f','#fff6ee','#ffb63f','#fff6ee'][i%4];g.fillRect(i*64,0,64,256);}},g=>{g.drawImage(swirl(['#ff5f8f','#fff6ee','#ffb63f','#fff6ee','#5cc8f0','#fff6ee','#8fd65a','#fff6ee']),0,0,256,256);},0xffffff],
  ['Snowflake',150,'#a9dcf5',g=>{fill(g,'#a9dcf5',1024,256);speck(g,1024,256,60,(x,y)=>dot(g,x,y,rnd(4,16),'rgba(255,255,255,.7)'));},g=>{fill(g,'#8fd0f0',256,256);g.strokeStyle='#fff';g.lineWidth=11;g.lineCap='round';for(let i=0;i<6;i++){g.save();g.translate(128,128);g.rotate(i*TAU/6);g.beginPath();g.moveTo(0,0);g.lineTo(0,-96);for(const y of[-42,-68]){g.moveTo(0,y);g.lineTo(18,y-18);g.moveTo(0,y);g.lineTo(-18,y-18);}g.stroke();g.restore();}},0xffffff],
  ['Moon',200,'#fff0b8',g=>{fill(g,'#ffeeb0',1024,256);speck(g,1024,256,40,(x,y)=>dot(g,x,y,rnd(6,24),'#ecd088'));},g=>{fill(g,'#fff0b8',256,256);for(const[x,y,r]of[[80,80,28],[170,110,20],[110,175,22],[195,180,14]])dot(g,x,y,r,'#ecd088');},0xc9a6ff]]},
 h:{name:'Hats',list:[['No hat',0,'#eadfc8'],['Post cap',0,'#2b6ea3'],['Party hat',30,'#f57fb0'],['Beanie',45,'#3f9b45'],['Straw hat',60,'#e6c069'],['Propeller',90,'#e03a2f'],['Wizard',140,'#5a4fa3'],['Crown',250,'#ffcf3f'],['Chef hat',70,'#ffffff'],['Flower crown',110,'#ff8fb0'],['Halo',300,'#ffe27a']]},
 s:{name:'Scarves',list:[['Red',0,'#d42c23','#ffffff'],['Ocean',20,'#2b6ea3','#bfe3ff'],['Forest',20,'#2f8a45','#ffe27a'],['Bee',40,'#ffc21f','#26272b'],['Grape',40,'#7447b8','#ffc4ec'],['Candy',60,'#ff7fb2','#ffffff'],['Night',80,'#1d2550','#ffd75e']]},
 o:{name:'Outfits',list:[['No outfit',0,'#eadfc8'],['Cozy sweater',0,'#e9b04c'],['Berry sweater',40,'#c2486e'],['Raincoat',80,'#ffcf33'],['Winter coat',120,'#4c7fb8'],['Bee hoodie',160,'#ffc928'],['Frog hoodie',200,'#6cbf4b'],['Snow sweater',60,'#3f79c4'],['Mint sweater',60,'#4fae8d']]},
 f:{name:'Fur',list:[['Cream',0,'#f3cf9f'],['Grey',30,'#9aa1aa'],['Honey',30,'#d9a25c'],['Cocoa',50,'#7d5237'],['Coal',70,'#3b3d45'],['Bubblegum',120,'#f5a9c6'],['Mint',120,'#9be0c0'],['Snow',0,'#f6f3ee']]}
};
const wheelGeo=new THREE.CylinderGeometry(R,R,.41,84,4),rimGeo=new THREE.TorusGeometry(R-.03,.05,16,84),hubGeo=new THREE.LatheGeometry([[0,.05],[.035,.047],[.06,.034],[.075,.012],[.1,.006],[.11,-.01]].map(p=>new THREE.Vector2(...p)),28);
{const p=wheelGeo.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)/.205,k=1+.016*(1-y*y);if(Math.hypot(p.getX(i),p.getZ(i))>.4){p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k);}}wheelGeo.computeVertexNormals();}
let noRel=false;
let worn='';
function dress(u){worn=JSON.stringify(u);
 freeGeo(spin);for(const c of[...spin.children]){spin.remove(c);if(c.material.length)c.material.forEach(m=>{m.map&&m.map.dispose();m.normalMap&&m.normalMap.dispose();m.dispose();});}
 const w=SHOP.w.list[+u.w.slice(1)];
 if(w[3]==='donut'){const d=put(spin,new THREE.TorusGeometry(R-.2,.2,20,48),std({color:0xd99a55,roughness:.7,g:[1.4,.6,.3,0],s:[0,.15,.4,0]}),0,0,0,1,1,1.15);d.rotation.y=Math.PI/2;
  for(const s of[-1,1]){const gl=put(spin,new THREE.TorusGeometry(R-.2,.19,18,48),phys({color:0xf57fb0,roughness:.16,clearcoat:1,s:[0,.3,.5,0]}),s*.045,0,0,1,1,1.08);gl.rotation.y=Math.PI/2;}
  const cols=[0xffffff,0xffd23f,0x59c3ff,0x7ddc6a];for(let i=0;i<44;i++){const a=rnd(0,TAU),b=rnd(-.5,1.1),s=i&1?1:-1,q=R-.2+Math.sin(b)*.2;const m=put(spin,G.box,new THREE.MeshBasicMaterial({color:cols[i%4]}),s*(.055+Math.cos(b)*.21),Math.cos(a)*q,Math.sin(a)*q,.022,.075,.022);m.rotation.x=rnd(0,6);m.castShadow=false;}}
 else{const wi=+u.w.slice(1),tyre=wi===6,metal=w[6]?{metalness:.95,roughness:.2,clearcoat:.6}:tyre?{roughness:.82}:{roughness:.42,clearcoat:.55,clearcoatRoughness:.22},R0=noRel?{}:{rel:tyre?3.4:w[6]?2.6:1.3},gg={g:[1.6,.1,.14,0],s:[0,0,.45,.5]},side=phys({map:text(1024,256,w[3]),...metal,...R0,...gg}),cap=phys({map:text(256,256,w[4]),...metal,...(tyre?{roughness:.4,clearcoat:.6}:{}),...R0,...gg});put(spin,wheelGeo,[side,cap,cap],0,0,0).rotation.z=Math.PI/2;for(const s of[-1,1]){put(spin,rimGeo,phys({color:w[5],roughness:tyre?.75:.26,metalness:w[6]?.95:tyre?0:.35,clearcoat:tyre?0:.8,clearcoatRoughness:.12,...gg}),s*.215,0,0).rotation.y=Math.PI/2;if(wi===1||tyre){const h=put(spin,hubGeo,brassM,s*.2,0,0,.62);h.rotation.z=-s*Math.PI/2;if(wi===1)for(let i=0;i<8;i++){const a=i/8*TAU;put(spin,S28,brassM,s*.232,Math.cos(a)*.47,Math.sin(a)*.47,.016,.02,.02).castShadow=false;}}}}
 for(const m of[...hatG.children]){hatG.remove(m);if(m.material!==brassM){m.material.map&&m.material.map.dispose();m.material.dispose();}if(m.geometry!==S28&&!kept.has(m.geometry))m.geometry.dispose();}const c=x=>std({color:x,roughness:.7}),C=(r1,r2,h,n=28)=>new THREE.CylinderGeometry(r1,r2,h,n),h=+u.h.slice(1);
 if(h===1){put(hatG,C(.2,.22,.1),c(0x2b6ea3),0,.05,0);put(hatG,S28,c(0x2b6ea3),0,.1,-.01,.25,.09,.25);put(hatG,C(.224,.224,.035),c(0x173f60),0,.02,0);put(hatG,S28,c(0x14202c),0,.0,.18,.17,.022,.13);const m=put(hatG,G.plane,new THREE.MeshBasicMaterial({map:text(64,48,g=>env2(g,32,24,54,38,'#e03a2f'))}),0,.075,.232,.1,.07,1);m.castShadow=false;}
 if(h===2){put(hatG,new THREE.ConeGeometry(.15,.38,24),std({map:stripes('#ff7fb2','#fff3a8',8,32)}),0,.2,0);put(hatG,S28,c(0xffd23f),0,.4,0,.05);}
 if(h===3){put(hatG,S28,c(0x3f9b45),0,-.01,0,.255,.2,.25);put(hatG,new THREE.TorusGeometry(.235,.045,10,30),c(0xfff3d6),0,0,0).rotation.x=Math.PI/2;put(hatG,S28,c(0xfff3d6),0,.2,0,.07);}
 if(h===4){put(hatG,C(.42,.44,.025,36),c(0xe6c069),0,.03,0);put(hatG,C(.17,.22,.18),c(0xe6c069),0,.12,0);put(hatG,C(.214,.224,.05),c(0xe03a2f),0,.07,0);}
 if(h===5){put(hatG,S28,c(0xe03a2f),0,-.01,0,.25,.17,.25);put(hatG,C(.012,.012,.12),brassM,0,.2,0);const p=put(hatG,G.box,c(0xffd23f),0,.26,0,.44,.014,.065);p.userData.prop=1;}
 if(h===6){put(hatG,C(.4,.41,.022,36),c(0x5a4fa3),0,.02,0);const k=put(hatG,new THREE.ConeGeometry(.21,.55,28),c(0x5a4fa3),0,.29,-.02);k.rotation.x=-.12;put(hatG,C(.2,.212,.05),c(0xffd23f),0,.05,0);}
 if(h===7){put(hatG,C(.2,.18,.11,24),brassM,0,.06,0);for(let i=0;i<6;i++){const a=i/6*TAU;put(hatG,new THREE.ConeGeometry(.055,.13,8),brassM,Math.sin(a)*.17,.17,Math.cos(a)*.17);put(hatG,S28,c(i&1?0xe03a2f:0x2b9ae0),Math.sin(a)*.2,.07,Math.cos(a)*.2,.028);}}
 if(h===8){put(hatG,C(.2,.19,.13),c(0xffffff),0,.06,0);for(let i=0;i<7;i++){const a=i/6*TAU,q=i<6?.13:0;put(hatG,S28,c(0xffffff),Math.sin(a)*q,.2,Math.cos(a)*q,.115,.11,.115);}}
 if(h===9)for(let i=0;i<9;i++){const a=i/9*TAU,x=Math.sin(a)*.235,z=Math.cos(a)*.235,k=[0xff8fb0,0xffffff,0xffd23f][i%3];for(let j=0;j<5;j++){const q=j/5*TAU;put(hatG,S28,c(k),x+Math.cos(q)*.036,.0+Math.sin(q)*.036,z,.028);}put(hatG,S28,c(k===0xffd23f?0xe8743b:0xffb52e),x,0,z+.012*Math.sign(z||1),.024);}
 if(h===10){const m=put(hatG,new THREE.TorusGeometry(.17,.025,10,36),std({color:0xffe27a,emissive:0xffb52e,emissiveIntensity:.8,roughness:.3}),0,.28,0);m.rotation.x=Math.PI/2+.12;}
 const s=SHOP.s.list[+u.s.slice(1)];for(const m of[scarfM,chuteM])if(m.map)m.map.dispose();{const[k,g]=canvas(128,64);g.fillStyle=s[2];g.fillRect(0,0,128,64);g.strokeStyle='rgba(0,0,0,.14)';g.lineWidth=2;for(let x=0;x<128;x+=8){g.beginPath();g.moveTo(x,0);g.lineTo(x+4,64);g.lineTo(x+8,0);g.stroke();}g.fillStyle=s[3];g.fillRect(0,24,128,8);for(let x=4;x<128;x+=16)g.fillRect(x,40,7,7);scarfM.map=tex(k);scarfM.normalMap?.dispose();scarfM.normalMap=noRel?null:relief(k,3);scarfM.needsUpdate=true;}
 chuteM.map=stripes(s[2],s[3],8);chuteM.needsUpdate=true;{const f=SHOP.f.list[+u.f.slice(1)][2];for(const m of[furB,furH,furE,furS,furA])m.color.set(f);}
 outfit(+(u.o||'o1').slice(1));tuftH.visible=h===0&&!hood;hatG.visible=!hood;}
let hood=false;const knits={};
function knit(a,b){const k=a+b;if(knits[k])return knits[k];const[c,g]=canvas(256,256),[c2,h]=canvas(256,256);g.fillStyle=a;g.fillRect(0,0,256,256);h.fillStyle='#333';h.fillRect(0,0,256,256);
 for(let y=0;y<16;y++)for(let x=0;x<16;x++){const X=x*16+8,Y=y*16+8,p=y>5&&y<10&&((x+(y&1?2:0))%4===0||y===6||y===9);for(const[q,col]of[[g,p?b:a],[h,'#eee']]){q.save();q.translate(X,Y);for(const s of[-1,1]){q.fillStyle=col;q.beginPath();q.ellipse(s*3.7,0,3.6,9,s*-.45,0,TAU);q.fill();if(q===g){q.strokeStyle='rgba(60,20,0,.22)';q.lineWidth=1.3;q.stroke();}}q.restore();}}
 return knits[k]=std({map:tex(c),normalMap:relief(c2,2.6),roughness:1,g:[2,.3,.12,0],s:[0,.15,.75,0]});}
const freeGeo=o=>o.traverse(m=>{if(m.isMesh&&m.geometry!==S28&&m.geometry!==wheelGeo&&m.geometry!==rimGeo&&m.geometry!==hubGeo&&!kept.has(m.geometry))m.geometry.dispose();});
function outfit(o){hood=false;bellyF.visible=!o;for(const g of[wear,...sleeves]){freeGeo(g);while(g.children.length)g.remove(g.children[0]);}for(const c of head.children.filter(c=>c.userData.hood)){freeGeo(c);head.remove(c);}if(!o)return;
 const col=SHOP.o.list[o][2],knitted=o<3||o>6,coat=o===3?phys({color:col,roughness:.22,clearcoat:.8}):o===4?std({color:col,roughness:.85}):null,m=o===7?knit('#3f79c4','#ffffff'):o===8?knit('#4fae8d','#ffe08a'):o===1?knit('#e9b04c','#fff3dc'):o===2?knit('#c2486e','#ffd9e2'):coat||std({color:col,roughness:.9}),trim=o===4?std({color:0xfff6e8,roughness:1}):o===3?phys({color:0xf2b51d,roughness:.3,clearcoat:.8}):o===5?std({color:0x3a2a20,roughness:.9}):o===6?std({color:0x8ed46a,roughness:.9}):m;
 const G2=new THREE.SphereGeometry(1,32,20,0,TAU,.35,1.62);if(knitted){const u=G2.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*4,u.getY(i)*1.6);}
 put(wear,G2,m,0,.35,0,.39,.372,.37);put(wear,new THREE.TorusGeometry(.366,.045,10,36),trim,0,.2,0,1,.95,1).rotation.x=Math.PI/2;
 for(const g of sleeves){put(g,new THREE.CapsuleGeometry(.08,.11,8,18),m,0,-.075,0);put(g,new THREE.TorusGeometry(.062,.026,10,20),trim,0,-.18,0).rotation.x=Math.PI/2;}
 if(o===3||o===4){for(let i=0;i<3;i++){const y=.27+i*.085;put(wear,S28,o===3?brassM:leather,0,y,Math.sqrt(Math.max(0,1-((y-.35)/.372)**2))*.37+.008,.022,.022,.014);}for(const s of[-1,1])put(wear,G.box,trim,s*.2,.33,.325,.11,.028,.03).rotation.y=s*.62;}
 if(o===5)for(const y of[.3,.42])put(wear,new THREE.TorusGeometry(.392*Math.sqrt(1-((y-.35)/.372)**2),.022,8,36),trim,0,y,0,1,.95,1).rotation.x=Math.PI/2;
 if(o===6)put(wear,S28,trim,0,.32,.18,.24,.22,.21);
 if(!knitted){hood=o!==4;if(o===4){put(wear,new THREE.TorusGeometry(.26,.07,10,30),trim,0,.64,-.03).rotation.x=Math.PI/2+.15;return;}
  const h=new THREE.Group();h.userData.hood=1;head.add(h);const hg=new THREE.SphereGeometry(1,32,20,Math.PI*1.17,Math.PI*1.66,0,2.35);const hm=m.clone();hm.side=THREE.DoubleSide;const d=put(h,new THREE.SphereGeometry(1,34,22,0,TAU,0,1.92),hm,0,.012,-.03,.44,.405,.4);d.rotation.x=-.62;
  const rim=put(h,new THREE.TorusGeometry(1,.075,10,44),trim,0,-.055,.045,.415,.4,.4);rim.rotation.x=1.571-.62;rim.position.set(0,.012-.345*.405*Math.cos(.62)+.02,-.03+.345*.4*Math.sin(.62));
  if(o===6)for(const s of[-1,1]){put(h,S28,m,s*.17,.4,.12,.105);put(h,S28,new THREE.MeshBasicMaterial({color:0xffffff}),s*.175,.415,.175,.072,.072,.06);put(h,S28,eyeM,s*.175,.415,.215,.038,.045,.03);}
  if(o===5)for(const s of[-1,1]){const a=put(h,new THREE.CapsuleGeometry(.014,.2,4,8),trim,s*.09,.47,.05);a.rotation.z=-s*.3;put(h,S28,trim,s*.13,.6,.05,.045);}
}}
const blob=put(scene,new THREE.CircleGeometry(.42,28),new THREE.MeshBasicMaterial({color:0x1a120a,transparent:true,opacity:.35,depthWrite:false}),0,0,0);blob.rotation.x=-Math.PI/2;blob.castShadow=false;

/* ================= LEVEL BUILDER ================= */
let rollers=[],cols=[],movers=[],bumpers=[],arms=[],cheeses=[],pads=[],checks=[],crumbles=[],items=[],balloons=[],way=[],goal=null,group=null,length=0,LV=null,lvW=0,lvI=0,isDay=false,startAt=null;
const ballG=new THREE.SphereGeometry(1,28,20),shieldM=new THREE.Mesh(new THREE.SphereGeometry(1.05,32,24),new THREE.MeshPhysicalMaterial({color:0xbfeaff,transparent:true,opacity:.28,roughness:.02,clearcoat:1,depthWrite:false}));shieldM.visible=false;scene.add(shieldM);
const cheeseGeo=(()=>{const s=new THREE.Shape();s.moveTo(-.3,-.17);s.lineTo(.3,-.015);s.quadraticCurveTo(.33,0,.3,.015);s.lineTo(-.3,.17);s.quadraticCurveTo(-.335,0,-.3,-.17);const g=new THREE.ExtrudeGeometry(s,{depth:.26,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:5,curveSegments:8,steps:1});g.center();const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*1.7+.5,u.getY(i)*1.7+.5);return g;})();
const cheeseM=phys({map:(()=>{const[c,g]=canvas(256,256);fill(g,'#ffcb3a',256,256);speck(g,256,256,13,(x,y)=>{const r=rnd(9,25);for(const ox of[-256,0,256])for(const oy of[-256,0,256]){const X=x+ox,Y=y+oy,z=g.createRadialGradient(X-r*.15,Y+r*.2,r*.1,X,Y,r);z.addColorStop(0,'#a8660a');z.addColorStop(.8,'#cf8a12');z.addColorStop(.93,'#e2a01e');z.addColorStop(1,'rgba(255,214,90,.9)');g.fillStyle=z;g.beginPath();g.arc(X,Y,r,0,TAU);g.fill();}});return tex(c);})(),rel:2.4,roughness:.36,clearcoat:.55,clearcoatRoughness:.25,emissive:0x4a2c00,g:[1.4,.12,.1,0],s:[0,.5,.6,0]}),goldM=phys({color:0xffd23a,metalness:.95,roughness:.16,clearcoat:.8,emissive:0x8a5400,emissiveIntensity:1.2,g:[1.2,.1,.1,0],s:[.4,0,1,0]});
const magM=std({color:0xe03a2f,roughness:.35}),magG=new THREE.TorusGeometry(.24,.09,10,20,Math.PI),clkM=std({color:0xffffff,emissive:0x335566,roughness:.3});

for(const g of[ballG,cheeseGeo,magG])kept.add(g);
const balloonM=[],flyM=[],ringM=new THREE.MeshBasicMaterial({color:0xffd23f,transparent:true,opacity:.7,depthWrite:false});
const F=d=>[Math.round(Math.sin(d*Math.PI/2)),Math.round(Math.cos(d*Math.PI/2))];
function build(lv,world){tiles=[];tufts=[];emit=[];leafs=[];swarm=[];rollers=[];
 if(group){scene.remove(group);group.traverse(o=>{if(o.geometry&&!kept.has(o.geometry))o.geometry.dispose();if(o.isInstancedMesh)o.dispose();if(o.isMesh&&o.material&&o.material.userData.temp)o.material.dispose();});}
 LV=lv;lvW=world;setWorld(world);group=new THREE.Group();scene.add(group);const SK=SKIN[land]||{},fo=land==='forest';cols=[];movers=[];bumpers=[];arms=[];cheeses=[];pads=[];checks=[];crumbles=[];items=[];balloons=[];way=[];length=0;
 const segs=parse(lv[1]);segs.push({k:['d',13,9],it:[['GOAL']]});
 let y=0,lo=0;for(const{k}of segs){if(k[0]==='g')y+=k[2]||0;if(k[0]==='u')y+=k[2];if(k[0]==='y')y+=k[3];if(k[0]==='S')lo=Math.min(lo,y-k[2]);lo=Math.min(lo,y);}
 seaY=lo-11;const b=new Batch(true),path=[];
 const cur={x:0,y:0,z:0,d:0};let pend=0;startAt={x:0,y:0,z:2.5,d:0};
 const at=(lat,al,c=cur)=>{const[fx,fz]=F(c.d);return[c.x-fz*lat+fx*al,c.z+fx*lat+fz*al];};
 const block=(x,yt,z,w,h,len,d,o={})=>{const s=d&1,c={x,y:yt-h/2,z,hx:(s?len:w)/2,hy:h/2,hz:(s?w:len)/2,...o};cols.push(c);return c;};
 const mover=(bt,x,yy,z,w,len,o)=>{const m={g:bt.build(),x,y:yy,z,ox:0,oy:0,oz:0,vx:0,vy:0,vz:0,...o};group.add(m.g);m.g.position.set(x,yy,z);if(!m.sweep)m.g.rotation.y=cur.d*Math.PI/2;m.c=block(x,yy,z,w,o.h||.9,len,cur.d,{mv:m});m.cy=m.c.y;movers.push(m);return m;};
 const W=(lat,al,o={})=>{const[x,z]=at(lat,al);way.push({x,y:cur.y,z,j:pend,...o});pend=0;};
 const cheese=(x,yy,z,gold,mv)=>{const m=new THREE.Mesh(cheeseGeo,gold?goldM:cheeseM);m.scale.setScalar(gold?1.7:1);m.castShadow=true;m.position.set(x,yy+.68,z);group.add(m);cheeses.push({m,x,y:yy+.68,z,gold,mv,got:0,ph:x+z});};
 for(const{k,it}of segs){const[t,A,B,C2,D]=k,yaw=cur.d*Math.PI/2,[fx,fz]=F(cur.d);let len=A,w=B,slope=0,mv=null,hill=null;path.push([cur.x,cur.z]);
  if(t==='g'){cur.x+=fx*A;cur.z+=fz*A;cur.y+=B||0;pend=A;length+=A;continue;}
  if(t==='S'){const[x,z]=at(A,-4),yy=cur.y-B;b.at(mtx(x,yy,z));deck(b,5,5,{depth:yy-seaY+1});block(x,yy,z,5,.9,5,0);cheese(x,yy,z-1.2,1);lamp(b,x+2.2,yy,z+2.2);b.at(new THREE.Matrix4());spring(x,yy,z+1.2,Math.sqrt(44*(B+2.6)));continue;}
  const mid=len/2;
  if(t==='d'){const[x,z]=at(0,mid);b.at(mtx(x,cur.y,z,1,1,1,0,yaw));deck(b,w,len,{depth:cur.y-seaY+1});block(x,cur.y,z,w,.9,len,cur.d);W(0,Math.min(1,mid));W(0,len-.7);}
  if(t==='L'||t==='R'){w=len=A;const[x,z]=at(0,mid);b.at(mtx(x,cur.y,z,1,1,1,0,yaw));deck(b,A,A,{depth:cur.y-seaY+1,corner:1});block(x,cur.y,z,A,.9,A,cur.d);W(0,A/2);}
  if(t==='u'){w=C2;slope=B/len;const th=Math.atan2(B,len),L=Math.hypot(B,len),[x,z]=at(0,mid),cy=cur.y+B/2;b.at(mtx(x,cy,z,1,1,1,-th,yaw));deck(b,w,L,{thin:.3});
   const c=Math.cos(th),s=Math.sin(th),h=.25;cols.push({x:x+fx*s*h,y:cy-c*h,z:z+fz*s*h,hx:w/2,hy:h,hz:L/2,ax:[[-fz,0,fx],[-fx*s,c,-fz*s],[fx*c,s,fz*c]],r:Math.hypot(w/2,h,L/2)});W(0,.5);cur.y+=B;W(0,len-.3);cur.y-=B;}
  if(t==='x'||t==='z'||t==='y'){const full=t==='z'?len+2*C2:len+.3,bt=new Batch();deck(bt,w,len,{thin:.45});if(!land)for(const s of[-1,1])bt.add('paint',G.cyl,mtx(0,-.85,s*len*.3,.34,w*.92,.34,0,0,Math.PI/2),0xe9b44a);
   const[x,z]=at(0,full/2);const o={h:.75,sp:D};if(t==='x')Object.assign(o,{ax:[-fz,0,fx],amp:C2});if(t==='z')Object.assign(o,{ax:[fx,0,fz],amp:C2,ph:-Math.PI/2});if(t==='y')Object.assign(o,{ax:[0,1,0],amp:C2/2,ph:-Math.PI/2,lift:1});
   mv=mover(bt,x,cur.y+(t==='y'?C2/2:0),z,w,len,o);way.push({mv,x,y:cur.y,z});len=full;if(t==='y')mv.dy=C2;
   if(it.some(i=>i[0]==='l'))cheese(0,0,0,0,mv);it.length=0;}
  if(t==='n'){const c={x:0,y:cur.y,z:0,hx:0,hy:0,hz:0,hill:1,H:C2,N:D,len,w,sx:cur.x,sz:cur.z,fx,fz};b.at(mtx(cur.x,cur.y,cur.z,1,1,1,0,yaw));hills(b,w,c,cur.y-seaY+1);const[x,z]=at(0,mid);Object.assign(c,{x,z,hx:(cur.d&1?len:w)/2,hz:(cur.d&1?w:len)/2});cols.push(c);W(0,.6);W(0,len/2);way[way.length-1].y+=hillY(c,len/2);W(0,len-.5);hill=c;}
  if(t==='q'){const n=Math.round(len/2),l=len/n;for(let i=0;i<n;i++){const bt=new Batch();deck(bt,w,l-.08,{crack:1});const g=bt.build(),[x,z]=at(0,(i+.5)*l);g.position.set(x,cur.y,z);g.rotation.y=yaw;group.add(g);const cr={g,y:cur.y,t:0,s:0};cr.c=block(x,cur.y,z,w,.3,l-.02,cur.d,{cr});crumbles.push(cr);}W(0,.5);W(0,len-.4);}
  if(t==='o'){const r=A;len=r*2+.2;const[x,z]=at(0,len/2),bt=new Batch();if(land&&!fo)bigDisc(bt,r);else if(land){bt.add('rings',G.disc,mtx(0,0,0,r,r,1,-Math.PI/2));bt.add('bark',new THREE.CylinderGeometry(1,.86,1,32,1,true),mtx(0,-1.1,0,r,2.2,r),0,8,.6);bt.add('bark',G.trunk,mtx(0,-7.5,0,r*.75,11,r*.75),0,5,3);for(let i=0;i<9;i++){const a=i/9*TAU;shroom(bt,Math.cos(a)*(r-.35),0,Math.sin(a)*(r-.35),i%3?.55:.85,i&1?0xe8483a:0xf0b04a);bt.add('leaf',G.clump,mtx(Math.cos(a+.3)*r,-.5,Math.sin(a+.3)*r,.7,.4,.7),GR[i%4]);}}else{
   bt.add('wood',new THREE.CircleGeometry(1,40),mtx(0,0,0,r,r,1,-Math.PI/2),0,r,r/2);bt.add('paint',new THREE.CylinderGeometry(1,1,1,40,1,true),mtx(0,-.35,0,r,.7,r),0xb67a48);bt.add('ring',new THREE.TorusGeometry(1,.06,8,48),mtx(0,-.08,0,r,r,1,Math.PI/2),0,5,1);bt.cyl(0,-3,0,.5,5,IRON).cyl(0,.03,0,.4,.05,BRASS,'shiny');}
   const g=bt.build();g.position.set(x,cur.y,z);group.add(g);cols.push({x,y:cur.y-.35,z,hx:r,hy:.35,hz:r,cyl:r,om:B,g});W(0,len/2);W(0,len-.6);}
  if(t==='v'){for(const s of[-1,1]){const[x,z]=at(s*B,mid);b.at(mtx(x,cur.y,z,1,1,1,0,yaw));deck(b,1.3,len,{depth:cur.y-seaY+1});block(x,cur.y,z,1.3,.9,len,cur.d);}W(B,.3);W(B,len-.2);w=B*2;}
  b.at(new THREE.Matrix4());
  /* things standing on this piece */
  const Y=al=>cur.y+slope*al+(hill?hillY(hill,al):0);
  for(const[i,p,q,r,s]of it){
   if(i==='l'||i==='z')for(let n=0;n<p;n++){const al=(n+.6)*len/(p+.2);const[x,z]=at(t==='v'?(n&1?B:-B):i==='z'?(n&1?1:-1)*w*.3:0,t==='o'?len/2+2:al);cheese(x,Y(al),z);}
   if(i==='c'||i==='C'){const[x,z]=at(p,q);cheese(x,Y(q),z,i==='C');}
   if(i==='b'){const[x,z]=at(p,q),bt=new Batch();if(fo)shroom(bt,0,-.04,0,2.45);else if(SK.b)SK.b(bt);else bt.cyl(0,.1,0,.68,.2,IRON).cyl(0,.4,0,.55,.5,0xe5372b).ball(0,.62,0,.6,0xffffff,'paint',.5).cyl(0,.62,0,.64,.1,0xffc93c,'shiny');const g=bt.build();g.position.set(x,cur.y,z);group.add(g);bumpers.push({x,y:cur.y,z,g,hit:0});}
   if(i==='h'){const[x,z]=at(p,q),bt=new Batch();if(SK.h)SK.h(bt,r);else if(fo){bt.add('bark',G.trunk,mtx(0,.5,0,.42,1,.42),0,2,.4);bt.add('rings',G.disc,mtx(0,1.001,0,.27,.27,1,-Math.PI/2));bt.add('bark',G.cyl,mtx(0,.5,0,.17,r*2,.17,0,0,Math.PI/2),0,1,2);for(const e of[-1,1]){for(let j=0;j<4;j++)bt.add('paint',G.cone,mtx(e*(r-.22+j*.13),.5,0,.32-j*.055,.2,.32-j*.055,0,0,-e*Math.PI/2),j&1?0x8a5a34:0xa9713f);bt.add('leaf',G.clump,mtx(e*r*.5,.66,0,.24,.14,.2),GR[1]);}}else{bt.cyl(0,.45,0,.26,.9,IRON).ball(0,.95,0,.27,0xffc93c,'shiny');bt.add('hazard',G.cyl,mtx(0,.5,0,.15,r*2,.15,0,0,Math.PI/2),0,1,2);for(const e of[-1,1])bt.ball(e*r,.5,0,.34,0xe5372b);}const g=bt.build();g.position.set(x,cur.y,z);group.add(g);arms.push({x,y:cur.y,z,L:r,om:s,g,a:0});}
   if(i==='s'){const[x,z]=at(0,p),bt=new Batch();if(fo)hog(bt);else if(SK.s)SK.s(bt);else bt.add('hazard',G.box,mtx(0,-.5,0,1,1,.8));const m=mover(bt,x,cur.y+1.02,z,1,.8,{h:1,ax:[-fz,0,fx],amp:q,sp:r,sweep:1,hog:!!land});m.g.rotation.y=yaw;}
   if(i==='R'){const[x0,z0]=at(p,len-.5),r0=q||.8,m=put(group,ballG,MAT[SK.ball]||MAT.hazard,x0,cur.y+r0,z0,r0);rollers.push({g:m,x:x0,y:cur.y,z:z0,fx,fz,len:len-1,r:r0,sp:r||4,ph:s||0,k:0,px:x0,pz:z0});}
   if(i==='G'){const[x,z]=at(0,p),bt=new Batch(),n=Math.max(3,Math.round(w/.62));bt.box(0,-.32,0,w-.1,.13,.16,0xfff3df).box(0,-.66,0,w-.1,.13,.16,0xfff3df);for(let j=0;j<n;j++){const u=-w/2+(j+.5)*w/n,c=j&1?0xffffff:new THREE.Color(WORLDS[world].trim).getHex();bt.box(u,-.5,0,w/n*.72,.84,.24,c);bt.add('paint',G.cone4,mtx(u,-.02,0,w/n*.5,.16,.17,0,Math.PI/4),c);}const m=mover(bt,x,cur.y,z,w,.3,{h:.95,ax:[0,1,0],amp:0,sp:q,ph:r||0,sweep:1,gate:1});m.g.rotation.y=yaw;}
   if(i==='T'){const[x,z]=at(0,mid);b.at(mtx(x,cur.y,z,1,1,1,0,yaw));tunnel(b,w,len);b.at(new THREE.Matrix4());for(const s of[-1,1]){const[x,z]=at(s*(w/2+.2),mid);block(x,cur.y+3,z,.5,3,len-1,cur.d);}}
   if(i==='j'){const[x,z]=at(p,q);spring(x,cur.y,z,r||13);}
   if(i==='>'){const[x,z]=at(p,q);b.add('arrow',G.plane,mtx(x,cur.y+.03,z,1.8,2.6,1,-Math.PI/2,yaw+Math.PI,0));pads.push({x,y:cur.y,z,fx,fz,r:1.2,cd:0});}
   if(i==='e'){const[x,z]=at(p,q),g=new THREE.Group();put(g,ballG,shieldM.material,0,0,0,.42).castShadow=false;put(g,G.sph,goldM,0,0,0,.13);g.position.set(x,cur.y+.8,z);group.add(g);items.push({t:i,g,x,y:cur.y+.8,z,got:0});}
   if(i==='t'||i==='m'){const[x,z]=at(p,q),g=new THREE.Group();if(i==='m'){put(g,magG,magM,0,0,0);for(const e of[-1,1])put(g,G.box,clkM,e*.24,-.06,0,.18,.12,.18);}else{put(g,G.cyl,clkM,0,0,0,.3,.1,.3).rotation.x=Math.PI/2;put(g,G.torus,brassM,0,0,0,1.5);put(g,G.box,eyeM,0,.09,.06,.04,.2,.02);put(g,G.box,eyeM,.06,0,.06,.14,.04,.02);}g.position.set(x,cur.y+.8,z);group.add(g);items.push({t:i,g,x,y:cur.y+.8,z,got:0});}
   if(i==='k'){const[x,z]=at(0,q),e=(t==='d'?w:len)/2-.45,[mx,mz]=at(t==='d'?e:-e*(t==='R'?1:-1),t==='d'?q:len-.45);b.cyl(mx,cur.y+.45,mz,.08,.9,POST);b.add('mail',G.box,mtx(mx,cur.y+1.1,mz,.5,.5,.62,0,yaw));b.add('paint',G.cyl,mtx(mx,cur.y+1.33,mz,.25,.62,.2,Math.PI/2,yaw,0),0xd42c23);
    const f=new THREE.Group();f.position.set(mx,cur.y+1.3,mz);put(f,G.box,brassM,0,.25,0,.05,.5,.05);put(f,G.box,goldM,.14,.42,0,.28,.18,.04);f.rotation.set(1.5,yaw,0,'YXZ');group.add(f);let d=cur.d;if(t==='R')d+=3;if(t==='L')d+=1;checks.push({x,y:cur.y,z,d:d%4,f,on:0});if(WORLDS[world].night){const[lx,lz]=at(t==='d'?-e:e*(t==='R'?1:-1)*-1,t==='d'?q:.5);lamp(b,lx,cur.y,lz);}}
   if(i==='r'){const rail=(l0,a0,l1,a1)=>{const p0=at(l0,a0),p1=at(l1,a1),L=Math.hypot(p1[0]-p0[0],p1[1]-p0[1]),n=Math.max(1,Math.round(L/1.7));
     for(let i=0;i<=n;i++){const x=p0[0]+(p1[0]-p0[0])*i/n,z=p0[1]+(p1[1]-p0[1])*i/n;b.cyl(x,cur.y+.4,z,.08,.8,POST);fo?shroom(b,x,cur.y+.62,z,.7):b.ball(x,cur.y+.84,z,.1,BRASS,'shiny');
      if(i<n)for(const h of[.72,.4])for(let s=0;s<4;s++){const f=u=>[p0[0]+(p1[0]-p0[0])*(i+u)/n,cur.y+h-.2*(u-u*u)*2.4,p0[1]+(p1[1]-p0[1])*(i+u)/n],a=f(s/4),c=f((s+1)/4),v=new THREE.Vector3(c[0]-a[0],c[1]-a[1],c[2]-a[2]),l=v.length();const m=new THREE.Matrix4().compose(new THREE.Vector3((a[0]+c[0])/2,(a[1]+c[1])/2,(a[2]+c[2])/2),new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize()),new THREE.Vector3(.03,l*1.05,.03));b.add('paint',G.cyl,m,fo?0x5f9a3c:0xdcc394);}}
     cols.push({x:(p0[0]+p1[0])/2,y:cur.y+.4,z:(p0[1]+p1[1])/2,hx:Math.max(.1,Math.abs(p1[0]-p0[0])/2),hy:.4,hz:Math.max(.1,Math.abs(p1[1]-p0[1])/2)});};
    const e=w/2-.2;if(t==='d'){rail(e,.2,e,len-.2);rail(-e,.2,-e,len-.2);}else{const s=t==='R'?-1:1;rail(s*e,.2,s*e,len-.2);rail(s*e,len-.2,-s*e,len-.2);}}
   if(i==='GOAL'){const[gx,gz]=at(0,6),o=mtx(gx,cur.y,gz,1,1,1,0,yaw);b.at(o);for(const s of[-1,1]){b.add('pole',G.cyl,mtx(s*1.9,1.5,0,.14,3,.14),0,1,2);b.ball(s*1.9,3.1,0,.22,BRASS,'shiny');}b.add('goal',G.plane,mtx(0,2.75,-.07,3.7,.85,1,0,Math.PI));b.box(0,2.75,0,3.7,.8,.1,0xe03a2f);
    if(fo){const o2=b.base.clone();b.at(o2.clone().multiply(mtx(0,0,4.6,1,1,1,0,Math.PI)));b.add('paint',G.trunk,mtx(0,1.4,0,2.5,2.8,1.8),0xfff3df);b.add('cap',G.dome,mtx(0,2.45,0,3.5,2.3,2.7),0xe8483a);b.add('cap',G.sph,mtx(0,2.45,0,3.45,.28,2.65),0xffe9cf);for(const[u,v,s]of[[0,.75,.42],[1.1,.55,.34],[-1.15,.6,.36],[2.1,.5,.3],[-2.1,.45,.28],[.5,1.2,.26],[-.7,1.15,.3]]){const n=[Math.sin(u)*Math.cos(v),Math.sin(v),Math.cos(u)*Math.cos(v)];b.add('paint',G.sph,mtx(n[0]*3.5,2.45+n[1]*2.3,n[2]*2.7,s,s*.9,s),0xffffff);}
     b.box(0,.7,1.68,.95,1.4,.12,0x6d3f22).box(0,.68,1.74,.78,1.25,.08,0xa0683a).ball(.25,.7,1.8,.05,BRASS,'shiny');for(const s of[-1,1]){b.add('paint',G.cyl,mtx(s*1.25,1.25,1.5,.36,.1,.36,Math.PI/2),0xffffff);b.add('glow',G.cyl,mtx(s*1.25,1.25,1.53,.28,.1,.28,Math.PI/2));}b.add('sign',G.plane,mtx(0,1.98,1.86,2.5,.62,1));b.cyl(1.7,4.3,-.3,.22,1.3,0xa8a095);b.at(o2);for(const s of[-1,1])bunny(b,s*2.5,0,1.9,Math.PI+s*.5,s>0?0xe8c9a0:0xf7efe2);}
    else house(b,0,0,4.6,Math.PI,4.4,2.6,2.4,land?THEME[land].wall:0xfff1d6,land?THEME[land].roof:new THREE.Color(WORLDS[world].trim).getHex(),1);for(const s of[-1,1]){lamp(b,s*3.6,0,2);b.box(s*3.1,.3,4.2,.7,.6,.7,0xc98d4f).box(s*3.1,.8,4.2,.5,.4,.5,0xd9a060);}b.at(new THREE.Matrix4());
    const[hx,hz]=at(0,10.6);block(hx,cur.y+2.6,hz,4.4,2.6,2.4,cur.d);const ring=put(group,new THREE.RingGeometry(1.15,1.5,48),ringM,gx,cur.y+.03,gz);ring.rotation.x=-Math.PI/2;ring.castShadow=false;goal={x:gx,y:cur.y,z:gz,ring};way.pop();way.push({x:gx,y:cur.y,z:gz,j:0});}
  }
  if(t==='L'||t==='R'){const[x,z]=at(0,len/2);cur.d=(cur.d+(t==='R'?3:1))%4;const[nx,nz]=F(cur.d);cur.x=x+nx*len/2;cur.z=z+nz*len/2;W(0,-.7);}
  else{cur.x+=fx*len;cur.z+=fz*len;cur.y+=t==='u'?B:t==='y'?C2:0;}
  length+=len;}
 function spring(x,yy,z,pw){pw*=Math.sqrt(WORLDS[world].g||1);const bt=new Batch();if(SK.j)SK.j(bt);else if(fo){bt.cyl(0,.1,0,.3,.24,0xfff3df);bt.add('cap',G.dome,mtx(0,.12,0,.92,.3,.92),0x4aa7e0);for(let i=0;i<7;i++){const a=i/6*TAU,q=i<6?.6:0;bt.ball(Math.cos(a)*q,i<6?.33:.41,Math.sin(a)*q,.12,0xffffff,'paint',.4);}}else bt.cyl(0,.04,0,.72,.08,IRON).cyl(0,.14,0,.6,.14,0x2fae6a).cyl(0,.22,0,.42,.04,0xffffff);const g=bt.build();g.position.set(x,yy,z);group.add(g);pads.push({x,y:yy,z,r:.8,pw,g,cd:0});}
 for(const s of[-1,1])lamp(b,s*2.6,0,.4);
 /* scenery well away from the route */
 const xs=path.map(p=>p[0]),zs=path.map(p=>p[1]),bx=[Math.min(...xs),Math.max(...xs)],bz=[Math.min(...zs),Math.max(...zs)],used=[];
 const beside=e=>{const p=path[Math.floor(Math.random()*path.length)];return[p[0]+rnd(-e,e),p[1]+rnd(-e,e)];},spot=(gap,ext)=>{for(let t=0;t<60;t++){const[x,z]=beside(ext);if(path.every(p=>Math.hypot(p[0]-x,p[1]-z)>gap)&&used.every(p=>Math.hypot(p[0]-x,p[1]-z)>16)){used.push([x,z]);return[x,z];}}return null;};
 if(fo)forest();else if(land)props();else{
 const sc=new Batch(true),walls=[0xfff1d6,0xf7d9b8,0xd6e8f2,0xf4c9c0],roofs=[0xd0492f,0x2f6f9f,0x3c8d5a,0xc77a24];
 for(let i=0;i<length/15;i++){const p=spot(21,60);if(!p)break;const r=rnd(4,8),yy=rnd(seaY+5,seaY+15);sc.at(mtx(p[0],yy,p[1],1,1,1,0,rnd(0,6)));
  {const s=isles[i%3];sc.add('rockV',s.side,mtx(0,-.02,0,r,r*.78,r),0xa58d7a,2,1.4);sc.add('grass',s.top,mtx(0,0,0,r,1,r),0xffffff,r*.35,r*.35);}
  if(i%4===3){sc.cyl(0,3.6,0,1,6,0xfffaf0).cyl(0,2.6,0,1.03,1,0xe03a2f).cyl(0,5,0,1.03,1,0xe03a2f).cyl(0,6.7,0,1.25,.2,IRON).cyl(0,7.3,0,.7,1.1,0,'glow');sc.add('paint',G.cone,mtx(0,8.3,0,1.1,1,1.1),0xe03a2f);}
  else house(sc,0,.45,0,rnd(0,6),rnd(2.4,3.4),rnd(1.9,2.6),2.4,walls[i%4],roofs[(i*3)%4]);
  for(let j=0;j<5;j++){const a=rnd(0,6.28),q=r*rnd(.6,.8),x=Math.cos(a)*q,z=Math.sin(a)*q,h=rnd(1,1.7);sc.cyl(x,.5+h*.3,z,.13,h*.9,POST);if(j&1)crown(sc,x,.7+h,z,h*.62,h*.6,h*.62,0x74ad42,16,h*.62,.82);else for(let u=0;u<4;u++)sc.add('leaf',skirtG,mtx(x,.75+h*(.38+u*.32),z,h*(.64-u*.13),h*.62,h*(.64-u*.13),0,u),0x4f9a5c);}}
 sc.at(new THREE.Matrix4());group.add(sc.build(false));plantLeaves(group);
 const bc=[['#e03a2f','#fff8ea'],['#2b6ea3','#ffd75e'],['#3f9b45','#fff8ea'],['#f0893a','#fff8ea'],['#7447b8','#ffc4ec']];
 for(let i=0;i<length/45;i++){const p=spot(16,48);if(!p)break;const g=new THREE.Group();put(g,S28,balloonM[i%5]||=std({map:stripes(...bc[i%5],10),roughness:.6}),0,4,0,3,3.5,3);const bt=new Batch();bt.cyl(0,-.7,0,.65,.8,0xa86a38).cyl(0,-.28,0,.7,.1,DARK);for(const x of[-.5,.5])for(const z of[-.5,.5])bt.cyl(x,.4,z,.03,1.8,IRON);g.add(bt.build(false));const yy=rnd(4,16);g.position.set(p[0],yy,p[1]);group.add(g);balloons.push({g,y:yy,ph:rnd(0,6)});}}
 function props(){const sc=new Batch(true),got=[],gap=(x,z)=>{let d=1e9;for(const c of cols){const a=c.mv?c.mv.amp:0;d=Math.min(d,Math.hypot(Math.max(0,Math.abs(x-c.x)-c.hx-a),Math.max(0,Math.abs(z-c.z)-c.hz-a)));}return d;};
  const N=length*.36;for(let i=0;i<N*9&&got.length<N;i++){const[x,z]=beside(i%9<5?18:46),d=gap(x,z);if(d<6.4||got.some(q=>Math.hypot(q[0]-x,q[1]-z)<(d<17?5.6:8)))continue;PROPS[land](sc,x,z,seaY-.6,got.length,lo);got.push([x,z]);}
  group.add(sc.build());
  if(land==='cloud'){const a=rnd(0,TAU),cx=(bx[0]+bx[1])/2,cz=(bz[0]+bz[1])/2;const m=new Batch();m.add('moonT',new THREE.TorusGeometry(7,2.3,16,40,Math.PI*1.25),mtx(cx+30,24,bz[1]+44,1,1,.7,0,Math.PI,.9));group.add(m.build(false));}
  if(land==='garden'){for(let i=0;i<length/20;i++){const q=path[(i*3+1)%path.length],g=new THREE.Group(),m=flyM[i%4]||=std({color:[0xff9b3d,0x6fb7ff,0xffe05c,0xff8fc0][i%4],side:THREE.DoubleSide,roughness:.6});for(const s of[-1,1]){const w=new THREE.Group();put(w,G.disc,m,s*.13,0,.06,.13,.11,1).rotation.x=-Math.PI/2;put(w,G.disc,m,s*.1,0,-.09,.09,.08,1).rotation.x=-Math.PI/2;g.add(w);}put(g,G.sph,eyeM,0,0,0,.02,.02,.12);group.add(g);swarm.push({g,x:q[0]+rnd(-3,3),z:q[1]+rnd(-2,8),y:way[0].y+rnd(1.2,2.6),ph:rnd(0,9)});}}
  plantTufts(group);plantLeaves(group);}
 function forest(){const sc=new Batch(true),gap=(x,z)=>{let d=1e9;for(const c of cols){const a=c.mv?c.mv.amp:0;d=Math.min(d,Math.hypot(Math.max(0,Math.abs(x-c.x)-c.hx-a),Math.max(0,Math.abs(z-c.z)-c.hz-a)));}return d;},got=[];
  const N=length*.38;for(let i=0;i<N*9&&got.length<N;i++){const[x,z]=beside(i%9<5?16:44),d=gap(x,z);if(d<5.2||got.some(q=>Math.hypot(q[0]-x,q[1]-z)<(d<16?4.6:7)))continue;got.push([x,z]);const h=rnd(17,25)-lo*.5;i%5===4?pine(sc,x,z,seaY-1,h*.7):tree(sc,x,z,seaY-1,h,rnd(.75,1.35));}
  for(let i=0;i<length*.4;i++){const[x,z]=beside(28);if(gap(x,z)<3)continue;const s=rnd(1.2,3);sc.add('leaf',G.clump,mtx(x,seaY+s*.3,z,s*1.3,s,s*1.3,0,i),GR[i%4]);}
  for(let i=0,n=0;i<300&&n<length/13;i++){const q=path[Math.floor(rnd(0,path.length))],x=q[0]+rnd(-14,14),z=q[1]+rnd(-14,14);if(gap(x,z)<1.5)continue;n++;for(const r of[0,Math.PI/2]){const m=new THREE.Matrix4().compose(new THREE.Vector3(x,4,z),new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),sunDir).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),r)),new THREE.Vector3(rnd(1.6,3.4),26,1));sc.add('ray',G.plane,m);}}
  group.add(sc.build());
  for(let i=0;i<length/18;i++){const q=path[(i*3+1)%path.length],g=new THREE.Group(),m=flyM[i%4]||=std({color:[0xff9b3d,0x6fb7ff,0xffe05c,0xff8fc0][i%4],side:THREE.DoubleSide,roughness:.6});for(const s of[-1,1]){const w=new THREE.Group();put(w,G.disc,m,s*.13,0,.06,.13,.11,1).rotation.x=-Math.PI/2;put(w,G.disc,m,s*.1,0,-.09,.09,.08,1).rotation.x=-Math.PI/2;g.add(w);}put(g,G.sph,eyeM,0,0,0,.02,.02,.12);g.scale.setScalar(.7);group.add(g);swarm.push({g,x:q[0]+rnd(-3,3),z:q[1]+rnd(-2,8),y:way[0].y+rnd(1.2,2.6),ph:rnd(0,9)});}
  for(let i=0;i<cols.length;i++){const c=cols[i];if(c.mv||c.ax||c.cyl||c.hill||c.cr||Math.min(c.hx,c.hz)<2.4||i%2)continue;bunny(b,c.x+(c.hx-.55)*(i&2?1:-1),c.y+c.hy,c.z+(c.hz-1)*(i&4?1:-1),rnd(0,6),[0xf7efe2,0xd9b48a,0xb9a08a][i%3]);}
  plantTufts(group);plantLeaves(group);}
 b.at(new THREE.Matrix4());group.add(b.build());return{path};}
