// The walls of the capital: thick enough to live in. A solid foot, above it a gallery where the garrison sleeps and keeps its arms, and on top a
// walk wide enough for a ballista. Everything about them that others need to know (who can stand where, where a stair goes) is kept in RAMP.
import * as T from 'three';
import {pads,box,cyl,tube,soft,slab,lamps,hy,Buf,into,mat,CCX,CCZ,post,face,solid,onRoad} from './core.js';
const ST=0xa39f95,S2=0x938e83,DK=0x75716a,DD=0x5b5750,BLK=0x241c16,WD=0x6a4a2e,WDK=0x4a3422,IR=0x3a3d42,GO=0xc9a24a,CL=[0x3f5f78,0x8e2f2a];
export const RAMP={walk:[],gates:[],doors:[],mounts:[],kits:[],posts:[]};
// ---- a stretch of masonry between two cross cuts. q: a,b its ends on the line, ma,mb the directions of the cuts there (at a corner the cut goes through the corner, so two
// stretches meet in one clean edge and nothing lies inside anything else), v0 v1 from inside to outside, y0 y1. o: t0 t1 the same at the top, m, ca cb: close that end, bot
export function rib(c,q,v0,v1,y0,y1,o={}){if(y1-y0<.02)return;const{a,b,ma,mb}=q,{t0=v0,t1=v1,m=0}=o,P=(e,k,v,y)=>[e[0]+k[0]*v,y,e[1]+k[1]*v],A0=P(a,ma,v0,y0),A1=P(a,ma,v1,y0),B0=P(b,mb,v0,y0),B1=P(b,mb,v1,y0),C0=P(a,ma,t0,y1),C1=P(a,ma,t1,y1),D0=P(b,mb,t0,y1),D1=P(b,mb,t1,y1);
 face(A1,B1,D1,C1,c,m);face(B0,A0,C0,D0,c,m);face(C1,D1,D0,C0,c,m);if(o.bot)face(A0,B0,B1,A1,c,m);if(o.ca??q.ca)face(A0,A1,C1,C0,c,m);if(o.cb??q.cb)face(B1,B0,D0,D1,c,m);
 if(!o.soft){const V=Math.max(Math.abs(v0),Math.abs(v1)),ea=Math.min(9,Math.abs(q.ta||0)*V),eb=Math.min(9,Math.abs(q.tb||0)*V),l=Math.hypot(b[0]-a[0],b[1]-a[1]),C=(b[0]-a[0])/l,S=(b[1]-a[1])/l,u=(eb-ea)/2,v=(v0+v1)/2;solid((a[0]+b[0])/2+C*u+q.nx*v,(a[1]+b[1])/2+S*u+q.nz*v,l+ea+eb,Math.abs(v1-v0),-Math.atan2(S,C),y0,y1)}}
// the cut at a corner between two directions, given their normals
const miter=(n,k)=>{const x=n[0]+k[0],z=n[1]+k[1],l=Math.hypot(x,z)||1,c=Math.max(.42,(x*n[0]+z*n[1])/l);return[[x/l/c,z/l/c],Math.sqrt(1-Math.min(1,c*c))/c]};
// ---- walls of castles, and the long wall in the north: one level top, or one that climbs gently; corners cut clean; openings where the gates are.
// pts: the line; o: h height, t thickness, c stone, closed, level: height of the walk (else it follows the ground), step: how much it may climb from one stretch to the next, gates [[x,z,w]], ends: closed ends reach into what they meet
export const BULW=[];
export function bulwark(pts,o){const{h,t,c=ST,closed,level,step=1.4,gates=[],lit=1}=o,n=pts.length,N=closed?n:n-1,D=[],mid=pts.reduce((a,p)=>[a[0]+p[0]/n,a[1]+p[1]/n],[0,0]);
 for(let i=0;i<N;i++){const a=pts[i],b=pts[(i+1)%n],L=Math.hypot(b[0]-a[0],b[1]-a[1]);D.push({a,b,L,C:(b[0]-a[0])/L,S:(b[1]-a[1])/L})}
 const e0=D[N>>1],sg=o.side??((-e0.S*((e0.a[0]+e0.b[0])/2-mid[0])+e0.C*((e0.a[1]+e0.b[1])/2-mid[1]))>=0?1:-1);for(const d of D)d.n=[-d.S*sg,d.C*sg];
 const Q=[];D.forEach((d,i)=>{const p=i||closed?D[(i-1+N)%N]:null,s=i<N-1||closed?D[(i+1)%N]:null,[ma,ta]=p?miter(d.n,p.n):[d.n,0],[mb,tb]=s?miter(d.n,s.n):[d.n,0],cut=[];
  for(const g of gates){const u=(g[0]-d.a[0])*d.C+(g[1]-d.a[1])*d.S,v=Math.abs(-(g[0]-d.a[0])*d.S+(g[1]-d.a[1])*d.C),w=(g[2]??18)/2;if(v<14&&u>-w&&u<d.L+w)cut.push([u-w,u+w])}cut.sort((a,b)=>a[0]-b[0]);
  let u=0;for(const[a,b]of[...cut,[d.L,d.L]]){if(a-u>.6){const k=Math.max(1,Math.round((a-u)/7)),l=(a-u)/k;for(let j=0;j<k;j++){const x=u+j*l,y=x+l,first=j==0,last=j==k-1,at0=x<.01,at1=y>d.L-.01;Q.push({a:[d.a[0]+d.C*x,d.a[1]+d.S*x],b:[d.a[0]+d.C*y,d.a[1]+d.S*y],ma:at0?ma:d.n,mb:at1?mb:d.n,ta:at0?ta:0,tb:at1?tb:0,nx:d.n[0],nz:d.n[1],C:d.C,S:d.S,l,x:d.a[0]+d.C*(x+l/2),z:d.a[1]+d.S*(x+l/2),first:first&&(!at0||!p),last:last&&(!at1||!s),r:-Math.atan2(d.S,d.C),side:i})}}u=Math.max(u,b)}});
 // heights
 for(const q of Q){const L=[];for(const u of[-.5,0,.5])for(const v of[-.55,0,.55])L.push(hy(q.x+q.C*q.l*u+q.nx*t*v,q.z+q.S*q.l*u+q.nz*t*v));q.g=Math.max(...L);q.lo=Math.min(...L)-4;q.y=level??q.g+h}
 if(level===undefined)for(let k=0;k<6;k++){for(let i=1;i<Q.length;i++)if(!Q[i].first||closed)Q[i].y=Math.max(Q[i].y,Q[i-1].y-step);for(let i=Q.length-2;i>=0;i--)Q[i].y=Math.max(Q[i].y,Q[i+1].y-step)}
 Q.forEach((q,i)=>{const p=Q[(i-1+Q.length)%Q.length],s=Q[(i+1)%Q.length];q.ca=q.first||Math.abs(p.y-q.y)>.01;q.cb=q.last||Math.abs(s.y-q.y)>.01;const y=q.y,b=(c,u,v,Y,w,H,d,m=0,tx=1,tz=1)=>box(c,q.x+q.C*u+q.nx*v,Y,q.z+q.S*u+q.nz*v,w,H,d,q.r,m,tx,tz);
  rib(c,q,-t/2,t/2,q.lo,y);rib(DK,q,-t/2-.7,t/2+.7,q.lo,q.lo+4+Math.min(3,q.g-q.lo-4)+1.6,{t0:-t/2-.05,t1:t/2+.05,soft:1});
  rib(DK,q,-t/2-.4,t/2+.4,y-1.7,y-1,{soft:1,bot:1});
  // breastwork and teeth, outside high, inside low
  rib(c,q,t/2-.7,t/2+.1,y,y+.95);rib(c,q,-t/2-.1,-t/2+.35,y,y+.9);const k=Math.max(1,Math.round(q.l/3.1));for(let j=0;j<k;j++)b(c,((j+.5)/k-.5)*q.l,t/2-.3,y+.95,1.7,1.05,.8);
  soft(()=>{if(i%2)b(BLK,0,t/2+.03,y-(y-q.g)*.45,.5,2.2,.1,3);if(i%2)b(BLK,0,-t/2-.03,y-(y-q.g)*.45,.5,2.2,.1,3);if(i%4==2)b(DK,0,t/2+.55,q.lo,2,Math.max(1,(y-q.lo)*.72),1.3,0,1,.2);
   if(lit&&i%6==3){const p=[q.x-q.nx*(t/2-.5),q.z-q.nz*(t/2-.5)];cyl(IR,p[0],y+.9,p[1],.08,.06,1.4,5,3);cyl(IR,p[0],y+2.2,p[1],.13,.25,.26,7,3);cyl(0xffb040,p[0],y+2.4,p[1],.2,.03,.65,6,5);lamps.push([p[0],y+3,p[1],0])}})});BULW.push(Q);return Q}
