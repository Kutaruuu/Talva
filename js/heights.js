// The outer wall of 王都, which runs along the mountain tops, and the great stairs that lead up to it.
// Nothing here stands on a flat drawing board: the walk climbs with the ridge in steps of its own, every stretch of masonry reaches down into the rock below its lowest corner.
import {box,cyl,soft,face,solid,lamps,hy,tube,CCX,CCZ,onRoad,pads,inside} from './core.js';
import {RAMP,mount,wayIn,gate,stairs} from './rampart.js';
const ST=0xa39f95,S2=0x938e83,DK=0x75716a,DD=0x5b5750,LT=0xb3ab9b,BLK=0x241c16,WD=0x6a4a2e,IR=0x3a3d42,GO=0xc9a24a,RF=0x7a4136,CL=[0x3f5f78,0x8e2f2a];
const RISE=.42,SLOPE=.62;
const miter=(n,k)=>{const x=n[0]+k[0],z=n[1]+k[1],l=Math.hypot(x,z)||1,c=Math.max(.42,(x*n[0]+z*n[1])/l);return[x/l/c,z/l/c]};
// a stretch between two points of the line whose top and bottom may both slope: v0 v1 across, [y0a,y0b] below, [y1a,y1b] above
const beam=(c,q,v0,v1,y0,y1,o={})=>{const P=(e,k,v,y)=>[e.x+k[0]*v,y,e.z+k[1]*v],{a,b}=q,A0=P(a,a.m,v0,y0[0]),A1=P(a,a.m,v1,y0[0]),B0=P(b,b.m,v0,y0[1]),B1=P(b,b.m,v1,y0[1]),t0=o.t0??v0,t1=o.t1??v1,C0=P(a,a.m,t0,y1[0]),C1=P(a,a.m,t1,y1[0]),D0=P(b,b.m,t0,y1[1]),D1=P(b,b.m,t1,y1[1]),m=o.m||0;
 const f=q.sg>0?face:(p,q,r,s,c,m)=>face(q,p,s,r,c,m);f(A1,B1,D1,C1,c,m);f(B0,A0,C0,D0,c,m);f(C1,D1,D0,C0,c,m);if(o.bot)f(A0,B0,B1,A1,c,m);if(o.ca)f(A0,A1,C1,C0,c,m);if(o.cb)f(B1,B0,D0,D1,c,m);
 // what one bumps into and stands on follows the mitre: at a bend the outer side is longer than the inner, so it is laid in strips
 if(o.hit){const h=Math.min(...y1),lo=Math.max(...y0)-(o.bot?0:6),C=(b.x-a.x)/q.l,S=(b.z-a.z)/q.l,ka=a.m[0]*C+a.m[1]*S,kb=b.m[0]*C+b.m[1]*S,n=Math.max(1,Math.min(24,Math.ceil(Math.max(Math.abs(ka),Math.abs(kb))*Math.abs(v1-v0)/.55)));for(let i=0;i<n;i++){const s=v0+(v1-v0)*i/n,e=v0+(v1-v0)*(i+1)/n,v=(s+e)/2,u0=-q.l/2+Math.min(ka*s,ka*e)-(n>1?.08:.3),u1=q.l/2+Math.max(kb*s,kb*e)+(n>1?.08:.3);if(u1-u0<.1)continue;const u=(u0+u1)/2;solid((a.x+b.x)/2+C*u+q.nx*v,(a.z+b.z)/2+S*u+q.nz*v,u1-u0,Math.abs(e-s),q.r,lo,h)}}};
