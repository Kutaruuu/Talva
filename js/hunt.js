// 凱門怪 against a shotgun: legs come off one at a time, bodies burst.
import {SP2,BUGS} from './beasts.js';
import {play} from './sfx.js';
import {sdf} from './mine.js';
import {prey} from './prey.js';
const J=0x7a22b8,J2=0x5a1690,SH=[0x3c4a38,0x2c3028],R=Math.random;
// closest distance between a ray and a short segment: [distance, how far along the ray]
export function raySeg(o,d,a,b){const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],wx=o[0]-a[0],wy=o[1]-a[1],wz=o[2]-a[2],B=d[0]*ux+d[1]*uy+d[2]*uz,C=ux*ux+uy*uy+uz*uz,D=d[0]*wx+d[1]*wy+d[2]*wz,E=ux*wx+uy*wy+uz*wz,den=C-B*B;let t=den<1e-6?0:(E-B*D)/den;t=t<0?0:t>1?1:t;const s=Math.max(0,(a[0]+ux*t-o[0])*d[0]+(a[1]+uy*t-o[1])*d[1]+(a[2]+uz*t-o[2])*d[2]);return[Math.hypot(o[0]+d[0]*s-a[0]-ux*t,o[1]+d[1]*s-a[1]-uy*t,o[2]+d[2]*s-a[2]-uz*t),s]}
const HPS=p=>95*p.s**1.9*(p.k=='lord'?3.4:p.k=='king'?2:1);
const LEG=[.34,.34,-.05,-.05,-.46,-.46];
export function hunt(SP,gore,env){const PR=prey({...Object.fromEntries(Object.entries(SP).filter(([k])=>k!='golem'))},gore);const all=()=>[...SP.bug.list,...SP.king.list,...SP.lord.list];
 const world=(p,x,y,z)=>{const c=Math.cos(p.a),s=Math.sin(p.a),k=p.s;return[p.x+(x*c-z*s)*k,p.y+y*k,p.z+(x*s+z*c)*k]};
 function leg(p,i,d){p.mask|=1<<i;const w=world(p,LEG[i],.8,(i%2?-1:1)*.8);gore.part('leg',...w,d[0]*3+(R()-.5)*3,2.5+R()*2,d[2]*3+(R()-.5)*3,SH[1],p.s*1.15,J);gore.splash(...w,d[0],.4,d[2],J,9,3.4);play('squish',.6)}
 function die(p,d,f){const K=p.k!='bug',c=world(p,0,.8,0),n=K?5:1;p.dead=K?200:38+R()*30;p.hunt=0;for(let i=0;i<3*n;i++)gore.part('shell',c[0]+(R()-.5)*p.s,c[1]+R()*.4,c[2]+(R()-.5)*p.s,d[0]*f*(2+R()*4)+(R()-.5)*5,2.5+R()*4.5,d[2]*f*(2+R()*4)+(R()-.5)*5,p.c,p.s*(.75+R()*.4),J);
  for(let i=0;i<6;i++)if(!(p.mask>>i&1)){const w=world(p,LEG[i],.7,(i%2?-1:1)*.7);gore.part('leg',...w,d[0]*f*3+(R()-.5)*6,2+R()*4,d[2]*f*3+(R()-.5)*6,SH[1],p.s*1.1,J)}for(const s of[-1,1])gore.part('scythe',...world(p,1.1,.8,s*.35),d[0]*f*4+(R()-.5)*4,3+R()*3,d[2]*f*4+(R()-.5)*4,0x2c3028,p.s,J);
  for(let i=0;i<8*n;i++)gore.part('chunk',c[0],c[1],c[2],d[0]*f*4+(R()-.5)*8,2+R()*5,d[2]*f*4+(R()-.5)*8,i%2?J:0x9a5ac8,p.s*(.6+R()*.9),J);gore.splash(...c,d[0]*.8,.5,d[2]*.8,J,K?120:46,K?11:7.5);gore.stain(c[0],p.y,c[2],J2,p.s*1.5);for(let i=0;i<4*n;i++){const a=R()*6.28,r=p.s*(.6+R()*1.8);gore.stain(c[0]+d[0]*1.4+Math.cos(a)*r,p.y,c[2]+d[2]*1.4+Math.sin(a)*r,i%2?J:J2,p.s*(.3+R()*.6))}play('squish',1);if(K){play('roar',.8);if(p.k=='lord')for(let i=0;i<14;i++)gore.part('chunk',c[0],c[1]+1,c[2],(R()-.5)*12,4+R()*7,(R()-.5)*12,i%2?0xff7a2a:0xffd070,p.s*(.5+R()*.7),0xff5a1e);{const n=SP.lord.list.filter(q=>!q.dead).length;env.say?.(p.k=='lord'?(n?'凱門倒下了，礦坑深處還有'+n+'隻':'最後一隻凱門倒下了'):'首領倒下了！')}}}
 return{shot(o,dir,s){const near=all().filter(p=>!p.dead&&Math.hypot(p.x-o[0],p.z-o[2])<s.range+4),hurt=new Map(),AN=PR.near(o[0],o[2],s.range).filter(([p])=>p.cv);let hits=0;
   for(let i=0;i<s.pel;i++){const a=R()*6.28,q=Math.sqrt(R())*s.spread,u=[dir[0]+(R()-.5)*q*2,dir[1]+Math.sin(a)*q,dir[2]+(R()-.5)*q*2],l=Math.hypot(...u);u[0]/=l;u[1]/=l;u[2]/=l;let max=s.range;for(let t=.6;t<s.range;t+=.5)if(sdf(o[0]+u[0]*t,o[1]+u[1]*t,o[2]+u[2]*t)>0){max=t;break}
    const got=new Set();let pw=1,wall=true;for(let g=0;g<(s.prc||1);g++){let b=null,bd=max;for(const p of near){if(got.has(p))continue;const k=p.s;if(Math.hypot(p.x-o[0]-u[0]*bd*.5,p.y-o[1]-u[1]*bd*.5,p.z-o[2]-u[2]*bd*.5)>bd*.5+2.4*k)continue;const t=(x0,y0,z0,x1,y1,z1,r)=>{const h=raySeg(o,u,world(p,x0,y0,z0),world(p,x1,y1,z1));return h[0]<r*k?h[1]:1e9};let h=t(.95,.75,0,.7,.75,0,.3);if(h<bd){bd=h;b=[p,'h']}h=t(.35,.75,0,-.7,.72,0,.46);if(h<bd-.05){bd=h;b=[p,'b']}
      for(let j=0;j<6;j++){if(p.mask>>j&1)continue;const z=j%2?-1:1,x=LEG[j];h=Math.min(t(x,.72,z*.42,x+.08,1.02,z*.78,.13),t(x+.08,1.02,z*.78,x+.06,0,z*1.2,.13));if(h<bd-.03){bd=h;b=[p,j]}}}
     if(!g){const an=PR.hit(AN,o,u,b?bd:max);if(an){PR.hurt(an[1],an[2],s.dmg,u,[o[0]+u[0]*an[0],o[1]+u[1]*an[0],o[2]+u[2]*an[0]]);hits++}}
     if(!b)break;if(g==(s.prc||1)-1)wall=false;hits++;const p=b[0],F=s.fall||[14,30],f=(bd>F[0]?Math.max(.12,1-(bd-F[0])/F[1]):1)*pw,w=[o[0]+u[0]*bd,o[1]+u[1]*bd,o[2]+u[2]*bd];got.add(p);pw*=.8;gore.splash(...w,-u[0]*.5,.4,-u[2]*.5,J,3,2.6);
     if(typeof b[1]=='number'){p.lh=p.lh||[];p.lh[b[1]]=(p.lh[b[1]]||0)+s.dmg*f/p.s;if(p.lh[b[1]]>26&&!(p.mask>>b[1]&1))leg(p,b[1],u);p.hp=(p.hp??HPS(p))-s.dmg*f*.14}else p.hp=(p.hp??HPS(p))-s.dmg*f*(b[1]=='h'?1.8:1);hurt.set(p,(hurt.get(p)||0)+f)}
    if(i<7)gore.trail(o[0]+u[0]*1.2,o[1]+u[1]*1.2-.08,o[2]+u[2]*1.2,...u,Math.max(1,Math.min(max,s.range)-1));if(wall&&max<s.range)gore.puff(o[0]+u[0]*(max-.15),o[1]+u[1]*(max-.15),o[2]+u[2]*(max-.15),0x7a7466,.16,1,1,.6,.5)}
   for(const[p,n]of hurt){p.kx=(p.kx||0)+dir[0]*n*.9/p.s;p.kz=(p.kz||0)+dir[2]*n*.9/p.s;p.hunt=1;if(p.hp<=0)die(p,dir,Math.min(1.6,.4+n*.12))}return hits},
  reset(){for(const p of all()){p.dead=0;p.mask=0;p.hp=undefined;p.lh=null;p.x=p.cx;p.z=p.cz}}}}