// where along the line does it have to stand still: gates [x,z]
export function rampart(pts,h,t,gates,o){const{skip,outer,col=0,every=9}=o,chain=[];
 for(let i=0;i<pts.length-1;i++){const[ax,az]=pts[i],[bx,bz]=pts[i+1],L=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.round(L/8)),l=L/n,C=(bx-ax)/L,S=(bz-az)/L,r=-Math.atan2(S,C);
  for(let k=0;k<n;k++){const u=(k+.5)*l,x=ax+C*u,z=az+S*u;chain.push({x,z,C,S,r,l,a:[x-C*l/2,z-S*l/2],b:[x+C*l/2,z+S*l/2],node:k==0&&i>0,off:[-.5,0,.5].some(q=>skip(x+C*l*q,z+S*l*q))})}}
 // outside is away from the middle of the city
 const m=chain[chain.length>>1],sg=(-m.S*(m.x-CCX)+m.C*(m.z-CCZ))>0?1:-1;
 for(const q of chain){q.nx=-q.S*sg;q.nz=q.C*sg}chain.forEach((q,i)=>{const n=[q.nx,q.nz],p=chain[i-1],s=chain[i+1];[q.ma,q.ta]=p?miter(n,[p.nx,p.nz]):[n,0];[q.mb,q.tb]=s?miter(n,[s.nx,s.nz]):[n,0]});
 for(const q of chain){q.g=Math.max(hy(q.x,q.z),hy(q.x+q.nx*t*.4,q.z+q.nz*t*.4),hy(q.x-q.nx*t*.4,q.z-q.nz*t*.4));q.lo=Math.min(hy(q.x,q.z),...[-1,1].flatMap(a=>[-1,1].map(b=>hy(q.x+q.C*q.l*.5*a+q.nx*t*.6*b,q.z+q.S*q.l*.5*a+q.nz*t*.6*b))))-3}
 // the walk may step, but never by more than a foot can climb
 const Y=chain.map(q=>q.g+h);for(let n=0;n<8;n++){for(let i=1;i<Y.length;i++)Y[i]=Math.max(Y[i],Y[i-1]-.5);for(let i=Y.length-2;i>=0;i--)Y[i]=Math.max(Y[i],Y[i+1]-.5);
  // round a tower everything is on one level
  chain.forEach((q,i)=>{if(!q.node)return;const a=Math.max(0,i-3),b=Math.min(Y.length-1,i+2);let m=-1e9;for(let k=a;k<=b;k++)m=Math.max(m,Y[k]);for(let k=a;k<=b;k++)Y[k]=m})}
 // an end that belongs to a castle comes to the level of the floor behind its door; the rest of the walk climbs or falls towards it
 // between two castles that stand close the two floors have to suit each other, or the walk could not reach both
 const EN=[],E9=o.ends||[],sh9=Y.length<9?0:1,n9=Math.max(1,Y.length-1-2*sh9);let pick=[null,null],sl=.5;if(E9[0]&&E9[1]){let bs=1e9;for(const a of E9[0].L)for(const b of E9[1].L){const s=Math.max(0,Math.abs(a[0]-b[0])-.5*n9)*30+Math.abs(a[0]-Y[0])+Math.abs(b[0]-Y.at(-1));if(s<bs){bs=s;pick=[a,b]}}sl=Math.max(.5,Math.min(.63,Math.abs(pick[0][0]-pick[1][0])/n9+.001))}
 E9.forEach((e,j)=>{if(!e)return;const i=j?Y.length-1:0,l=pick[j]||e.L.reduce((a,b)=>Math.abs(b[0]-Y[i])<Math.abs(a[0]-Y[i])?b:a);for(let k=0;k<Y.length;k++){const d=Math.max(0,Math.abs(k-i)-sh9)*sl;Y[k]=Math.max(l[0]-d,Math.min(l[0]+d,Y[k]))}e.hole(l[0],l[1]);chain[i].end=j?1:-1;EN.push(chain[i])});
 for(const g of gates){let b=null,bd=16;for(const q of chain){const d=Math.hypot(q.x-g[0],q.z-g[1]);if(d<bd){bd=d;b=q}}if(b)b.gate=g}
 for(const p of chain)if(p.gate){p.gy=p.g;p.gh=(outer?19:12.5)+2.2}
 for(const q of chain){const p9=chain.find(p=>p.gate&&Math.hypot(p.x-q.x,p.z-q.z)<(outer?13.5:10.5));if(p9){q.over=1;q.gy=p9.g;q.gh=(outer?19:12.5)+2.2}}
 let run=[];const runs=[run];chain.forEach((q,i)=>{q.y=Y[i];if(q.off){if(run.length)runs.push(run=[]);return}run.push(q)});
 for(const R0 of runs){if(R0.length<2)continue;R0.forEach((q,i)=>{const p=R0[i-1],s=R0[i+1];q.ca=!p||Math.abs(p.y-q.y)>.01||!!p.over!=!!q.over;q.cb=!s||Math.abs(s.y-q.y)>.01||!!s.over!=!!q.over});R0.forEach((q,i)=>segment(q,i,R0,t,h,outer,col));
  // the way up: a stair house against the inner face, where the middle of the run is
  const free=R0.filter((q,i)=>!q.over&&i>1&&i<R0.length-2&&![-2,-1,0,1,2].some(k=>R0[i+k]?.node||R0[i+k]?.over||R0[i+k]?.end)&&R0.every(p=>!p.gate||Math.hypot(p.x-q.x,p.z-q.z)>26));for(let k=0,N=Math.max(1,Math.round(free.length/34));k<N&&free.length;k++){const q=free[Math.floor((k+.5)/N*free.length)];stairs(q,t,h)}
  // engines on the walk, at even distances and beside every gate
  R0.forEach((q,i)=>{if(q.over||q.st||[-2,-1,0,1,2].some(k=>R0[i+k]?.end)||[0,1].some(k=>R0[i+k]?.node))return;const near=R0.some(p=>p.gate&&Math.abs(Math.hypot(p.x-q.x,p.z-q.z)-30)<5);if([-2,-1].some(k=>R0[i+k]?.mt))return;if(outer?(i%every==4||near):near||i%14==6){const N9=[-1,0,1].map(k=>R0[i+k]);mount(q,t,outer,near&&outer?'gate':outer?'outer':'inner',N9.every(p=>p&&!p.st&&!p.over&&!p.mt&&!p.node)&&![-2,2].some(k=>R0[i+k]?.mt),Math.max(...N9.map(p=>p?.y??-1e9)))}});
  // and between them ledges that hang outside, on every wall
  {let l9=-9;R0.forEach((q,i)=>{if(i-l9<4||q.over||q.st||q.off||[-3,-2,-1,0,1,2,3].some(k=>R0[i+k]?.end||R0[i+k]?.gate)||[-1,0,1,2].some(k=>R0[i+k]?.node)||[-2,-1,0,1,2].some(k=>R0[i+k]?.mt))return;const X9=q.x+q.nx*(t/2+4),Z9=q.z+q.nz*(t/2+4);if(hy(X9,Z9)>q.y-3||skip(X9,Z9)||onRoad(X9,Z9,2)&&q.y-hy(X9,Z9)<9)return;mount(q,t,outer,outer?'ledge':'ledgein',false,q.y,true);l9=i})}
  for(const q of R0){if(q.end)wayIn(q,t);if(q.gate)gate(q,t,h,outer,col);if(q.node&&!q.over)bastion(q,t,outer)}}
 const id=RAMP.walk.length;for(const R0 of runs)if(R0.length>2)RAMP.walk.push({id,outer,t,P:R0.map(q=>({x:q.x,y:q.y,z:q.z,nx:q.nx,nz:q.nz,g:q.g,F:q.y-6.4,over:q.over}))})}
