const fs=require('fs');
const seeds=fs.existsSync(''+__dirname+'/seeds.json')?JSON.parse(fs.readFileSync(''+__dirname+'/seeds.json')):{};
const old=new Function(fs.readFileSync(''+__dirname+'/first-levels.js','utf8')+';return LEVELS')();
const oldTips=['roll','jump','glide','bump','ramp', 'hill','spring','log','raft','sweep', 'raft','narrow','lift','twin','narrow', 'tidy','crumble','disc','arm','long', 'narrow','lift','disc','crumble','tidy'];
const f=n=>String(+n.toFixed(2)).replace(/^(-?)0\./,'$1.');
function gen(i,seed,ext){const p=i/99,w=Math.floor(i/10),j=i%10;let s=seed;const r=()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
 const R=(a,b)=>a+r()*(b-a),pick=a=>a[Math.floor(r()*a.length)],sg=()=>r()<.5?-1:1,land=![0,2,4,7].includes(w);
 const W=b=>f(Math.max(3.4,b*(1-.24*p))),nw=()=>f(2.8-1.15*p+R(-.1,.1)),sp=(a,b)=>f(a+(b-a)*p+R(-.05,.05));let y=0,secret=0;
 const rest=(l=6)=>`d${l},${W(5.6)}`;
 const C={ // each piece ends on solid ground
  plain:()=>`d${f(R(8,11))},${W(6)} l3`,
  bend:()=>`d${f(R(9,12))},${W(7)} r l3`,
  narrow:()=>`d${f(10+5*p)},${nw()} l3;${rest(5)}`,
  gap:()=>`g${f(2.6+2.4*p)};${rest(7)} l2`,
  gaps:()=>`g${f(2.6+2*p)};d4,${W(4.8)} l1;g${f(2.8+2*p)};${rest(7)} l1`,
  hop:()=>`g${f(2.6+1.6*p)};d3.6,${W(4.4)} l1;g${f(2.8+1.6*p)};d3.6,${W(4.4)} l1;g${f(2.8+1.8*p)};${rest(7)} l1`,
  drop:()=>{y-=2;return`g${f(6+3*p)},-2;${rest(8)} l2`;},
  bump:()=>{const n=Math.round(2+3*p),l=6+n*3.4;let o=`d${f(l)},8 r`;for(let k=0;k<n;k++){const z=f(4+k*3.4);o+=k&1?` b0,${z}`:` b-${f(R(1.9,2.5))},${z} b${f(R(1.9,2.5))},${z}`;}return o+' z4';},
  arm:()=>`d11,${f(8-1.2*p)} h0,5.5,2.4,${f(sg()*(1.2+.85*p))} z3`,
  arms:()=>`d18,8 h-1.6,5,2,${sp(1.3,2)} h1.6,13,2,-${sp(1.3,2)} z4`,
  sweep:()=>`d10,${W(5.8)} s5,1.6,${sp(1.3,2.2)} l2`,
  sweeps:()=>`d15,${W(6)} s4.5,1.6,${sp(1.3,2.1)} s10.5,1.6,${sp(1.5,2.4)} l3`,
  raft:()=>`x5,${f(4-.6*p)},2.6,${sp(.95,1.45)} l1;${rest()} l1`,
  ferry:()=>`z4,4,4,${sp(.8,1.15)} l1;${rest()} l1`,
  lift:()=>{y+=3;return`y5,4,3,${sp(.95,1.35)} l1;${rest(7)} l1`;},
  crumble:()=>`q${2*Math.round(4+2*p)},${f(3.1-.8*p)} l3;${rest(5)}`,
  crumbles:()=>`q8,${f(3-.7*p)} l2;g${f(2.4+1.2*p)};q8,${f(3-.7*p)} l2;${rest(6)}`,
  disc:()=>`o${f(4-.5*p)},${f(sg()*(.95+.55*p))} l1;${rest(5)} l1`,
  discs:()=>{const v=.95+.5*p;return`o3.8,${f(v)} l1;o3.8,${f(-v)} l1;${rest(6)}`;},
  twin:()=>`v${f(10+3*p)},${f(1.7)} l3;${rest(6)}`,
  ramp:()=>{y+=1;return`u8,2,${W(4.8)} l2;${rest(6)} >0,3;g${f(6.5+1.5*p)},-1;${rest(8)} l1`;},
  spring:()=>{y+=3;return`d7,${W(5.6)} j0,5,16;g2,3;${rest(8)} l2`;},
  dive:()=>{y-=3;return`g${f(8+2*p)},-3;${rest(9)} l2`;},
  hills:()=>`n${pick([12,14])},${W(6.2)},${f(.7+.2*p)},2 l4;${rest(5)}`,
  tunnel:()=>`d13,5 T l3;${rest(5)}`,
  tunnelS:()=>`d13,5 T s6.5,1.3,${sp(1.3,1.9)} l3;${rest(5)}`,
  roll1:()=>`d15,${f(6.8-.6*p)} R${f(sg()*1.4)},.8,${sp(3.6,5.6)},0 l3`,
  roll2:()=>`d17,${f(7-.6*p)} R-1.5,.8,${sp(3.6,5.4)},0 R1.5,.8,${sp(3.6,5.4)},.5 l3`,
  gate:()=>`d11,${W(5.8)} G5.5,${sp(1.1,1.6)} l2`,
  gates:()=>`d17,${W(5.8)} G5,${sp(1.1,1.5)} G11.5,${sp(1.1,1.5)},1.6 l3`,
  rollgate:()=>`d18,${f(7-.6*p)} R0,.8,${sp(3.4,4.8)},.2 G12,${sp(1.1,1.5)} l3`,
 };
 const POOL=[ // focus of levels 6-10 (or 1-10 in the newer worlds), then the usual mix of that world
  [['gaps','sweep','bump','drop','ramp'],['plain','gap','narrow','bump','drop','ramp','spring']],
  [['roll1','hills','tunnelS','crumble','spring'],['hills','tunnel','gap','sweep','raft','bump','narrow','spring']],
  [['raft','gaps','lift','narrow','twin'],['narrow','raft','lift','twin','gap','drop','arm','ferry']],
  [['roll1','bump','disc','spring','roll2','hills','sweep','tunnel','discs','rollgate'],['roll1','roll2','bump','disc','sweep','spring','hills','gap','tunnel','raft']],
  [['crumbles','arms','discs','ferry','sweeps'],['crumble','disc','arm','narrow','sweep','gap','raft','drop']],
  [['gate','twin','hills','gates','roll2','ferry','arm','hop','sweeps','rollgate'],['gate','hills','twin','roll1','disc','arm','lift','narrow','hop','sweep']],
  [['roll2','narrow','sweeps','raft','crumble','tunnelS','gates','hop','arms','rollgate'],['roll2','narrow','sweep','raft','gate','crumble','hills','drop','tunnelS']],
  [['roll2','gates','arms','crumbles','hop'],['narrow','twin','crumble','arm','lift','ferry','gate','disc','drop','roll1']],
  [['hop','lift','dive','twin','discs','roll2','crumbles','ferry','gates','hop'],['hop','gaps','twin','lift','dive','disc','crumble','raft','spring','sweep','gate']],
  [['arms','roll2','crumbles','gates','tunnelS','hop','discs','rollgate','sweeps','twin'],['arms','roll2','crumbles','gates','sweeps','narrow','discs','hop','tunnelS','rollgate','twin','raft']]][w];
 const fi=POOL[0].length===5?j-5:j,focus=POOL[0][fi]||POOL[0][0],goalN=i===99?32:14+14*p,n=Math.round(ext?goalN-ext.n:goalN),every=p<.55?3:p<.9?3:4;
 const START=[['plain','plain','narrow','bend'],['plain','gap','narrow','gaps','bend'],['drop','gap','plain','gaps','narrow'],['bump','plain','gap','drop','narrow'],['ramp','spring','bump','drop','gaps','narrow']];if(i<5)POOL[1]=START[i];
 let list=[];let last='',before='';
 for(let k=0;k<n;k++){let c=k%6===1&&i>=5?focus:null;for(let t=0;!c||((c===last||c===before)&&t<20);t++)c=pick(POOL[1]);if(y>=6&&['lift','spring','ramp'].includes(c))c='dive';if(y<=-6&&['drop','dive'].includes(c))c=pick(['lift','spring']);list.push(C[c]());before=last;last=c;}
 let out=ext?[]:['d12,'+W(6.8)+' l1'],turn=ext?ext.turn:r()<.5?'R':'L',since=ext?1:0;const extras=['e','t','m','e','t','m'];
 list.forEach((c,k)=>{out.push(...c.split(';'));since++;
  if(since===every&&k<n-1){since=0;if(secret<1+n/14&&k>=2+secret*9&&r()<.75&&/^d/.test(out[out.length-1])&&+out[out.length-1].match(/^d([\d.]+)/)[1]>=5){secret++;out.push(`S${turn==='R'?-7:7},4`);}
   out.push(`${turn}7 l1 k0,3.5`);turn=turn==='R'?'L':'R';
   if(extras.length&&r()<.85){const x=extras.splice(Math.floor(r()*extras.length),1)[0];out.push(`d6,${W(5.8)} ${x}0,3`);}}
 });
 out.push('d6,6 l1');if(ext)return out.join(';');
 const TIP={plain:'roll',gaps:'hop',gap:'jump',bump:'bump',drop:'glide',ramp:'ramp',spring:'spring',dive:'glide',hills:'hill',tunnel:'log',tunnelS:'log',raft:'raft',ferry:'raft',lift:'lift',narrow:'narrow',twin:'twin',arm:'arm',arms:'arm',crumble:'crumble',crumbles:'crumble',disc:'disc',discs:'disc',sweep:'sweep',sweeps:'sweep',roll1:'roller',roll2:'roller',gate:'gate',gates:'gate',rollgate:'gate',hop:'hop'};
 let tip=i===99?'final':TIP[focus];if(j===9&&i<99)tip='long';else if(secret&&(i%10===6||i%10===3)&&i>20)tip='secret';
 return[tip,out.join(';')];}
