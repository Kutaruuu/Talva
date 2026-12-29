// How animals and people spend their time. Animals live in herds: they graze together, walk on together, go down to the water, lie down at noon and at night,
// run from what hunts them, and never stand inside each other. People have errands: they sit on benches, draw water, meet, play, go into the tavern and come out again
import {hy,sea,push,blocked,onRoad,G} from './core.js';
import {ALL,sound,MODE} from './acts.js';
import {riverAt,ground} from './rivers.js';
import {HALLS} from './inns.js';
const R=Math.random,TAU=6.28319,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
// ---- who stands where, by squares of four metres. Written this frame, read the next
let now9=new Map(),last9=new Map();const K=(x,z)=>Math.floor(x/4)*65536+Math.floor(z/4);
export const flip=()=>{const m=last9;last9=now9;m.clear();now9=m};export const enter=p=>{const k=K(p.x,p.z),L=now9.get(k);L?L.push(p):now9.set(k,[p])};
const wide=(p,S)=>Math.max(.16,(S[p.k]?.L||.5)*.52*p.s);
// ---- herds
const HD=new Map(),PREY={wolf:['deer','sheep','rabbit','boar','stag','goat'],fox:['rabbit','hen'],cat:['frog','squirrel'],bear:[]};let hour=12;
const pack=(p,s)=>{if(p.hd)return p.hd;const k=p.k+Math.round(p.cx)+','+Math.round(p.cz);let h=HD.get(k);if(!h){h={L:[],hx:p.cx,hz:p.cz,gx:p.cx,gz:p.cz,x:p.x,z:p.z,m:'graze',w:R()*30,t:-1,sc:0,k:p.k};HD.set(k,h);for(const q of s.list)if(!q.cv&&q.ct===undefined&&Math.abs(q.cx-p.cx)<1&&Math.abs(q.cz-p.cz)<1){h.L.push(q);q.hd=h}}return p.hd=h};
const okAt=(s,x,z)=>{const e=sea(x,z);return s.water?e<-2&&e>-22&&hy(x,z)<-.7:s.mang||s.beach||s.shore||s.snowshore?e>.6&&e<30:e>5&&!blocked(x,z,.8)&&!onRoad(x,z,1)};
function lead(h,s,t,d,S){if(h.t==t)return;h.t=t;let x=0,z=0,n=0,ax=0,az=0;for(const q of h.L)if(!(q.dead>0)&&q.D<9e4){x+=q.x;z+=q.z;ax+=Math.cos(q.a);az+=Math.sin(q.a);n++}if(n){h.x=x/n;h.z=z/n;h.al=Math.atan2(az,ax);h.n=n}h.sc-=d;h.w-=d;const town=s.town||s.pet,rg=town?16:s.L>.6?120:60;
 if(h.m=='move'&&(Math.hypot(h.x-h.gx,h.z-h.gz)<4+h.n*.5||h.w<-50)){h.m=h.dr?'drink':'graze';h.dr=0;h.w=18+R()*40}
 if(h.w<0&&h.m!='move'){h.pr=null;const night=hour>21.4||hour<5,noon=hour>11.8&&hour<13.8;
  if((night&&R()<.85||noon&&R()<.4)&&!s.water&&h.k!='wolf'&&h.k!='fox'){h.m='rest';h.w=30+R()*60;return}
  const P9=PREY[h.k];if(P9&&R()<.6){let b=null,bd=h.k=='cat'?14:75;for(const o of HD.values())if(P9.includes(o.k)&&o.n){const e=Math.hypot(o.x-h.x,o.z-h.z);if(e<bd){bd=e;b=o}}if(b){h.m='hunt';h.pr=b;h.w=h.k=='cat'?4:13;return}}
  for(let i=0;i<14;i++){const a=R()*TAU,l=(.25+.75*R())*rg,X=h.hx+Math.cos(a)*l,Z=h.hz+Math.sin(a)*l;h.dr=0;if(i<4&&!s.water&&!town&&(hour<9||hour>16||R()<.3)){const r=riverAt(X,Z,14);if(!r)continue;const e=Math.hypot(X-r.x,Z-r.z)||1;h.gx=r.x+(X-r.x)/e*(r.w/2+1.2);h.gz=r.z+(Z-r.z)/e*(r.w/2+1.2);h.dr=1;h.m='move';h.w=0;return}if(okAt(s,X,Z)){h.gx=X;h.gz=Z;h.m='move';h.w=0;return}}h.w=10+R()*20}
 if(h.m=='hunt'){const o=h.pr;h.gx=o.x;h.gz=o.z;const e=Math.hypot(o.x-h.x,o.z-h.z);if(e<18){o.sc=2.5;o.fx=h.x;o.fz=h.z}if(h.w<0){h.m='graze';h.w=30+R()*50}}}