// ---- the engines. A wall has a turn of them: great crossbows, bombards, stone throwers, and where there is room for one a trebuchet with six men.
// Most stand on a stone stand that lifts them over the battlements, with steps up from both sides, a rail at the back and fire at its corners
const TURN={ridge:['ballista','bombard','cat'],outer:['treb','bombard','ballista'],gate:['giant','bombard'],inner:['ballista','bombard','ballista','cat'],ledge:['ballista','bombard','giant','ballista','cat','bombard'],ledgein:['ballista','bombard']},CNT={};
// out: the stand is a ledge that hangs from the outer face of the wall on corbels, so the walk itself stays free
export function mount(q,t,outer,where='inner',room=true,y9=q.y,out=false){const L=TURN[where];let kind=room=='treb'?'treb':L[(CNT[where]=(CNT[where]??-1)+1)%L.length];if(kind=='treb'&&!room)kind='ballista';const{C,S,nx,nz,r,y}=q;
 if(kind=='treb'){// a round floor of its own, on the walk; men pass on the inner side
  const v=1.25,x=q.x+nx*v,z=q.z+nz*v,Y=y9+.12;cyl(S2,x,y-.6,z,5.32,5.24,Y-y+.6,24);soft(()=>{for(const s of[-1,1]){const p=[q.x+C*s*6+nx*(t/2-1),q.z+S*s*6+nz*(t/2-1)];cyl(IR,p[0],y,p[1],.1,.08,2.2,5,3);cyl(IR,p[0],y+2.1,p[1],.17,.32,.3,7,3);cyl(0xffb040,p[0],y+2.35,p[1],.25,.03,.8,6,5)}});lamps.push([q.x+C*6+nx*(t/2-1),y+3,q.z+S*6+nz*(t/2-1),0]);q.mt=11;
  RAMP.mounts.push({x,z,y:Y,wy:y,sc:1,W:11,D:11.05,a:Math.atan2(nz,nx),kind,wall:1});return kind}
 const big=kind=='giant',sc=big?2.6:kind=='ballista'?(outer?2:1.65):kind=='bombard'?(outer?1.35:1.12):outer?1.2:1,D=big?9:outer?8:6.6,W=big?10:outer?8.8:7.4,H=out?2.55+Math.max(0,y9-q.y):2.1,v=out?t/2-.9+D/2:t/2+.1-D/2,at=(u,w)=>[q.x+C*u+nx*w,q.z+S*u+nz*w],b=(c,u,w,Y,l,h,d,m=0,tx=1,tz=1)=>{const p=at(u,w);box(c,p[0],y+Y,p[1],l,h,d,r,m,tx,tz)};
 if(out){b(DK,0,v,H-.55,W+.3,.55,D+.1);b(S2,0,v,H-.95,W-.5,.4,D-.5);for(const s of[-1,0,1]){const u=s*(W/2-.9);b(S2,u,t/2+D*.36,H-2.3,1.1,1.4,D*.7);b(DK,u,t/2+D*.25,H-3.7,1,1.45,D*.48);b(S2,u,t/2+D*.14,H-5.1,.9,1.45,D*.28)}
  // breastwork on three sides, low enough to shoot over
  b(ST,0,v+D/2-.2,H,W+.3,.75,.45);for(const s of[-1,1])b(ST,s*(W/2),v+.6,H,.45,.75,D-1.4);soft(()=>{for(let k=0;k<4;k++)b(ST,(k-1.5)*W/3.6,v+D/2-.2,H+.75,1.1,.5,.45);for(const s of[-1,1]){b(CL[s>0?1:0],s*W*.26,v+D/2+.08,H-2.6,1.3,2.3,.06,3);b(GO,s*W*.26,v+D/2+.12,H-1.4,.5,.5,.05,3)}});for(let k=0;k<5;k++)b(k%2?S2:DK,0,t/2-.9-(k+.5)*.5,-.02,2.6,H*(5-k)/6,.52)}
 else{b(S2,0,v,-.05,W,H-.25,D,0,.96,1);b(DK,0,v,H-.3,W+.3,.3,D+.1);
 for(const s of[-1,1])for(let k=0;k<4;k++)b(k%2?S2:DK,s*(W/2+.35+(3-k)*.62),v-D/2+1.1,-.02,.64,(k+1)*H/5,2,0)}
 soft(()=>{b(WD,0,v,H,W-.6,.05,D-.6,2);for(const s of[-1,1]){if(!out){b(WDK,s*(W/2-.2),v-D/2+2.6,H,.14,.95,.14,2);b(WDK,s*(W/2-.2),v+D/2-1.2,H,.14,.95,.14,2);b(WD,s*(W/2-.2),v+.7,H+.85,.12,.12,D-3.6,2);b(CL[s>0?1:0],s*W*.28,v-D/2-.06,.35,1.1,1.25,.06,3);b(GO,s*W*.28,v-D/2-.1,.8,.4,.4,.05,3)}
   const p=at(s*(W/2-.2),v-D/2+.25);cyl(IR,p[0],y+H,p[1],.09,.07,2,5,3);cyl(IR,p[0],y+H+1.9,p[1],.16,.3,.3,7,3);cyl(0xffb040,p[0],y+H+2.15,p[1],.24,.03,.75,6,5)}});
 {const p=at(W/2-.2,v-D/2+.25);lamps.push([p[0],y+H+2.6,p[1],0])}q.mt=W;const m=at(0,v+.1);RAMP.mounts.push({x:m[0],z:m[1],y:y+H+.04,wy:y,sc,W,D:out?3.5:D,out,a:Math.atan2(nz,nx),kind,wall:1});return kind}