// great stairs that lead to the wall itself and not to a castle: there has to be a way in where they arrive
export const HEADS=[],H8=9.5;
export function ridgeWall(pts,h,t,gates,o){const{skip,ends=[]}=o,W=t/2,cum=[0];for(let i=1;i<pts.length;i++)cum.push(cum[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));const T=cum.at(-1),at=s=>{let i=1;while(i<cum.length-1&&cum[i]<s)i++;const k=(s-cum[i-1])/(cum[i]-cum[i-1]||1),a=pts[i-1],b=pts[i];return[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]};
 // where along the line a gate stands
 const GS=gates.map(g=>{let b=0,bd=1e9;for(let s=0;s<T;s+=.5){const p=at(s),d=Math.hypot(p[0]-g[0],p[1]-g[1]);if(d<bd){bd=d;b=s}}return b});
 const S=new Set([0,T]);for(const c of cum)if(!GS.some(g=>Math.abs(g-c)<20))S.add(c);for(const g of GS)for(const e of[-34,-24,-13.5,0,13.5,24,34])if(g+e>0&&g+e<T)S.add(g+e);if(T>20){S.add(8);S.add(T-8)}
 let L=[...S].sort((a,b)=>a-b).filter((s,i,A)=>!i||s-A[i-1]>.05);{const M=[L[0]];for(let i=1;i<L.length;i++){const d=L[i]-L[i-1],n=Math.max(1,Math.round(d/7));for(let k=1;k<=n;k++)M.push(L[i-1]+d*k/n)}L=M.filter((s,i)=>i==0||i==M.length-1||s-M[i-1]>1.2||cum.includes(s))}
 const N=L.map(s=>{const p=at(s);return{s,x:p[0],z:p[1]}});const mid=N[N.length>>1];
 const Q=[];for(let i=1;i<N.length;i++){const a=N[i-1],b=N[i],l=Math.hypot(b.x-a.x,b.z-a.z);Q.push({a,b,l,C:(b.x-a.x)/l,S:(b.z-a.z)/l,x:(a.x+b.x)/2,z:(a.z+b.z)/2,i:i-1})}
 const m0=Q[Q.length>>1],sg=(-m0.S*(m0.x-CCX)+m0.C*(m0.z-CCZ))>0?1:-1;for(const q of Q){q.sg=sg;q.nx=-q.S*sg;q.nz=q.C*sg;q.r=-Math.atan2(q.S,q.C)}
 N.forEach((p,i)=>{const a=Q[i-1],b=Q[i],n=a&&b?miter([a.nx,a.nz],[b.nx,b.nz]):a?[a.nx,a.nz]:[b.nx,b.nz];p.m=n;const v=[-1.15,-.6,0,.6,1.15].map(k=>hy(p.x+n[0]*W*k,p.z+n[1]*W*k));p.g=Math.max(...v);p.lo=Math.min(...v)-5;p.y=p.g+h});
 for(const q of Q){const v=[-.6,0,.6].map(k=>hy(q.x+q.nx*W*k,q.z+q.nz*W*k));q.g=Math.max(...v,(q.a.g+q.b.g)/2-9);q.lo=Math.min(...v)-5}
 // how sharply the wall turns at each point
 N.forEach((p,i)=>{const a=Q[i-1],b=Q[i];p.bend=a&&b?Math.acos(Math.max(-1,Math.min(1,a.C*b.C+a.S*b.S))):0});
 // towers every hundred metres, away from gates and castles
 const nt=Math.max(0,Math.round((T-70)/105)),TW=[];for(let i=0;i<nt;i++){const s=35+(T-70)*(i+.5)/nt;let b=null;for(let j=1;j<N.length-1;j++){const d=Math.abs(N[j].s-s);if(!GS.some(g=>Math.abs(g-N[j].s)<46)&&N[j].s>26&&N[j].s<T-26&&N[j].bend<.1&&(!b||d<b.d))b={d,j}}if(b&&!TW.includes(b.j))TW.push(b.j)}
 // what has to be level: at a gate, through a tower, before a castle door
 const flat=[];for(const g of GS)flat.push(N.map((p,i)=>i).filter(i=>Math.abs(N[i].s-g)<25));for(const j of TW)flat.push([j-1,j,j+1]);N.forEach((p,i)=>{if(p.bend>.14&&i>2&&i<N.length-3)flat.push(p.bend>.25?[i-2,i-1,i,i+1,i+2]:[i-1,i,i+1])});flat.push([0,1],[N.length-2,N.length-1]);
 const Y=N.map(p=>p.y),lim=()=>{for(let k=0;k<14;k++){for(let i=1;i<Y.length;i++)Y[i]=Math.max(Y[i],Y[i-1]-SLOPE*(N[i].s-N[i-1].s));for(let i=Y.length-2;i>=0;i--)Y[i]=Math.max(Y[i],Y[i+1]-SLOPE*(N[i+1].s-N[i].s));for(const f of flat){const m=Math.max(...f.map(i=>Y[i]));for(const i of f)Y[i]=m}}};lim();
 ends.forEach((e,j)=>{if(!e)return;const i=j?Y.length-1:0,l=e.L.reduce((a,b)=>Math.abs(b[0]-Y[i])<Math.abs(a[0]-Y[i])?b:a),f=flat.at(j?-1:-2);
  for(let k=0;k<Y.length;k++){const d=Math.max(0,Math.abs(N[k].s-N[i].s)-Math.abs(N[f[0]].s-N[f.at(-1)].s))*SLOPE;Y[k]=Math.max(l[0]-d,Math.min(l[0]+d,Y[k]))}e.hole(l[0],l[1]);Q[j?Q.length-1:0].end=j?1:-1});
 N.forEach((p,i)=>p.y=Y[i]);
 for(const q of Q){q.y=Math.min(q.a.y,q.b.y);q.dy=q.b.y-q.a.y;q.off=skip(q.x,q.z);const gs=GS.findIndex(g=>(q.a.s+q.b.s)/2>g-13.5&&(q.a.s+q.b.s)/2<g+13.5);if(gs>=0){q.over=1;const G=gates[gs];q.gy=hy(...G);q.gh=21.2}}
 for(const j of TW){Q[j-1].tw=Q[j].tw=1}
 Q.forEach((q,i)=>{if(!q.off)span(q,i,Q[i-1],Q[i+1],t,h)});for(const j of TW)if(!Q[j].off)tower(N[j],Q[j-1],Q[j],t,Y[j]);
 // doors into the castles, gates, a way up from the ground, engines
 for(const q of Q)if(q.end&&!q.off)wayIn({...q,ta:0},t);
 GS.forEach((g,k)=>{const p=at(g),q=Q.find(q=>q.a.s<=g+.01&&q.b.s>=g-.01),j=N.findIndex(n=>Math.abs(n.s-g)<.1);gate({...q,x:p[0],z:p[1],g:hy(...p),y:Y[Math.max(0,j)]},t,h,true,0)});
 const level=q=>Math.abs(q.dy)<.06&&!q.over&&!q.tw&&!q.end&&!q.off&&q.l>5;
 for(const H of HEADS){let b=null;for(const q of Q){if(q.off||q.over||q.tw||q.end||Math.abs(q.dy)>.9||q.l<5)continue;const p=[q.x-q.nx*(W+5),q.z-q.nz*(W+5)],ah=(p[0]-H[0])*H.dir[0]+(p[1]-H[2])*H.dir[1];if(ah<9)continue;const d=Math.hypot(p[0]-H[0],p[1]-H[2])+Math.abs(hy(...p)-H[1])*3+Math.abs(q.dy)*6;if(d<120&&(!b||d<b.d)&&q.y-hy(...p)<h+22)b={d,q}}if(b&&!(H.d<=b.d)){H.d=b.d;const q=b.q;q.mt=1;stairs({...q},t,h,1);H.door=RAMP.doors.at(-1)}}
 let ls=-999;Q.forEach((q,i)=>{if(q.mt||Q[i-1]?.mt||Q[i-2]?.mt)return;const near=GS.some(g=>Math.abs(Math.abs(q.a.s+q.l/2-g)-28)<6);if(level(q)&&near||(!q.over&&!q.off&&Q[i+1]&&TW.includes(i+2)&&level(q))){mount({...q},t,true,near?'gate':'ridge',false);q.mt=1}});
 // and the engines of the long wall itself, a hundred paces apart, wherever the walk is near enough to level
 // The flattest places are kept for the great trebuchets
 const flat9=q=>q&&Math.abs(q.dy)<.42&&!q.over&&!q.tw&&!q.end&&!q.off&&!q.mt&&q.l>5,free9=q=>q&&!q.over&&!q.tw&&!q.end&&!q.off&&!q.mt,MT=Q.filter(q=>q.mt).map(q=>q.a.s),far9=(q,d)=>!MT.some(s=>Math.abs(s-q.a.s)<d);
 const C9=Q.map((q,i)=>{const a=Q[i-1],b=Q[i+1];if(!free9(a)||!free9(q)||!free9(b)||a.l<5||b.l<5)return null;const y=[a.a.y,a.b.y,q.a.y,q.b.y,b.a.y,b.b.y],hi=Math.max(...y),k=Math.min(a.nx*q.nx+a.nz*q.nz,b.nx*q.nx+b.nz*q.nz);return k>.965&&hi-Math.min(...y)<2.6?[hi-Math.min(...y),q,hi]:null}).filter(Boolean).sort((a,b)=>a[0]-b[0]),TB=[];
 for(const[,q,hi]of C9){if(TB.length>=Math.max(1,Math.round(Q.length/70)))break;if(!far9(q,34)||TB.some(s=>Math.abs(s-q.a.s)<260))continue;mount({...q},t,true,'ridge','treb',hi);q.mt=1;MT.push(q.a.s);TB.push(q.a.s)}
 let lm=-999;Q.forEach((q,i)=>{if(!flat9(q)||q.a.s-lm<96||!far9(q,40)||q.l<7)return;mount({...q},t,true,'ridge',false,Math.max(q.a.y,q.b.y));q.mt=1;MT.push(q.a.s);lm=q.a.s});
 // ledges outside the wall wherever there is still room, also where the walk climbs a little
 Q.forEach((q,i)=>{if(!free9(q)||q.st||Math.abs(q.dy)>1.5||q.l<6.5||!far9(q,31))return;const X9=q.x+q.nx*(W+5),Z9=q.z+q.nz*(W+5);if(hy(X9,Z9)>q.y-2.5)return;mount({...q},t,true,'ledge',false,Math.max(q.a.y,q.b.y),true);q.mt=1;MT.push(q.a.s)});
 // a stair house where the ground inside is not far below: beside every gate, and otherwise every quarter mile
 Q.forEach((q,i)=>{if(q.mt||!level(q)||q.a.s-ls<230&&!GS.some(g=>Math.abs(q.a.s-g)<60&&ls<g-60))return;const p=[q.x-q.nx*(W+5),q.z-q.nz*(W+5)];if(onRoad(...p,5)||q.y-hy(...p)>h+16||HEADS.some(H=>H.door&&Math.hypot(H.door.g[0]-p[0],H.door.g[2]-p[1])<45))return;stairs({...q},t,h,1);q.st=1;ls=q.a.s});
 const id=RAMP.walk.length;RAMP.walk.push({id,outer:true,t,P:N.map((p,i)=>{const q=Q[Math.min(i,Q.length-1)];return{x:p.x,y:p.y,z:p.z,nx:q.nx,nz:q.nz,g:p.g,F:p.y,over:q.over}}),ridge:1})}