export const NAT={set hour(h){hour=h},HD};
// one animal, one frame. Returns how fast it goes; its place is changed here
export function roamer(p,s,t,d,pl,D,over,S){const h=pack(p,s),wet=s.water;lead(h,s,t,d,S);let vx=0,vz=0,v=0;const B9=s.b0??s.B,bird=s.hop||B9<.27,cruise=s.slow||(wet?.55:Math.min(1.7,s.L*.75+.3));
 if(p.sc>0){p.sc-=d;if(h.sc<=0){h.sc=2.2;h.fx=p.x-Math.cos(p.a)*4;h.fz=p.z-Math.sin(p.a)*4}}
 const run=h.sc>0;if(run){const ax=p.x-h.fx,az=p.z-h.fz,l=Math.hypot(ax,az)||1;vx=ax/l+Math.cos(h.al||0)*.5+(h.x-p.x)*.03;vz=az/l+Math.sin(h.al||0)*.5+(h.z-p.z)*.03;v=(s.run||Math.min(6,s.L*2.4+1.5))*(.9+p.h*.2);p.lie9=0}
 else if(h.m=='hunt'){vx=h.gx-p.x;vz=h.gz-p.z;v=(s.run||6)*.86}
 else if(h.m=='move'){const ax=h.gx-h.x,az=h.gz-h.z,l=Math.hypot(ax,az)||1,cx=h.x-p.x,cz=h.z-p.z,cl=Math.hypot(cx,cz),k=Math.max(0,cl-1.6-h.n*.35)*.14,lag=(cx*ax+cz*az)/l;vx=ax/l+cx*k;vz=az/l+cz*k;v=cruise*(1+Math.max(-.35,Math.min(.7,lag*.09)));if(p.h>.8&&Math.sin(t*.35+p.h*70)>.72)v=0}
 else if(h.m=='rest'){const e=Math.hypot(h.x-p.x,h.z-p.z);if(e>3+h.n*.9){vx=h.x-p.x;vz=h.z-p.z;v=cruise*.8}else v=0}
 else{if((p.w-=d)<0){p.w=2+R()*7;p.go=R()<(h.m=='drink'?.12:.4);const e=Math.hypot(h.x-p.x,h.z-p.z),q=2.4+Math.sqrt(h.n||1)*2.2*Math.max(.6,s.L);p.ga=e>q?Math.atan2(h.z-p.z,h.x-p.x):p.a+(R()-.5)*2}if(p.go){vx=Math.cos(p.ga??p.a);vz=Math.sin(p.ga??p.a);v=cruise*.55}}
 // lying down
 const lie=h.m=='rest'&&!v&&!bird&&!wet&&p.h>.18;p.lie9=(p.lie9||0)+((lie?1:0)-(p.lie9||0))*Math.min(1,d*1.4);p.sink=p.lie9>.02?p.lie9*Math.max(0,s.H-B9)*.82*p.s:0;
 // keep apart from everything on four legs, two legs or wings
 const r0=wide(p,S);let hx=0,hz=0;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const L=last9.get(K(p.x+i*4,p.z+j*4));if(L)for(const o of L){if(o==p||o.dead>0)continue;const dx=p.x-o.x,dz=p.z-o.z,q=(o.k?wide(o,S):.3)+r0,e=dx*dx+dz*dz;if(e<q*q*3.2){const l=Math.sqrt(e)||.01,f=Math.max(0,1.8-l/q);vx+=dx/l*f*.8;vz+=dz/l*f*.8;if(l<q){const c=(q-l)*(o.k&&wide(o,S)>r0*2?.9:.5);hx+=dx/l*c;hz+=dz/l*c}}}}
 if(hx||hz){const l=Math.hypot(hx,hz),m=Math.min(l,2.4*d+.012)/l,X=p.x+hx*m,Z=p.z+hz*m,e=sea(X,Z);if((wet?e<-1.5:e>.5)&&!(D<90&&push({x:X,z:Z},r0*.6,hy(p.x,p.z)))){p.x=X;p.z=Z}}
 if(v>0){const a=Math.atan2(vz,vx),da=wrap(a-p.a);p.a+=da*Math.min(1,d*(run?7:2.6));const f=Math.max(.25,Math.cos(da)),q={x:p.x+Math.cos(p.a)*v*f*d,z:p.z+Math.sin(p.a)*v*f*d},e=sea(q.x,q.z),rv=!wet&&riverAt(q.x,q.z,-1.4);
  if((wet?e>-1.5:s.mang||s.beach||s.shore||s.snowshore?e<.4:e<3)||rv&&!run||over(q.x,q.z)||D<120&&push(q,s.L*.35,hy(p.x,p.z))){p.a+=1.4*(p.h>.5?1:-1);p.ga=p.a;p.bl9=(p.bl9||0)+1;if(p.bl9>40){p.bl9=0;h.m='graze';h.w=8}v=0}else{p.x=q.x;p.z=q.z;p.bl9=0;v*=f}}
 return v}