// where the walk goes into the castle: a frame of stone, leaves that stand open, arms above it and a light on both sides. It stands on the face of the castle
export function wayIn(q,t){const e=q.end,{C,S,nx,nz,r,y}=q,E=q.l/2,b=(c,u,v,Y,l,h,d,m=0)=>{const x=q.x+C*e*(E-u)+nx*v,z=q.z+S*e*(E-u)+nz*v;box(c,x,y+Y,z,l,h,d,r,m)};
 for(const s of[-1,1]){b(DK,.35,s*2.75,0,1.1,4.9,1.2);soft(()=>{b(S2,.5,s*2.75,4.7,1.5,.6,1.5);b(WD,1.35,s*2.25,.05,2,4.1,.18,2);for(const h of[.9,3])b(IR,1.35,s*2.14,h,1.9,.24,.08,3);b(CL[s>0?1:0],.25,s*4.55,2,.1,3.6,1.3,3);b(GO,.33,s*4.55,3.4,.08,.6,.6,3);b(IR,.6,s*3.75,3,.8,.1,.1,3);b(0xffb040,1.05,s*3.75,3.1,.3,.6,.3,5)});const x=q.x+C*e*(E-1.2)+nx*s*3.75,z=q.z+S*e*(E-1.2)+nz*s*3.75;if(s>0)lamps.push([x,y+3.8,z,0])}
 soft(()=>{b(DK,.35,0,4.4,1.3,.9,6.9);b(S2,.45,0,5.3,1,.7,5);b(DK,.45,0,6,1,.6,3);b(GO,.95,0,5.4,.1,1.1,1.1,3);b(CL[0],1.55,0,.02,3,.03,2.6,3);b(GO,1.55,0,.012,3,.03,3.1,3)})}