/* earlier levels keep their shape, a little faster and narrower the later they sit */
function tune(src,i){const p=i/99,k=Math.max(0,p-.08);return src.split(';').map(s=>{let[t,...it]=s.trim().split(/\s+/);const m=t.match(/^([a-zA-Z])(.*)$/),a=m[2].split(',').map(Number);if(m[1]==='d'&&a[1]>=3.2)a[1]=Math.max(3.4,+(a[1]*(1-.18*k)).toFixed(2));if('xzy'.includes(m[1]))a[3]=+(a[3]*(1+.35*k)).toFixed(2);if(m[1]==='o')a[1]=+(a[1]*(1+.35*k)).toFixed(2);
 it=it.map(q=>{const h=q.match(/^([hs])(.*)$/);if(!h)return q;const v=h[2].split(',').map(Number);v[v.length-1]=+(v[v.length-1]*(1+.35*k)).toFixed(2);return h[1]+v.join(',');});return[m[1]+a.join(','),...it].join(' ');}).join(';');}
const L=[];const slot=[0,1,2,4,7];
for(let i=0;i<100;i++){const w=slot.indexOf(Math.floor(i/10));if(w>=0&&i%10<5){const o=old[w*5+i%10];let s=tune(o[2],i);{const segs=s.split(';').map(x=>x.split(' ')[0]),n=segs.filter(x=>!/^(g|S|R|L)/.test(x)).length*.72,t=segs.filter(x=>/^[RL]/.test(x)).pop();s+=';'+gen(i,(seeds[i]||0)*1000+i*77+5,{n,turn:t&&t[0]==='R'?'L':'R'});}L.push([oldTips[w*5+i%10],s]);}else L.push(gen(i,(seeds[i]||0)*1000+i*77+5));}
module.exports=L;
let s='\n/* Levels: [tip, pieces]. Ten per world, each a little longer, narrower and faster than the last. */\nconst LEVELS=[\n';L.forEach((l,i)=>{if(i%10===0)s+=`/* ${i+1}-${i+10} */\n`;s+=` ['${l[0]}','${l[1]}'],\n`;});
fs.writeFileSync(''+__dirname+'/../src/04-levels.js',s+'];\n');console.log('levels',L.length,s.length);