export const petPush=(p,s,d,S)=>{const r0=wide(p,S);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const L=last9.get(K(p.x+i*4,p.z+j*4));if(L)for(const o of L){if(o==p||o.dead>0)continue;const dx=p.x-o.x,dz=p.z-o.z,q=(o.k?wide(o,S):.3)+r0,l=Math.hypot(dx,dz);if(l<q){const e=l||.01,c=Math.min((q-l)*.6,3*d+.01),X=p.x+(l?dx/e:Math.cos(p.h*9))*c,Z=p.z+(l?dz/e:Math.sin(p.h*9))*c;if(!push({x:X,z:Z},r0*.6,hy(p.x,p.z))){p.x=X;p.z=Z}}}}};
// ---- errands. kind: [what the body does, how long, how far from the thing, who: k children, a adults]
const DO={bench:[4,16,0],seat9:[4,16,0],swing:[4,14,0,'k'],board:[14,7,1],well:[10,6,1.9],trough:[10,5,.9],tub:[10,5,1.2],chess:[3,16,1.15],statue:[20,6,1.6],cart:[10,5,1.7],drum:[18,8,1],birds:[10,8,1.1],shrine:[13,9,.9],coin:[20,6,.6],maypole:[5,14,.5],puppets:[20,13,.8],wish:[20,7,.5],sundial:[20,5,.5],hop:[5,8,.4,'k'],laundry:[10,10,.6,'a'],pick:[20,8,1],garden:[8,13,.8,'a'],stones:[13,8,.6],saw:[18,12,.8,'a'],hay:[8,9,2.6,'a'],camp:[3,16,2.1],hive:[10,7,1,'a'],sign:[20,5,1.2],crate:[10,5,1.3,'a']};
const GRID=new Map();let made=0;const spots=(x,z)=>{for(;made<ALL.length;made++){const o=ALL[made];if(!DO[o.k]||!o.ground&&o.k!='bench')continue;const k=Math.floor(o.x/32)*4096+Math.floor(o.z/32);GRID.has(k)?GRID.get(k).push(o):GRID.set(k,[o])}const o=[];for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const L=GRID.get((Math.floor(x/32)+i)*4096+Math.floor(z/32)+j);if(L)o.push(...L)}return o};
const free9=(o,p)=>!o.by||o.by==p||o.by.job?.o!=o;
export function choose(p,near,H,pl){const kid=p.kid,r=R(),late=H>21.5||H<5.5,eve=H>17.5;
 if(r<(eve?.3:H>11.4&&H<13.6?.22:.1)&&!kid){let b=null,bd=(eve?95:60);for(const h of HALLS){if(h.kd==6||h.kd==5)continue;const d=Math.hypot(h.x-p.x,h.z-p.z);if(d<bd&&(h.n9||0)<4){bd=d;b=h}}if(b){const S=Math.sin(b.r),C=Math.cos(b.r),u0=[0,-2.6,0,0,0,-2.4,0,0][b.kd],q=(u,v)=>[b.x+u*C+v*S,b.z-u*S+v*C];b.n9=(b.n9||0)+1;p.job={hall:b,ph:0,P:[q(u0,b.d/2+3.4),q(u0,b.d/2-1.4),q(u0+(R()-.5)*b.w*.3,b.d*(.1-R()*.2))],i:0,T:18+R()*34,w:0};return true}}
 if(r<.42){let b=null,bd=13;for(const o of near){if(o==p||!o.wander||o.job||o.talk>0||o.kid!=p.kid||o.role!='folk'||!o.shown)continue;const d=Math.hypot(o.x-p.x,o.z-p.z);if(d<bd&&d>1.2){bd=d;b=o}}if(b){const x=(p.x+b.x)/2,z=(p.z+b.z)/2,a=Math.atan2(b.z-p.z,b.x-p.x),T=9+R()*12;if(push({x,z},.7,ground(x,z)))return false;p.job={ph:0,x:x-Math.cos(a)*.62,z:z-Math.sin(a)*.62,a,act:3,T,w:0,k:'meet'};b.job={ph:0,x:x+Math.cos(a)*.62,z:z+Math.sin(a)*.62,a:a+3.1416,act:3,T,w:0,k:'meet'};return true}}
 const L=spots(p.x,p.z);if(!L.length)return false;let b=null,bs=1e9;for(let i=0;i<9;i++){const o=L[R()*L.length|0],q=DO[o.k],d=Math.hypot(o.x-p.x,o.z-p.z);if(d>34||!free9(o,p)||q[3]=='k'&&!kid||q[3]=='a'&&kid||late&&o.k!='camp'&&o.k!='bench'||!sound(o)||pl&&Math.hypot(o.x-pl.x,o.z-pl.z)<1.6)continue;const s=d+R()*24-(kid&&'swinghopmaypolepuppets'.includes(o.k)?20:0);if(s<bs){bs=s;b=o}}if(!b)return false;
 const q=DO[b.k];let x=b.x,z=b.z,a=b.a??0;if(q[2]>0){let ok=false;const a0=Math.atan2(p.z-b.z,p.x-b.x);for(let i=0;i<10&&!ok;i++){const e=a0+(i%2?1:-1)*(i+1>>1)*.6;x=b.x+Math.cos(e)*q[2];z=b.z+Math.sin(e)*q[2];a=e+3.1416;ok=!push({x,z},.28,ground(x,z))}if(!ok)return false}
 b.by=p;p.job={o:b,ph:0,x,z,a,act:q[0],T:q[1]*(.7+R()*.7),w:0,k:b.k,y:b.k=='swing'?.12:b.k=='bench'?.06:0};return true}