function segment(q,i,R0,t,h,outer,col){const{x,z,C,S,r,l,nx,nz,y}=q,F=y-6.4,at=(u,v)=>[x+C*u+nx*v,z+S*u+nz*v],b=(c,u,v,Y,w,H,d,m=0,tx=1,tz=1)=>{const p=at(u,v);box(c,p[0],Y,p[1],w,H,d,r,m,tx,tz)},c=i%5==2?S2:ST,lo=q.over?q.gy+q.gh:q.lo;
 rib(c,q,-t/2,t/2,lo,F,{bot:q.over});if(!q.over){const w=(t+1.8)/2;rib(DK,q,-w,w,lo,q.g+2.6,{t0:-w*.93,t1:w*.93})}
 // the gallery between two skins of wall, and the walk over it
 rib(c,q,t/2-2.2,t/2,F,y-.7);rib(c,q,-t/2,-t/2+1.4,F,y-.7);rib(DK,q,-(t+1.7)/2,(t+1.7)/2,y-.7,y,{bot:1});
 // battlements: a breastwork, and teeth on it
 rib(c,q,t/2+.075,t/2+.82,y,y+1.15);rib(c,q,-t/2-.775,-t/2-.225,y,y+.95);const k=Math.max(2,Math.round(l/2.9));for(let j=0;j<k;j++)b(c,((j+.5)/k-.5)*l,t/2+.45,y+1.15,1.5,1.15,.8);
 soft(()=>{rib(DD,q,t/2-.1,t/2+.35,F-.5,F+.1,{soft:1,bot:1});rib(DD,q,-t/2-.2,-t/2+.1,F-.5,F,{soft:1,bot:1});const n=Math.max(2,Math.round(l/2.4));for(let j=0;j<n;j++){const u=((j+.5)/n-.5)*l;b(DK,u,t/2+.35,y-2.1,.7,1.4,1.1,0,1,.3)}
  // slits below, windows in the gallery
  if(!q.over){b(BLK,0,t/2+.02,q.g+h*.30,.42,2.4,.1,3);if(i%2)b(BLK,1.6,t/2+.02,q.g+h*.55,.42,2.4,.1,3)}b(BLK,0,t/2+.02,F+1.5,.5,2,.12,3);b(0xf0b860,i%2?1.2:-1.2,-t/2-.03,F+1.7,1.1,1.9,.12,4);b(DD,i%2?1.2:-1.2,-t/2-.1,F+3.7,1.7,.3,.3);
  // towards the city: pilasters, a blind arcade between them, small lit windows
  if(!q.over){if(i%3==0)b(S2,-l/2,-t/2-.35,q.lo,1.7,F-q.lo-.4,.9);for(const f of outer?[.34,.66]:[.5]){const Y=q.g+(F-q.g)*f;rib(DD,q,-t/2-.3,-t/2+.05,Y,Y+.45,{soft:1,bot:1,ca:1,cb:1})}if(outer){const Y=q.g+(F-q.g)*.36;for(let j=0;j<5;j++){const a=(j+.5)/5*3.1416;b(DD,Math.cos(a)*2.5,-t/2-.12,Y+7+Math.sin(a)*2.5,1.7,.6,.4)}b(0x7d786e,0,-t/2-.02,Y+.6,4.6,6.6,.08,0);if(i%2)b(0xf0b860,0,-t/2-.06,Y+3.4,1,2,.12,4)}if(i%4==1)b(0xf0b860,0,-t/2-.03,q.g+(F-q.g)*.2,.7,1.5,.12,4)}});
 if(!q.over&&i%4==0)b(DK,0,t/2+1.5,lo,2.6,(F-lo)*.86,2.6,0,1,.25);
 if(q.over)return;
 if(i%6==3)soft(()=>{for(const v of[t/2-2.4]){const p=at(0,v);tube(IR,[[p[0]+nx*.2,F+3,p[1]+nz*.2],[p[0]-nx*.25,F+3.3,p[1]-nz*.25]],.05,.05,4,3);cyl(0xffb040,p[0]-nx*.25,F+3.3,p[1]-nz*.25,.16,.03,.55,5,5);lamps.push([p[0]-nx*.3,F+3.7,p[1]-nz*.3,1])}});
 if(i%10==5){const p=at(0,-t/2-.5);soft(()=>{cyl(IR,p[0],y+.9,p[1],.08,.06,1.7,5,3);cyl(0xffb040,p[0],y+2.6,p[1],.22,.05,.6,6,5)});lamps.push([p[0],y+3,p[1],0])}
 // fire along the battlements
 if(i%3==1&&!q.mt&&!q.gate&&!q.end){const p=at(l*.18,t/2+.45);soft(()=>{b(IR,l*.18,t/2+.02,y+1.5,.12,.12,.9,3);const f=at(l*.18,t/2-.42);cyl(IR,f[0],y+1.25,f[1],.07,.07,.5,5,3);cyl(IR,f[0],y+1.7,f[1],.13,.26,.28,7,3);cyl(0xffb040,f[0],y+1.92,f[1],.21,.03,.7,6,5);lamps.push([f[0],y+2.5,f[1],0])})}
 // what stands in the gallery: beds and tables along the outer skin, so that there is always a way through along the inner one
 const d=t-3.6,k9=['bunk','bunk','table','rack','bunk','chest'][i%6];if(d>4.4&&!q.gate){const p=at(0,t/2-2.2-(k9=='rack'?.5:1.25));RAMP.kits.push([k9,p[0],F,p[1],Math.atan2(nz,nx),i]);if(k9!='rack')post(p[0],p[1],.9,F,F+1)}
 if(i%7==1&&col!==null)soft(()=>{const p=at(0,t/2+.18);if(outer){b(CL[(i/7|0)%2],0,t/2+.22,F-9.5,2.6,8.4,.08,3);b(GO,0,t/2+.27,F-5.6,1.1,1.1,.08,3)}})}