function span(q,i,p,s,t,h){const W=t/2,{a,b,l,C,S,nx,nz,r}=q,ya=a.y,yb=b.y,lo=q.over?q.gy+q.gh:Math.min(a.lo,b.lo,q.lo),c=ST,bb=(c,u,v,Y,w,H,d,m=0,tx=1,tz=1)=>box(c,q.x+C*u+nx*v,Y,q.z+S*u+nz*v,w,H,d,r,m,tx,tz),yu=u=>ya+(yb-ya)*(u/l+.5),ends={ca:!p||p.off||!!p.over!=!!q.over,cb:!s||s.off||!!s.over!=!!q.over};
 beam(c,q,-W,W,[lo,lo],[ya-.02,yb-.02],{bot:q.over,hit:1,...ends});
 if(!q.over){const g=[Math.max(a.g,q.g-3)+2.4,Math.max(b.g,q.g-3)+2.4];beam(DK,q,-W-1,W+1,[lo,lo],g,{t0:-W-.08,t1:W+.08})}
 // the ledge under the walk, the breastwork outside, the low wall inside, teeth that climb with them
 beam(DK,q,-W-.75,W+.75,[ya-1.1,yb-1.1],[ya-.03,yb-.03],{bot:1,...ends});
 beam(c,q,W+.05,W+.74,[ya-.1,yb-.1],[ya+1.2,yb+1.2],{...ends,hit:1});beam(c,q,-W-.7,-W-.12,[ya-.1,yb-.1],[ya+.95,yb+.95],{...ends,hit:1});
 const k=Math.max(2,Math.round(l/2.7));for(let j=0;j<k;j++){const u=((j+.5)/k-.5)*l;bb(c,u,W+.4,yu(u)+.9,1.45,1.45,.78)}
 // the steps of the walk
 // each step runs from mitre to mitre, so that they turn with the wall and leave no wedge open at a bend
 const n=Math.round(Math.abs(q.dy)/RISE);if(n){const up=q.dy>0,y0=Math.min(ya,yb),H=Math.abs(q.dy)/n,V=W-.1,E=(f,v)=>{const k=up?f:1-f;return[(a.x+a.m[0]*v)*(1-k)+(b.x+b.m[0]*v)*k,(a.z+a.m[1]*v)*(1-k)+(b.z+b.m[1]*v)*k]},g=(q.sg>0)==up?face:(a,b,c,d,e,m)=>face(b,a,d,c,e,m),ka=a.m[0]*C+a.m[1]*S,kb=b.m[0]*C+b.m[1]*S,m=Math.max(1,Math.ceil(Math.max(Math.abs(ka),Math.abs(kb))*W*2/.5));
  for(let j=0;j<n;j++){const Y=y0+(j+.5)*H,f=j/n,e=(j+1)/n,P=(k,v,y)=>{const p=E(k,v);return[p[0],y,p[1]]};g(P(f,V,Y),P(e,V,Y),P(e,-V,Y),P(f,-V,Y),j%2?LT:S2,0);g(P(f,-V,Y-H-.02),P(f,V,Y-H-.02),P(f,V,Y),P(f,-V,Y),DD,0);
   for(let i=0;i<m;i++){const v=-V+2*V*(i+.5)/m,p=E(f,v),k=E(e,v),l9=(k[0]-p[0])*C+(k[1]-p[1])*S;if(l9*(up?1:-1)<.02)continue;solid((p[0]+k[0])/2,(p[1]+k[1])/2,Math.abs(l9)+.03,2*V/m,r,Y-1.2,Y)}}}
 soft(()=>{if(!q.over&&!q.tw){if(i%2)bb(BLK,0,W+.02,q.g+h*.36,.42,2.4,.1,3);bb(BLK,l*.22,W+.02,Math.min(ya,yb)-6,.42,2.2,.1,3);if(i%3==0){bb(0xf0b860,0,-W-.03,Math.min(ya,yb)-5.4,.8,1.7,.12,4);bb(DD,0,-W-.1,Math.min(ya,yb)-3.6,1.3,.3,.3)}
   if(i%7==3){const y=Math.min(ya,yb);bb(CL[(i/7|0)%2],0,W+.8,y-10.6,2.6,8.6,.08,3);bb(GO,0,W+.86,y-6.8,1.1,1.1,.08,3)}}
  if(i%4==1&&!q.over&&!q.end){const u=0,f=[q.x+nx*(W-.35),q.z+nz*(W-.35)],Y=yu(u);cyl(IR,f[0],Y+.9,f[1],.07,.07,.9,5,3);cyl(IR,f[0],Y+1.7,f[1],.13,.26,.28,7,3);cyl(0xffb040,f[0],Y+1.92,f[1],.21,.03,.7,6,5);lamps.push([f[0],Y+2.5,f[1],0])}});
 if(!q.over&&!q.tw&&i%4==0){const y=Math.min(ya,yb);bb(DK,0,W+1.5,lo,2.6,(y-lo)*.82,2.8,0,1,.22)}}