// carry one out. true while it lasts
export function errand(p,d,over){const j=p.job;if(!j)return false;if(MODE.ev||j.o&&!sound(j.o)){drop(p);return false}j.w+=d;
 const step=(x,z,v,free)=>{const dx=x-p.x,dz=z-p.z,l=Math.hypot(dx,dz);if(l<.3)return true;const a=Math.atan2(dz,dx)+(j.av||0);p.a+=wrap(a-p.a)*Math.min(1,d*7);const q={x:p.x+Math.cos(a)*Math.min(l,v*d),z:p.z+Math.sin(a)*Math.min(l,v*d)};if(!free&&(p.D<6400&&l>.8&&push(q,.3,p.y??ground(p.x,p.z))||sea(q.x,q.z)<2||over(q.x,q.z)||riverAt(q.x,q.z,-1)&&ground(q.x,q.z)<=hy(q.x,q.z))){j.av=(j.av||0)+(p.h>.5?.7:-.7);j.st=(j.st||0)+d*4;if(j.st>9)j.bad=1}else{p.x=q.x;p.z=q.z;j.av=(j.av||0)*(1-Math.min(1,d*1.4))}p.act=p.carry?11:1;return false};
 if(j.bad||j.w>75){drop(p);return false}
 if(j.hall){const h=j.hall;if(j.ph==0){if(j.i==0){if(step(...j.P[0],1.3))j.i=1}else{p.y=h.y;const q=j.P[j.i];if(step(q[0],q[1],1.1,1)){if(++j.i>2){j.ph=1;p.act=[3,7,20,3][R()*4|0];p.a=R()*TAU}}else if(Math.hypot(p.x-j.P[0][0],p.z-j.P[0][1])<1.2)p.y=null}}else if(j.ph==1){if((j.T-=d)<0){j.ph=2;j.i=1}}else{const q=j.P[j.i];if(step(q[0],q[1],1.1,1)&&--j.i<0){drop(p);return false}if(j.i==0&&Math.hypot(p.x-j.P[0][0],p.z-j.P[0][1])<1.2)p.y=null}return true}
 if(j.ph==0){if(step(j.x,j.z,p.kid?1.9:1.3)){j.ph=1;p.x=j.x;p.z=j.z;p.a=j.a;p.act=j.act;p.jk=j.k;if(j.y)p.y=hy(p.x,p.z)+j.y}return true}
 if((j.T-=d)<0){drop(p);p.act=0;return true}if(j.k=='maypole'&&j.o){const o=j.o;j.a9=(j.a9??Math.atan2(p.z-o.cz,p.x-o.cx))+d*.8;p.x=o.cx+Math.cos(j.a9)*2.8;p.z=o.cz+Math.sin(j.a9)*2.8;p.a=j.a9+1.571}return true}
export function drop(p){const j=p.job;if(!j)return;if(j.hall){j.hall.n9--;if(p.y!=null){p.x=j.P[0][0];p.z=j.P[0][1]}}if(j.o?.by==p)j.o.by=null;p.y=null;p.jk=null;p.job=null;p.w=1+R()*3}