// where the wall turns: a tower stands on the corner itself, outside the walk, from the ground up to its own roof
function bastion(q,t,outer){if(Math.abs(q.ta)<.05)return;const x=q.a[0],z=q.a[1],m=q.ma,R=outer?4.7:3.6,k=t/2+R*.42,p=[x+m[0]*k,z+m[1]*k],b=Math.min(q.lo,hy(...p))-4,y=q.y,T0=y+(outer?10:7.6),A=Math.atan2(m[1],m[0]);cyl(ST,p[0],b,p[1],R*1.14,R,T0-b,14);cyl(DK,p[0],T0,p[1],R,R*1.16,1.3,14);cyl(0x7a4136,p[0],T0+1.3,p[1],R*1.24,.1,R*2.2,14,1);
 soft(()=>{for(let i=0;i<5;i++){const a=A+(i-2)*.66;box(BLK,p[0]+Math.cos(a)*R*1.0,y+(outer?5.6:3.6),p[1]+Math.sin(a)*R*1.0,.3,2.2,.7,-a,3)}for(const f of[.3,.55,.8]){const Y=b+(y-b)*f;cyl(DK,p[0],Y,p[1],R*(1.17-.14*f),R*(1.17-.14*f),.6,14)}cyl(GO,p[0],T0+1.3+R*2.15,p[1],.16,.03,1.8,5,3);
  // a door from the walk
  const d=[p[0]-m[0]/Math.hypot(...m)*R*1.0,p[1]-m[1]/Math.hypot(...m)*R*1.0];box(DD,d[0],y,d[1],.5,2.9,2,-A,0);box(WDK,d[0]-Math.cos(A)*.12,y,d[1]-Math.sin(A)*.12,.4,2.5,1.4,-A,2)});RAMP.posts.push({x,z,y:q.y,a:A,top:1})}
export function stairs(q,t,h,top){q.st=1;const{x,z,C,S,r,nx,nz,y}=q,w=6.4,v=-t/2-w/2-.7,p=[x+nx*v,z+nz*v],g=hy(p[0]-nx*(w/2+1),p[1]-nz*(w/2+1)),b=(c,u,d,Y,W1,H,D,m=0,tx=1,tz=1)=>box(c,p[0]+C*u+nx*d,Y,p[1]+S*u+nz*d,W1,H,D,r,m,tx,tz);
 b(S2,0,0,Math.min(g,hy(...p))-3,w,y-Math.min(g,hy(...p))+3,w);b(DK,0,0,y-.02,w+.7,.35,w+.7);
 // a little house at the top with an open side towards the walk
 for(const s of[-1,1])b(ST,s*(w/2-.4),-.4,y+.33,.8,3.4,w-.8);b(ST,0,-w/2+.4,y+.33,w,3.4,.8);
 soft(()=>{const c=[p[0],p[1]];for(const s of[-1,1])face([c[0]+C*(w/2+.6)+nx*s*(w/2+.6),y+3.7,c[1]+S*(w/2+.6)+nz*s*(w/2+.6)],[c[0]-C*(w/2+.6)+nx*s*(w/2+.6),y+3.7,c[1]-S*(w/2+.6)+nz*s*(w/2+.6)],[c[0]-C*.2,y+7.2,c[1]-S*.2],[c[0]+C*.2,y+7.2,c[1]+S*.2],0x7a4136,1);for(const s of[-1,1])face([c[0]+C*s*(w/2+.6)-nx*(w/2+.6),y+3.7,c[1]+S*s*(w/2+.6)-nz*(w/2+.6)],[c[0]+C*s*(w/2+.6)+nx*(w/2+.6),y+3.7,c[1]+S*s*(w/2+.6)+nz*(w/2+.6)],[c[0]+C*s*.2,y+7.2,c[1]+S*s*.2],[c[0]+C*s*.2,y+7.2,c[1]+S*s*.2],0x7a4136,1);
  // the door below, windows that climb with the steps, a hatch above
  b(WDK,0,-w/2-.05,g,2.3,3.2,.25,2);b(DD,0,-w/2-.1,g+3.2,3,.5,.4);for(let i=0;i<4;i++)b(BLK,(i%2?1:-1)*1.4,-w/2-.03,g+(y-g)*(.2+i*.2),.5,1.7,.1,3);b(WDK,0,0,y+.34,2,.08,2,2);b(IR,.6,0,y+.42,.14,.06,.6,3);
  for(const s of[-1,1]){const T0=[p[0]+C*s*2.1-nx*(w/2+.35),p[1]+S*s*2.1-nz*(w/2+.35)];cyl(IR,T0[0],g+2.2,T0[1],.07,.07,.5,5,3);cyl(0xffb040,T0[0],g+2.7,T0[1],.17,.04,.6,5,5);if(s>0)lamps.push([T0[0],g+3.1,T0[1],0])}});
 RAMP.doors.push({g:[p[0]-nx*(w/2+1.4),g,p[1]-nz*(w/2+1.4)],top:[p[0]+nx*.4,y+.4,p[1]+nz*.4],gal:top?null:[x-nx*(t/2-2.4),y-6.4,z-nz*(t/2-2.4)],n:[nx,nz],w:[p[0],p[1]]})}