// a tower astride the wall: the walk goes straight through it, under a room with a roof
function tower(p,q0,q1,t,y){const C=(q0.C+q1.C),S=(q0.S+q1.S),L=Math.hypot(C,S),c=C/L,s=S/L,sg=q0.sg,nx=-s*sg,nz=c*sg,r=-Math.atan2(s,c),D=t+6.4,w=12.5,b=(k,u,v,Y,W,H,d,m=0,tx=1,tz=1)=>box(k,p.x+c*u+nx*v,Y,p.z+s*u+nz*v,W,H,d,r,m,tx,tz);
 let lo=1e9;for(const u of[-1,0,1])for(const v of[-1,0,1])lo=Math.min(lo,hy(p.x+c*u*w/2+nx*v*D/2,p.z+s*u*w/2+nz*v*D/2));lo-=6;const f=(t-5.2)/2+3.2,H=6.2,gt=Math.max(p.g,hy(p.x+nx*D/2,p.z+nz*D/2));
 for(const e of[-1,1]){b(ST,0,e*(D/2-f/2),lo,w,y+H-lo,f);b(DK,0,e*(D/2+.35),lo,w+1.4,Math.max(3,gt+2.6-lo),.9,0,.96,.2)}
 b(ST,0,0,y+4.7,w,H-4.7,D-2*f+.04);b(DK,0,0,y+H,w+1.5,.9,D+1.5);const k9=Math.abs(Math.round(p.x*3+p.z))%3,tm=k9!=1;
 // the fighting room hangs out over the walls: planks on braces, or stone on corbels. Above it a smaller one, then the roof
 b(tm?0x6a4a2e:ST,0,0,y+H+.9,w+1.6,5.2,D+1.6,tm?2:0);b(tm?RF:DK,0,0,y+H+6.1,w+2.8,1.7,D+2.8,tm?1:0,.7,.78);b(tm?0xc9bca2:LT,0,0,y+H+7.6,w*.64,4.6,D*.7,tm?3:0);
 const T=y+H+12;b(DK,0,0,T-.1,w*.7,.5,D*.76);hipRoof(p.x,T+.3,p.z,w*.86,D*.88,r,k9==2?11.5:8.4);
 soft(()=>{for(const e of[-1,1]){for(let i=0;i<4;i++){const u=(i-1.5)*3.4;b(tm?0x4a3422:DK,u,e*(D/2+.55),y+H-1.4,.5,2.3,1.5,tm?2:0,1,.25);if(tm)b(0x4a3422,u,e*(D/2+.84),y+H+.9,.3,5.2,.1,2)}for(let i=0;i<5;i++){b(DK,e*(w/2+.5),(i-2)*D*.21,y+H-1.2,1.4,2.1,.5,0,.25,1);if(tm)b(0x4a3422,e*(w/2+.84),(i-2)*D*.23,y+H+.9,.1,5.2,.3,2)}
  for(const u of[-2.4,0,2.4]){b(u?BLK:0xf0b860,u,e*(D*.35+.03),y+H+9,1,1.7,.12,u?3:4);if(tm)b(0x4a3422,u*1.45,e*(D*.35+.02),y+H+7.6,.24,4.6,.1,2)}for(const v of[-.2,.2])b(BLK,e*(w*.32+.03),v*D,y+H+9,.12,1.7,1,3)}
  // stones that stand out, a sloping foot
  for(const e of[-1,1])for(let i=0;i<14;i++){const u=((i*37%23)/23-.5)*(w-2),Y=lo+8+((i*53+(k9*7))%29)/29*(y-lo-12);if(Y>y-2)continue;b([S2,LT,DD][i%3],u,e*(D/2+.05),Y,1.5+(i%3)*.4,.7,.5)}});
 b(S2,0,D/2+.1,lo,w+.8,Math.max(3,(y-lo)*.34),4.6,0,.94,.06);
 soft(()=>{for(const e of[-1,1]){for(const u of[-3.6,0,3.6]){b(DD,u,e*(D/2+.84),y+H+1.7,1.9,3,.1);b(u?BLK:0xf0b860,u,e*(D/2+.88),y+H+2,1.1,2.4,.12,u?3:4)}for(let k=0;k<4;k++)b(DK,-4.5+k*3,e*(D/2+.35),y+H-1.4,.8,1.4,.9,0,1,.3);b(CL[e>0?1:0],0,e*(D/2+.06),y-7.4,3.2,9.6,.1,3);b(GO,0,e*(D/2+.12),y-3,1.4,1.4,.1,3);b(BLK,-4,e*(D/2+.03),y-1.5,.5,2.6,.1,3);b(BLK,4,e*(D/2+.03),y-1.5,.5,2.6,.1,3)}
  for(const e of[-1,1]){for(const v of[-5,0,5])b(BLK,e*(w/2+.84),v,y+H+2,.12,2.4,1.1,3);b(DD,e*(w/2+.05),0,y+4.3,.4,.8,5.8);b(GO,e*(w/2+.2),0,y+4.9,.12,.8,.8,3)}
  for(const e of[-1,1])for(const v of[-1,1]){const x=p.x+c*e*(w/2+.35)+nx*v*3.4,z=p.z+s*e*(w/2+.35)+nz*v*3.4;cyl(IR,x,y+2.4,z,.12,.22,.4,6,3);cyl(0xffb040,x,y+2.75,z,.2,.03,.7,6,5);if(v>0)lamps.push([x,y+3.3,z,0])}
  cyl(GO,p.x,T+(k9==2?11.4:8.3),p.z,.18,.04,2,5,3)})}