// the gate itself: two round towers in front of the wall, a deep vaulted passage, a portcullis, and leaves that can be shut
export function gate(q,t,h,outer,col){const{x,z,C,S,r,nx,nz,g,y}=q,W=outer?18:12,H=outer?19:12.5,at=(u,v)=>[x+C*u+nx*v,z+S*u+nz*v],b=(c,u,v,Y,w,H1,d,m=0,tx=1,tz=1)=>{const p=at(u,v);box(c,p[0],Y,p[1],w,H1,d,r,m,tx,tz)},R=outer?8.6:5.4,ty=y+(outer?15:9);
 // piers on both sides of the passage carry the wall above it
 const G2=W/2+8.6;pads.push([x,z,W/2+.4,t/2+7,Math.cos(r),Math.sin(r),g+.02]);b(DK,0,0,g-4,W+1,4.06,t+3);for(const s of[-1,1])b(ST,s*(W/2+(G2-W/2)/2),0,g-6,G2-W/2,H+8.2,t);
 for(const s of[-1,1]){const p=at(s*(W/2+R*.86),t/2+R*.42),b0=Math.min(hy(...p),g)-8;cyl(ST,p[0],b0,p[1],R*1.12,R,ty-b0,14);cyl(DK,p[0],ty,p[1],R,R*1.17,1.8,14);cyl(ST,p[0],ty+1.8,p[1],R*1.17,R*1.17,1.3,14);soft(()=>{for(let i=0;i<10;i++){const a=i*.6283;box(ST,p[0]+Math.cos(a)*R*1.08,ty+3.1,p[1]+Math.sin(a)*R*1.08,1.2,1.3,1.7,-a)}for(const k of[.3,.55,.8])for(const a0 of[-.5,.5]){const a=Math.atan2(nz,nx)+a0;box(BLK,p[0]+Math.cos(a)*R*1.03,g+(ty-g)*k,p[1]+Math.sin(a)*R*1.03,.3,2.6,.55,-a,3)}for(const k of[.42,.92])cyl(DD,p[0],g+(ty-g)*k,p[1],R*1.09,R*1.07,.7,14)});cyl(0x7a4136,p[0],ty+3,p[1],R*1.02,.1,R*2.1,14,1);soft(()=>{cyl(GO,p[0],ty+3+R*2.05,p[1],.22,.05,2.4,5,3)})
  // banners as tall as a house, and a knight of stone at the foot of each tower
  soft(()=>{b(CL[0],s*(W/2+R*.86),t/2+R*1.48,g+H*.9,3.6,H*1.25,.12,3);b(GO,s*(W/2+R*.86),t/2+R*1.55,g+H*1.55,1.7,1.7,.1,3);b(CL[0],s*(W/2+R*.86),t/2+R*1.48,g+H*.72,1.8,H*.2,.12,3,1,1)});
  const k=at(s*(W/2+R*2.15),t/2+R*.9),ky=hy(...k);cyl(DK,k[0],ky-2,k[1],2.1,1.9,4.2,8);soft(()=>{const Y=ky+2.2,a=Math.atan2(nz,nx);cyl(0xb9b4a8,k[0],Y,k[1],1.05,.8,3.2,7);cyl(0xb9b4a8,k[0],Y+3,k[1],.95,1.25,1.9,7);cyl(0xb9b4a8,k[0],Y+4.9,k[1],.55,.5,1.2,7);cyl(DK,k[0],Y+6,k[1],.62,.1,.8,7);box(0xb9b4a8,k[0]+nx*1.3,Y+1,k[1]+nz*1.3,.35,3.2,2.1,-a);tube(DK,[[k[0]+C*1.5,Y,k[1]+S*1.5],[k[0]+C*1.5,Y+7.6,k[1]+S*1.5]],.12,.1,5);cyl(GO,k[0]+C*1.5,Y+7.6,k[1]+S*1.5,.26,.02,1.1,5,3)})}
 // the vault: stones that lean in, on both faces and in the middle
 for(const s of[-1,1])for(let k=0;k<4;k++){const a0=k*.3927,a1=(k+1)*.3927,u=W/2*Math.cos((a0+a1)/2),y0=g+H-W/2*.72+W/2*.72*Math.sin(a0);b(k%2?S2:ST,s*(u+(W/2-u)/2+.35),0,y0,Math.max(.7,W/2-u+.7),g+H+2.3-y0,t+.02)}
 b(ST,0,0,g+H,W+1,2.3,t+.02);
 soft(()=>{for(const v of[t/2+.12,-t/2-.12]){for(let k=0;k<=12;k++){const a=k/12*3.1416,u=Math.cos(a)*(W/2+.2),yy=g+H-W/2*.72+Math.sin(a)*W/2*.74;b(k==6?GO:DD,u,v,yy-.5,1.15,k==6?2:1.25,.6)}
   for(const s of[-1,1])b(DD,s*(W/2+.45),v,g,.95,H-W/2*.72,.6)}
  // the arms of the city over the arch
  if(outer){b(DK,0,t/2+.5,g+H+3.2,6.4,6.6,.5);b(CL[0],0,t/2+.8,g+H+3.9,5,5.2,.2,3);b(GO,0,t/2+.95,g+H+6.2,.5,2.4,.12,3);b(GO,0,t/2+.95,g+H+7.1,2.6,.5,.12,3);for(const s of[-1,1])b(GO,s*1.3,t/2+.95,g+H+5,.45,1.3,.12,3)}
  for(const s of[-1,1])for(const v of[-t/4,t/4]){const p=at(s*(W/2-.3),v);cyl(0xffb040,p[0],g+4.6,p[1],.2,.05,.7,6,5);cyl(IR,p[0],g+4,p[1],.09,.12,.6,5,3)}});for(const v of[-t/4,t/4]){const p=at(W/2-.4,v);lamps.push([p[0],g+5.2,p[1],0])}
 for(const s of[-1,1]){const p=at(s*(W/2+1.1),-t/2-1);RAMP.posts.push({x:p[0],z:p[1],y:hy(...p),a:Math.atan2(-nz,-nx),gate:1});const p2=at(s*(W/2+1.4),t/2+R*1.9);RAMP.posts.push({x:p2[0],z:p2[1],y:hy(...p2),a:Math.atan2(nz,nx),gate:1})}
 RAMP.gates.push({x,z,y:g,r,nx,nz,C,S,W,H,t,outer,open:1,k:1,i:RAMP.gates.length})}
// ---- furniture of the gallery, drawn as crowds
const KIT={bunk(){for(const y of[.35,1.55]){box(WDK,0,y,0,2.1,.14,1,0,2);box(0x8a8272,0,y+.14,0,2,.16,.92,0,3);box(CL[0],-.25,y+.27,0,1.3,.06,.96,0,3);box(0xe6dfcc,.8,y+.3,0,.36,.12,.7,0,3)}for(const a of[-1,1])for(const c of[-1,1])box(WD,a*1.02,0,c*.47,.1,2.1,.1,0,2);box(WD,-1.2,0,.85,.7,.5,.5,0,2)},
 table(){box(WD,0,.72,0,1,.1,2.4,0,2);for(const s of[-1,1]){box(WDK,0,0,s*.95,.7,.72,.12,0,2);box(WDK,s*.85,.4,0,.32,.08,2.1,0,2);for(const e of[-1,1])box(WDK,s*.85,0,e*.8,.26,.4,.1,0,2)}cyl(0xb08a50,.2,.82,.4,.1,.12,.18,7,3);cyl(0xd8cfba,-.2,.82,-.3,.2,.22,.05,8,3);box(0xc48a4a,-.15,.86,-.3,.28,.12,.18,.3,3);cyl(0xf0e4c0,.1,.82,-.75,.05,.05,.22,5,3);cyl(0xffb040,.1,1.04,-.75,.04,.01,.12,4,5)},
 rack(){box(WD,0,.3,0,.14,.12,2.4,0,2);box(WD,0,1.6,0,.14,.12,2.4,0,2);for(const s of[-1,1])box(WDK,0,0,s*1.2,.2,2,.14,0,2);for(let i=0;i<5;i++){const z=-.95+i*.48;if(i%2){tube(WDK,[[-.08,0,z],[-.02,2.5,z]],.035,.035,4,2);cyl(0xb8c0c4,-.02,2.5,z,.07,.01,.34,4,3)}else{box(0xb8c0c4,-.12,.5,z,.03,1.2,.09,0,3);box(GO,-.12,.44,z,.06,.06,.3,0,3);box(WDK,-.12,.22,z,.05,.22,.05,0,3)}}cyl(CL[0],-.3,.35,.2,.42,.42,.07,10,3)},
 chest(){box(WD,0,0,0,.7,.55,1.2,0,2);box(IR,0,.55,0,.74,.1,1.24,0,3);box(GO,-.37,.35,0,.05,.18,.16,0,3);cyl(WD,.1,0,1.1,.3,.3,.8,8,2);cyl(IR,.1,.2,1.1,.32,.32,.06,8,3);cyl(IR,.1,.56,1.1,.32,.32,.06,8,3);cyl(0x9a7a4a,.05,0,-1,.36,.26,.7,7,3)}};
export function furnish(S){const M=mat();for(const k in KIT){const L=RAMP.kits.filter(q=>q[0]==k);if(!L.length)continue;const g=into(new Buf(900),()=>soft(KIT[k])).geo(),cells=new Map();for(const q of L){const c=Math.floor(q[1]/500)*999+Math.floor(q[3]/500);cells.has(c)?cells.get(c).push(q):cells.set(c,[q])}
  const O=new T.Object3D();for(const Q of cells.values()){const m=new T.InstancedMesh(g,M,Q.length);Q.forEach((q,i)=>{O.position.set(q[1],q[2],q[3]);O.rotation.set(0,-q[4]+(q[5]%5?0:.04),0);O.updateMatrix();m.setMatrixAt(i,O.matrix)});m.receiveShadow=true;m.userData.near=130;S.add(m)}}}
// ---- the leaves and the portcullis of each gate move; what you bump into moves with them
export function gateLeaves(S,bump){const M=mat();for(const G of RAMP.gates){const w=G.W/2,h=G.H-1.2,g=new T.Group(),leaf=s=>{const b=into(new Buf(400),()=>soft(()=>{for(let i=0;i<5;i++)box(i%2?WD:0x5f4128,s*(w*(i+.5)/5),0,0,w/5+.02,h,.45,0,2);for(const y of[.12,.5,.84]){box(IR,s*w/2,h*y,.26,w*.98,.35,.1,0,3);box(IR,s*w/2,h*y,-.26,w*.98,.35,.1,0,3)}for(let i=0;i<4;i++)for(const y of[.25,.4,.62,.75])cyl(IR,s*w*(i+.7)/4.6,h*y,.24,.1,.1,.14,5,3);const R0=[];for(let i=0;i<=10;i++){const a=i*.6283;R0.push([s*w*.82+Math.cos(a)*.42,h*.36+Math.sin(a)*.42,.42])}tube(GO,R0,.07,.07,5,3)})).geo(),m=new T.Mesh(b,M);m.position.set(-s*w,0,0);m.castShadow=m.receiveShadow=true;g.add(m);return m};
  G.L=[leaf(1),leaf(-1)];const pc=new T.Mesh(into(new Buf(500),()=>soft(()=>{for(let i=0;i<=8;i++){const u=(i/8-.5)*(G.W-.6);box(IR,u,0,0,.24,G.H,.24,0,3);cyl(IR,u,-.7,0,.02,.17,.7,4,3)}for(let j=0;j<6;j++)box(IR,0,.8+j*G.H/6,0,G.W-.6,.22,.3,0,3)})).geo(),M);pc.position.set(0,0,-G.t*.3);pc.castShadow=true;g.add(pc);G.pc=pc;
  g.position.set(G.x,G.y,G.z);g.rotation.y=G.r;if((-G.S*G.nx+G.C*G.nz)<0)g.rotation.y+=Math.PI;S.add(g);G.g=g;
  G.col=bump(G);place(G)}}
const place=G=>{const a=G.k*1.48;G.L[0].rotation.y=a;G.L[1].rotation.y=-a;G.pc.position.y=G.k*(G.H-1.4);if(G.col)G.col.y1=G.k>.6?G.y-90:G.y+G.H};
export function gateTick(d){for(const G of RAMP.gates){const t=G.open?1:0;if(G.k!=t){G.k=t>G.k?Math.min(1,G.k+d/2.6):Math.max(0,G.k-d/2);place(G)}}}