function hipRoof(x,y,z,w,d,r,h){const C=Math.cos(r),S=Math.sin(r),P=(u,v,Y)=>[x+u*C+v*S,Y,z-u*S+v*C],a=P(-w/2,-d/2,y),b=P(w/2,-d/2,y),e=P(w/2,d/2,y),f=P(-w/2,d/2,y),k=Math.max(0,d-w)/2,A=P(0,-k,y+h),B=P(0,k,y+h);face(b,a,A,A,RF,1);face(f,e,B,B,RF,1);face(a,f,B,A,RF,1);face(e,b,A,B,RF,1);face(a,b,e,f,0x3a2c22,2);solid(x,z,w*.62,d*.7,r,y,y+h*.5)}
// ---- the great stairs. Each is a list of points [x, y, z]: where two follow each other on one level there is a landing
export const GREAT=[];
const under=(x,z,r)=>{let m=hy(x,z);for(let i=0;i<8;i++)m=Math.min(m,hy(x+Math.cos(i*.785)*r,z+Math.sin(i*.785)*r));return m};
export function greatStairs(list){for(const P of list||[]){GREAT.push(P);
  {const H=HEADS.find(H=>H.P===P),e=P.at(-1);
   // to the door in the wall: on over the rise, then a landing before it
   if(H?.door){const{g,n}=H.door;{let a=null,lv=0;for(let k=P.length-2;k>=0&&!a;k--)if(Math.hypot(P[k][0]-e[0],P[k][2]-e[2])>1)a=P[k];for(let k=P.length-2;k>=0&&Math.abs(P[k][1]-e[1])<.05;k--)lv=Math.hypot(P[k][0]-e[0],P[k][2]-e[2]);const l=Math.hypot(e[0]-a[0],e[2]-a[2]),C=(e[0]-a[0])/l,S=(e[2]-a[2])/l,nd=Math.max(0,9.4-lv);let u=0;while(u<nd&&!inside(e[0]+C*(u+7),e[1]+1,e[2]+S*(u+7)))u+=.25;e[0]+=C*u;e[2]+=S*u;H.go=[lv,u]}const M=[g[0]-n[0]*8,g[1]+.02,g[2]-n[1]*8],d=Math.hypot(M[0]-e[0],M[2]-e[2])||1,k=Math.max(.5,Math.min(8,(d-Math.abs(M[1]-e[1])/.75)/2,d*.42)),q=(t,y)=>[e[0]+(M[0]-e[0])*t/d,y,e[2]+(M[2]-e[2])*t/d];H.len=d;const near=d<24,G9=[g[0]+n[0]*1.2,g[1]+.02,g[2]+n[1]*1.2];if(near){const D=Math.hypot(G9[0]-e[0],G9[2]-e[2]),c=Math.max(3,Math.abs(G9[1]-e[1])/.7+.5),t=(D-c-2.5)/D,s=(D-2.5)/D;P.push([e[0]+(G9[0]-e[0])*t,e[1],e[2]+(G9[2]-e[2])*t],[e[0]+(G9[0]-e[0])*s,G9[1],e[2]+(G9[2]-e[2])*s],G9)}else P.push(q(k,e[1]),q(d-k,M[1]),M,G9);e.R=Math.max(5.5,Math.min(8.6,H.go[0]+H.go[1]-.1));
    // the hill is cut back under it
    for(let k=P.length-(near?3:4);k<P.length;k++){const a=P[k-1],b=P[k],l=Math.hypot(b[0]-a[0],b[2]-a[2])||1,C=(b[0]-a[0])/l,S=(b[2]-a[2])/l,m=Math.max(1,Math.ceil(l/5));for(let i=0;i<m;i++){const t=(i+.5)/m,y=Math.min(a[1]+(b[1]-a[1])*i/m,a[1]+(b[1]-a[1])*(i+1)/m);pads.push([a[0]+(b[0]-a[0])*t,a[2]+(b[2]-a[2])*t,l/m/2+3,H8,C,-S,y-.1])}}}
   // to the door of a castle: the landing goes right up to the wall, whatever is left between them
   else{let a=null;for(let k=P.length-2;k>=0&&!a;k--)if(Math.hypot(P[k][0]-e[0],P[k][2]-e[2])>1)a=P[k];const l=Math.hypot(e[0]-a[0],e[2]-a[2]),C=(e[0]-a[0])/l,S=(e[2]-a[2])/l;let u=0;while(u<9&&!inside(e[0]+C*u,e[1]-.7,e[2]+S*u))u+=.25;if(u>.2&&u<9){const q=[e[0]+C*(u+.35),e[1],e[2]+S*(u+.35)];if(Math.abs(P.at(-2)[1]-e[1])<.02&&Math.hypot(P.at(-2)[0]-e[0],P.at(-2)[2]-e[2])>1)P[P.length-1]=q;else P.push(q)}
    // where the floor behind the door lies higher than the landing, a step or two before it
    {const q=P.at(-1);let h=0;while(h<1.7&&inside(q[0]+C*.5,e[1]+h+.05,q[2]+S*.5))h+=.05;if(h>.4&&h<1.65){const n=Math.ceil(h/.4)-1;for(let i=0;i<n;i++){const v=(n-i-.5)*.7+.2;box(i%2?ST:LT,q[0]-C*v,e[1]-.4,q[2]-S*v,.72,h*(i+1)/(n+1)+.4,8,-Math.atan2(S,C))}}}}}
  const W=13,H=W/2;
  // wherever the hill stands higher than the steps it is cut back
  for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],l=Math.hypot(b[0]-a[0],b[2]-a[2]);if(l<.05)continue;const C=(b[0]-a[0])/l,S=(b[2]-a[2])/l,m=Math.max(1,Math.ceil(l/3)),cut=[];for(let k=0;k<m;k++){const x=a[0]+C*l*(k+.5)/m,z=a[2]+S*l*(k+.5)/m,y0=a[1]+(b[1]-a[1])*k/m,y1=a[1]+(b[1]-a[1])*(k+1)/m,y=Math.min(y0,y1);let top=-1e9;for(const v of[-H-1,-H/2,0,H/2,H+1])for(const u of[-1.6,0,1.6])top=Math.max(top,hy(x+C*u-S*v,z+S*u+C*v));if(top>y-.15){const s=i==1&&!k?.8:0;cut.push([x+C*s,z+S*s,l/m/2+1.2-s,H8-1,C,-S,s?y+.1:y-.2])}}pads.push(...cut)}
  // where the street lies lower than the first step, a few more steps lead down to it
  {const a=P[0],b=P.find(q=>Math.hypot(q[0]-a[0],q[2]-a[2])>1),l=Math.hypot(b[0]-a[0],b[2]-a[2]),C=(b[0]-a[0])/l,S=(b[2]-a[2])/l;let y=a[1];for(let k=0;k<14;k++){const x=a[0]-C*(k+.5)*.62,z=a[2]-S*(k+.5)*.62,g=Math.min(...[-1,0,1].map(e=>hy(x-S*e*(H-1),z+C*e*(H-1)))),g1=Math.min(...[-1,0,1].flatMap(e=>[0,1.4].map(q=>hy(x-C*q-S*e*(H-2),z-S*q+C*e*(H-2)))));if(y-g1<=-.15)break;box(k%2?ST:LT,x,g-2,z,.64,y-g+2,W,-Math.atan2(S,C));if(y-g1<=.3)break;y-=.42}}for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],l=Math.hypot(b[0]-a[0],b[2]-a[2]);if(l<.05)continue;const C=(b[0]-a[0])/l,S=(b[2]-a[2])/l,r=-Math.atan2(S,C),nx=-S,nz=C,p=(u,v,y)=>[a[0]+C*u+nx*v,y,a[2]+S*u+nz*v],dy=b[1]-a[1],q={a:{x:a[0],z:a[2],m:[nx,nz]},b:{x:b[0],z:b[2],m:[nx,nz]},l,nx,nz,r,sg:1},turn=k=>{const o=P[k-1],m=P[k],e=P[k+1];if(!o||!e)return false;const d1=Math.atan2(m[2]-o[2],m[0]-o[0]),d2=Math.atan2(e[2]-m[2],e[0]-m[0]);return Math.abs(Math.sin(d1-d2))>.05};
   const node=turn(i-1)||turn(i),foot=v=>{const g=[0,.5,1].map(k=>{const c=p(l*k,v,0);return hy(c[0],c[2])});return[Math.min(a[1]-5,g[0]-4,g[1]-5),Math.min(b[1]-5,g[2]-4,g[1]-5)]};
   if(Math.abs(dy)<.02){face(p(0,H,a[1]),p(l,H,a[1]),p(l,-H,a[1]),p(0,-H,a[1]),0xa89f8d,0);solid((a[0]+b[0])/2,(a[2]+b[2])/2,l+.1,W,r,a[1]-3,a[1]);{const s1=foot(-H),s2=foot(H),b0=[Math.min(s1[0],s2[0]),Math.min(s1[1],s2[1])];beam(ST,q,-H,H,b0,[a[1]-.02,a[1]-.02],{});}soft(()=>{for(let k=1;k*2.6<l;k++)box(DD,...((c)=>[c[0],a[1]-.03,c[2]])(p(k*2.6,0,0)),.08,.045,W-.4,r,0)})}
   else{const n=Math.max(1,Math.round(Math.abs(dy)/RISE)),T=l/n,h=dy/n;for(let j=0;j<n;j++){const y=a[1]+h*(j+1),u=j*T;face(p(u,H,y),p(u+T,H,y),p(u+T,-H,y),p(u,-H,y),j%2?0xaea591:0xa1988a,0);if(h>0)face(p(u,H,y),p(u,-H,y),p(u,-H,y-h),p(u,H,y-h),0x7d766a,0);else face(p(u,-H,y-h),p(u,H,y-h),p(u,H,y),p(u,-H,y),0x7d766a,0);const c=p(u+T/2,0,0);solid(c[0],c[2],T+.04,W,r,y-2.4,y)}}
   // side walls that rise with the steps; open where the way turns
   if(!(node&&Math.abs(dy)<.02))for(const s of[-1,1]){const v0=s>0?H:-H-1,v1=s>0?H+1:-H;{const F=foot(s*(H+1));beam(S2,q,v0,v1,F,[a[1]+.95,b[1]+.95],{ca:1,cb:1,hit:1});const D=(a[1]+b[1]-F[0]-F[1])/2;if(D>13)for(const k of[.25,.75]){const c=p(l*k,s*(H+1.6),0),y=a[1]+dy*k;box(ST,c[0],hy(c[0],c[2])-4,c[2],3,Math.max(1,y-1.5-hy(c[0],c[2])+4),3.4,r,0,.9,.35)}}soft(()=>beam(LT,q,v0-.12,v1+.12,[a[1]+.9,b[1]+.9],[a[1]+1.13,b[1]+1.13],{bot:1,ca:1,cb:1}))}
   // fire at the head and the foot of every flight
   if(Math.abs(dy)>.02)for(const e of[a,b])for(const s of[-1,1]){const x=e[0]+nx*s*(H+.5),z=e[2]+nz*s*(H+.5);{const y0=Math.min(e[1]-5,hy(x,z)-3);box(ST,x,y0,z,1.7,e[1]+1.9-y0,1.7,r)}soft(()=>{box(LT,x,e[1]+1.9,z,2,.24,2,r);cyl(IR,x,e[1]+2.14,z,.22,.6,.5,8,3);cyl(0xffb040,x,e[1]+2.6,z,.44,.05,1.2,6,5)});if(s>0)lamps.push([x,e[1]+3.6,z,0])}
   // a round platform where the way turns
   if(turn(i)){const H=b.R?b.R-2.3:W/2;{const y0=Math.min(b[1]-7,under(b[0],b[2],H+3)-4);cyl(ST,b[0],y0,b[2],H+2.6+(b[1]-y0)*.03,H+2.3,b[1]-2.6-y0,18);cyl(ST,b[0],b[1]-2.6,b[2],H+2.2,H+2.2,2.56,18)};soft(()=>cyl(LT,b[0],b[1]-.3,b[2],H+2.45,H+2.45,.24,18,0))}}}}
