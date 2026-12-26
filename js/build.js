// Castles, the royal capital, 芒果城, the bandit camp, ruins, docks.
import {hy,sea,wx,wz,rng,solid,post,blocked,plats,box,cyl,gable,hip,dome,blob,tube,face} from './core.js';
const ST=0xd3c6aa,DK=0x9a8c72,RF=0xb05a42,SL=0x5a6f7e,FREE=0xb5b09c,WD=0x6a4a2e,WDK=0x4a3422,BLK=0x241c16,RU=0x7d746b,RUK=0x5a524c;
export const flags=[],smokes=[],fires=[],mills=[],people=[];
const R=rng(4242);
const W2=(x1,z1,x2,z2)=>[Math.hypot(x2-x1,z2-z1),-Math.atan2(z2-z1,x2-x1)];
function rubble(x,z,n,s,c=RU){for(let i=0;i<n;i++){const a=R()*6.28,d=Math.sqrt(R())*s,X=x+Math.cos(a)*d,Z=z+Math.sin(a)*d,k=.6+R()*1.9;if(sea(X,Z)<1)continue;box(i%3?c:RUK,X,hy(X,Z)-.4,Z,k*1.4,k*.8+.3,k,R()*3)}}
export function tower(x,y,z,r,h,roof,rc=RF,c=ST){cyl(c,x,y-14,z,r*1.12,r,h+14,12);cyl(DK,x,y+h,z,r,r*1.16,1.6,12);cyl(c,x,y+h+1.6,z,r*1.16,r*1.16,1.6,12);
 for(let i=0;i<12;i+=2){const a=(i+.5)/12*6.283;box(c,x+Math.cos(a)*r*1.05,y+h+3.2,z+Math.sin(a)*r*1.05,1.5,1.6,1.1,-a+1.571)}
 for(let k=8;k<h-3;k+=11)for(let i=0;i<4;i++){const a=i*1.571+k*.4;box(BLK,x+Math.cos(a)*r*1.01,y+k,z+Math.sin(a)*r*1.01,.7,2.4,.7,-a+1.571,(i+k)%3?3:4)}
 if(roof)cyl(rc,x,y+h+3.2,z,r*1.12,0,r*2.3,12,1);post(x,z,r*1.13)}
function gateway(x,z,r,h,c=ST,w=11){const C=Math.cos(r),S=Math.sin(r),y=hy(x,z);for(const s of[-1,1]){const u=s*(w/2+4.2);tower(x+u*C,y,z-u*S,4.4,h*1.25,1,RF,c)}
 box(c,x,y+h*.62,z,w+1,h*.42,5,r);box(DK,x,y+h*1.04,z,w+1,1,6,r);for(let i=-2;i<=2;i++)box(c,x+i*2.3*C,y+h*1.04+1,z-i*2.3*S,1.2,1.5,5.6,r);
 for(const s of[-1,1])for(const k of[0,1]){const u=s*(w/2-.6-k*.9);box(c,x+u*C,y+h*(.62-.12*(2-k)),z-u*S,1.2+k,h*.13*(2-k),5,r)}
 for(const s of[-1,1]){const u=s*(w/2-.3),a=r+s*1.25;box(WD,x+u*C+Math.sin(r)*3.6,y,z-u*S+Math.cos(r)*3.6,.5,h*.6,4.6,r+s*.35,2)}}
// battlemented wall that follows the ground; gates are gaps with towers and an arch
export function wall(x1,z1,x2,z2,h,t,gates=[],ruin=0,c=ST){const[L,r]=W2(x1,z1,x2,z2),C=(x2-x1)/L,S=(z2-z1)/L,n=Math.max(1,Math.round(L/7)),l=L/n,G=[];
 for(const g of gates){const u=(g[0]-x1)*C+(g[1]-z1)*S,v=Math.abs(-(g[0]-x1)*S+(g[1]-z1)*C);if(u>-2&&u<L+2&&v<16)G.push(u)}
 for(const u of G){if(!ruin){gateway(x1+C*u,z1+S*u,r,h,c);continue}for(const s of[-1,1]){const x=x1+C*(u+s*10.5),z=z1+S*(u+s*10.5),y=hy(x,z);cyl(c,x,y-9,z,5.6,5,h*(1.5+s*.35),12,0,0);for(let i=0;i<7;i++){const a=i*.9;box(c,x+Math.cos(a)*4.3,y-9.2+h*(1.5+s*.35),z+Math.sin(a)*4.3,3.6,R()*5,1.6,-a+1.571)}post(x,z,5.4)}rubble(x1+C*u,z1+S*u,16,13,c)}
 for(let i=0;i<n;i++){const u=(i+.5)*l;if(G.some(g=>Math.abs(g-u)<8+l*.3))continue;const x=x1+C*u,z=z1+S*u;let H=h;if(ruin){const q=R();if(q<.24){rubble(x,z,5,5,c);continue}H=h*(q<.55?.2+R()*.35:.55+R()*.4)}
  const y=hy(x,z);box(c,x,y-9,z,l+.3,H+9,t,r);solid(x,z,l+.6,t,r);if(ruin){box(c,x+C*l*.2,y+H,z+S*l*.2,l*.45,R()*3,t*.8,r);continue}
  box(DK,x,y+H-1.6,z,l+.3,.7,t+.8,r);const k=Math.max(1,Math.round(l/3.4));for(let j=0;j<k;j++)for(const s of[-1,1]){const q=((j+.5)/k-.5)*l;box(c,x+C*q-S*s*(t/2-.45),y+H,z+S*q+C*s*(t/2-.45),1.7,1.7,.9,r)}
  if(i%2)box(BLK,x,y+H*.5,z,.6,2,t+.15,r,3)}}
// plan frame: plan px -> world
let F;const frame=(px,py,cx,cz,a=0)=>F={px,py,cx,cz,a,c:Math.cos(a),s:Math.sin(a)};const X_=1.17,Y_=1.2;
const P=(X,Y)=>{const u=(X-F.px)*X_,v=(Y-F.py)*Y_;return[F.cx+u*F.c-v*F.s,F.cz+u*F.s+v*F.c]};
const top=(x,z,r)=>{let y=-99;for(let a=0;a<9;a++)y=Math.max(y,hy(x+(a%3-1)*r,z+((a/3|0)-1)*r));return y};
const RC=[0,RF,SL,0,0x75568a,0xe0d6c0,0xd0ad54,0xbc4630,0x9cc0d2,SL];
function blk([X,Y,w,d,rot,h,rf],ruin=0){const[x,z]=P(X,Y);w*=X_;d*=Y_;const r=-(rot*Math.PI/180+F.a),C=Math.cos(r),S=Math.sin(r),q=(u,v)=>[x+u*C+v*S,z-u*S+v*C],c=ruin?RU:rf==3?FREE:ST;
 if(ruin){const e=[[-1,-1],[1,-1],[1,1],[-1,1]].map(k=>q(k[0]*(w/2-2),k[1]*(d/2-2)));for(let i=0;i<4;i++)wall(...e[i],...e[(i+1)%4],h*(.35+R()*.6),4,[],1,c);
  e.forEach(p=>{const H=h*(.3+R()*.8);cyl(c,p[0],hy(...p)-8,p[1],4.6,4,H+8,9,0,0);cyl(BLK,p[0],hy(...p)+H-1,p[1],3.4,3.4,.3,9,3);post(p[0],p[1],4.6)});rubble(x,z,Math.min(26,w*d/150),Math.min(w,d)*.55,c);if(R()<.6){const u=q((R()-.5)*w*.4,0);box(WDK,u[0],hy(...u)+1,u[1],w*.5,1,1,r+R(),2)}return}
 const y=top(x,z,Math.min(w,d)*.42);box(DK,x,y-14,z,w+2,16,d+2,r,0,.985,.985);box(c,x,y-2,z,w,h+2,d,r);solid(x,z,w+1.4,d+1.4,r);box(DK,x,y+h-1.4,z,w+2.4,2,d+2.4,r);
 const per=(L,v,ax)=>{const n=Math.max(2,Math.round(L/4.4));for(let i=0;i<=n;i++){const u=(i/n-.5)*L,p=ax?q(v,u):q(u,v);box(c,p[0],y+h+.6,p[1],2.2,2.3,1.2,ax?r+1.571:r)}};per(w+1,-d/2-.4,0);per(w+1,d/2+.4,0);per(d+1,-w/2-.4,1);per(d+1,w/2+.4,1);
 // windows and string courses
 const side=(L,v,ax,o)=>{const n=Math.max(1,Math.round(L/10));for(let k=7;k<h-5;k+=9.5)for(let i=0;i<n;i++){const u=((i+.5)/n-.5)*L,p=ax?q(v,u):q(u,v);box(0x6c5f4b,p[0],y+k-.5,p[1],2.1,4.2,.35,ax?r+1.571:r,3);box(0x2b2a2c,p[0],y+k,p[1],1.2,3.2,.6,ax?r+1.571:r,(i*7+k*3+o)%3<1.4?4:3)}};side(w,-d/2,0,1);side(w,d/2,0,4);side(d,-w/2,1,2);side(d,w/2,1,5);
 for(let k=16;k<h-4;k+=19)box(DK,x,y+k,z,w+.7,.7,d+.7,r);
 for(const s of[-1,1]){const p=q(0,s*(d/2));box(WDK,p[0],y-.3,p[1],4,6,.9,r,2);box(DK,p[0],y+5.7,p[1],5.4,1,1.4,r)}
 if(Math.min(w,d)>44)for(const a of[-1,1])for(const b of[-1,1]){const p=q(a*w/2,b*d/2);cyl(c,p[0],y-12,p[1],3.6,3.4,h+18,10);cyl(rf&&rf!=3?RC[rf]:DK,p[0],y+h+6,p[1],4.3,0,8,10,1)}
 if(rf&&rf!=3){const m=Math.min(w,d);box(c,x,y+h,z,w*.84,3,d*.84,r);hip(RC[rf],x,y+h+3,z,w*.9,m*.5,d*.9,r)}else box(DK,x,y+h+.3,z,w-1,.2,d-1,r);return[x,y+h+(rf&&rf!=3?3+Math.min(w,d)*.5:1),z]}
function rnd([X,Y,rr,h,rf],ruin=0){const[x,z]=P(X,Y),r=rr*1.17,y=top(x,z,r*.7);if(ruin){cyl(RU,x,y-10,z,r,r*.96,h*.55+10,16,0,0);cyl(BLK,x,y+h*.5,z,r*.8,r*.8,.3,16,3);for(let i=0;i<9;i++){const a=i*.7+R()*.3;box(RU,x+Math.cos(a)*r*.9,y+h*.55,z+Math.sin(a)*r*.9,r*.6,R()*h*.35,2.4,-a+1.571)}rubble(x,z,14,r*1.5);post(x,z,r);return}
 const c=rf==3?FREE:rf==5?0xe6dcc6:ST;cyl(DK,x,y-14,z,r*1.06,r*1.04,16,20);cyl(c,x,y-2,z,r,r*.98,h+2,20);cyl(DK,x,y+h-1.4,z,r*1.05,r*1.05,2,20);const n=Math.round(r*1.2);for(let i=0;i<n;i++){const a=i/n*6.283;box(c,x+Math.cos(a)*r,y+h+.6,z+Math.sin(a)*r,2,2.2,1.2,-a+1.571)}
 const m=Math.max(5,Math.round(r*.55));for(let k=6;k<h-4;k+=9.5)for(let i=0;i<m;i++){const a=(i+.5)/m*6.283;box(0x2b2a2c,x+Math.cos(a)*r*.985,y+k,z+Math.sin(a)*r*.985,1.3,3.4,.9,-a+1.571,i%2?4:3)}post(x,z,r+1);
 if(rf==5){for(let i=0;i<16;i++){const a=i/16*6.283;cyl(0xf0e8d6,x+Math.cos(a)*r*.62,y+h,z+Math.sin(a)*r*.62,1.2,1,12,8,3)}cyl(0xe6dcc6,x,y+h,z,r*.5,r*.5,13,20);cyl(0xf0e8d6,x,y+h+12,z,r*.7,r*.7,1.6,20,3);dome(0xcaa24a,x,y+h+13.5,z,r*.52,22);cyl(0xcaa24a,x,y+h+13+r*.5,z,.8,.1,9,6,3)}
 else if(rf==9){tower(x,y+h-6,z,r*.62,34,1,SL);for(let i=0;i<4;i++){const a=i*1.571+.785;tower(x+Math.cos(a)*r*.95,y,z+Math.sin(a)*r*.95,4.4,h+4,1,SL)}flags.push([x,y+h+66,z,1.6])}
 else if(rf==4){cyl(RC[4],x,y+h+.6,z,r*1.02,r*.45,r*.55,20,1);cyl(ST,x,y+h+r*.5,z,r*.4,r*.4,8,14);cyl(RC[4],x,y+h+r*.5+8,z,r*.52,0,r*.8,14,1)}
 else if(rf&&rf!=3)cyl(RC[rf],x,y+h+1,z,r*1.02,0,r*1.35,20,1)}
// covered gallery raised on arches, so streets run underneath
function gallery([a,b,w]){const[x1,z1]=P(...a),[x2,z2]=P(...b),[L,r]=W2(x1,z1,x2,z2),n=Math.max(1,Math.round(L/9)),l=L/n,t=w*.42,C=Math.cos(r),S=Math.sin(r);
 for(let i=0;i<n;i++){const u=(i+.5)/n,x=x1+(x2-x1)*u,z=z1+(z2-z1)*u,y=hy(x,z);for(const s of[-1,1]){const px=x+S*s*(t/2-.8)-C*l*.5,pz=z+C*s*(t/2-.8)+S*l*.5;box(ST,px,hy(px,pz)-6,pz,1.8,14,1.6,r);post(px,pz,1)}
  box(ST,x,y+7,z,l+.4,8,t,r);box(DK,x,y+6.4,z,l+.4,.8,t+.7,r);for(const s of[-1,1]){box(0x2b2a2c,x+S*s*t/2,y+9.4,z+C*s*t/2,1.5,3.2,.4,r,i%2?4:3);box(ST,x+S*s*(t/2-.6),y+5,z+C*s*(t/2-.6),1.8,2,1,r)}gable(SL,x,y+15,z,l+.5,t*.42,t+1.6,r,ST)}}
export function capital(w){const c=w.cap;frame(1010,600,wx(795),wz(1187));c.walls.forEach(([pts,h,t,g])=>{const G=g.map(p=>P(...p));for(let i=0;i<pts.length-1;i++){const a=P(...pts[i]),b=P(...pts[i+1]);wall(...a,...b,h,t,G);if(i)tower(a[0],hy(...a),a[1],t*.85,h*1.4,h>18?0:0)}});
 c.cor.forEach(gallery);c.rnd.forEach(r=>rnd(r));const F2=new Set(['978,330','570,672','552,868','1523,768','1184,664','1050,965','862,546']);c.blk.forEach(b=>{const p=blk(b);if(F2.has(b[0]+','+b[1]))flags.push([p[0],p[1],p[2],1.5])});
 const m=P(1010,590);for(let i=0;i<14;i++){const a=i/14*6.283,x=m[0]+Math.cos(a)*30+70,z=m[1]+Math.sin(a)*16-20;stall(x,z,-a)}}
function stall(x,z,r){if(sea(x,z)<4||blocked(x,z,2.6))return;const y=hy(x,z),c=[0xb5483a,0x3f6f7a,0xc9983c,0x6d7c44][R()*4|0],C=Math.cos(r),S=Math.sin(r);for(const a of[-1,1])for(const b of[-1,1])box(WD,x+a*1.6*C+b*1.1*S,y,z-a*1.6*S+b*1.1*C,.16,2.4,.16,r,2);gable(c,x,y+2.4,z,3.9,.8,3,r,c,3);box(WD,x,y,z,3,1,1.2,r,2);for(let i=0;i<4;i++)box([0xc46a34,0x8a9a3c,0xd8b04a,0xa03a30][i],x+(i-1.5)*.7*C,y+1,z-(i-1.5)*.7*S,.5,.3,.8,r,3)}
// free-standing castles
export function castle(px,py,s,o={}){const x=wx(px),z=wz(py),r=o.r||0,C=Math.cos(r),S=Math.sin(r),q=(u,v)=>[x+u*C+v*S,z-u*S+v*C],e=[[-s,-s*.85],[s,-s*.85],[s,s*.85],[-s,s*.85]].map(k=>q(...k)),g=q(0,s*.85),h=o.h||18,rc=o.rc||RF;
 for(let i=0;i<4;i++){wall(...e[i],...e[(i+1)%4],h,5,[g]);tower(e[i][0],hy(...e[i]),e[i][1],7,h*1.75,o.roof!==0,rc)}for(const k of[[0,-s*.85],[-s,0],[s,0]]){const p=q(...k);tower(p[0],hy(...p),p[1],5,h*1.35,0)}
 frame(0,0,...q(0,-s*.25),-r);const K=blk([0,0,s*.8/X_,s*.62/Y_,0,h*(o.keep||2.3),rc==SL?2:1]);flags.push([K[0],K[1],K[2],1.3]);
 for(const k of[-1,1]){const p=q(k*s*.68,s*.2);hall(p[0],p[1],s*.6,9,r+1.571)}for(let i=0;i<5;i++){const p=q((R()-.5)*s*.8,s*(.4+R()*.25));if(Math.abs(p[0]-g[0])+Math.abs(p[1]-g[1])>14)crates(...p,3)}}
function hall(x,z,w,d,r,roof=0x7a5238,wa=0xb7a88a){const y=top(x,z,d*.5);box(wa,x,y-5,z,w,10,d,r);gable(roof,x,y+5,z,w+1.6,d*.55,d+1.8,r,WD);solid(x,z,w+.6,d+.6,r);const C=Math.cos(r),S=Math.sin(r);for(let u=-w/2+3;u<w/2-1;u+=4.5)for(const s of[-1,1])box(0x2b2a2c,x+u*C+S*s*d/2,y+1.6,z-u*S+C*s*d/2,1.1,1.6,.3,r,4);for(const s of[-1,1])box(WDK,x+S*s*d/2,y-.2,z+C*s*d/2,2,3,.45,r,2)}
function crates(x,z,n){for(let i=0;i<n;i++){const X=x+R()*3.4,Z=z+R()*3.4,k=.8+R()*.6;R()<.35?cyl(WD,X,hy(X,Z)-.1,Z,.5,.5,1.2,8,2):box(WD,X,hy(X,Z)-.1,Z,k,k,k,R(),2)}}
export function keepTower(px,py,ruin){const x=wx(px),z=wz(py),y=top(x,z,12);if(ruin){cyl(RU,x,y-10,z,17,15,44,16,0,0);cyl(BLK,x,y+30,z,12,12,.3,16,3);for(let i=0;i<10;i++){const a=i*.63;box(RU,x+Math.cos(a)*13.6,y+34,z+Math.sin(a)*13.6,8.5,R()*16,3,-a+1.571)}rubble(x,z,40,34);post(x,z,17);const e=[[-38,-30],[38,-30],[38,30],[-38,30]];for(let i=0;i<4;i++){const a=e[i],b=e[(i+1)%4];wall(x+a[0],z+a[1],x+b[0],z+b[1],12,4,[],1,RU)}return}
 tower(x,y,z,16,52,0);cyl(ST,x,y+55,z,9,9,14,12);cyl(SL,x,y+69,z,10.5,0,16,12,1);flags.push([x,y+84,z,1.3]);const e=[[-36,-28],[36,-28],[36,28],[-36,28]];for(let i=0;i<4;i++){const a=e[i],b=e[(i+1)%4];wall(x+a[0],z+a[1],x+b[0],z+b[1],11,4,[[x,z+28]]);tower(x+a[0],hy(x+a[0],z+a[1]),z+a[1],4.5,18,1,SL)}}
export function mango(w){frame(985,297,...w.mango,-Math.PI/2);const k=w.cap.kuta;k.blk.forEach(b=>blk(b,1));k.rnd.forEach(b=>rnd(b,1));
 k.cor.forEach(([a,b,t])=>{const[x1,z1]=P(...a),[x2,z2]=P(...b);wall(x1,z1,x2,z2,11,t*.4,[],1,RU)});
 const c=[[872,440],[872,165],[1105,165],[1105,440]].map(p=>P(...p));for(let i=0;i<4;i++)wall(...c[i],...c[(i+1)%4],20,7,i==3?[P(985,440)]:[],1,RU);c.forEach(p=>{tower;cyl(RU,p[0],hy(...p)-9,p[1],10,9,24+R()*14,12,0,0);post(p[0],p[1],10)});
 // broken sea wall and pier at the back
 for(let i=0;i<11;i++){const p=P(880+i*22,158);if(R()<.75)box(RU,p[0],-6,p[1],14,10+R()*9,24,Math.PI/2,0)}
 for(let i=0;i<9;i++){const p=P(985,150-i*9);if(i!=4&&i!=7){box(WDK,p[0],2.4,p[1],8,.6,9,(R()-.5)*.2,2)}for(const s of[-1,1])cyl(WDK,p[0],-6,p[1]+s*4,.5,.45,9+R()*3,6,2)}
 for(let i=0;i<4;i++){const p=P(900+i*55,250+R()*150);smokes.push([p[0],hy(...p)+2,p[1],1.6])}}
// 朋友狂歡會: a bandit brotherhood's palisade camp on its hill
export function bandits(){const cx=wx(422),cz=wz(1120),g=1,rad=52,n=205;for(let i=0;i<n;i++){const a=i/n*6.283,df=Math.abs((a-g+9.4248)%6.2832-3.1416);if(df<.13)continue;const q=rad+Math.sin(a*5)*3+Math.sin(a*11)*1.4,x=cx+Math.cos(a)*q,z=cz+Math.sin(a)*q,h=6.5+R()*2.4,y=hy(x,z);cyl([WD,WDK,0x5d4229][i%3],x,y-3,z,.85,.8,h+3,6,2,0,(R()-.5)*.8,(R()-.5)*.8);cyl(0x8a6a44,x,y+h,z,.8,0,1.7,6,2);if(i%2)post(x,z,1.5)}
 const T=(a,d)=>[cx+Math.cos(a)*d,cz+Math.sin(a)*d];
 for(const a of[g-.2,g+.2,g+2.1,g+3.4,g+4.7]){const[x,z]=T(a,a<g+1&&a>g-1?rad:rad-6),y=hy(x,z);for(const i of[-1,1])for(const j of[-1,1])tube(WD,[[x+i*2.4,y-2,z+j*2.4],[x+i*1.7,y+13,z+j*1.7]],.35,.28,5,2);box(WD,x,y+10,z,5,.5,5,a,2);for(const k of[-1,1]){box(WDK,x+k*2.3,y+10.5,z,.25,1.3,4.8,0,2);box(WDK,x,y+10.5,z+k*2.3,4.8,1.3,.25,0,2)}for(const i of[-1,1])for(const j of[-1,1])box(WDK,x+i*1.8,y+10.4,z+j*1.8,.22,4.4,.22,0,2);cyl(0x5a4a34,x,y+14.5,z,3.8,0,3,4,2);flags.push([x,y+17,z,.9,1]);post(x,z,2.4)}
 {const[x,z]=T(g,rad),y=hy(x,z);box(WDK,x,y+8,z,1.2,1.2,17,-g,2);for(let i=-1;i<=1;i++)blob(0xd8cfb8,x-Math.sin(g)*i*3,y+9.8,z+Math.cos(g)*i*3,.75,1.1,i+3)}
 {const[x,z]=T(g+3.1,22),r=-g+1.571,y=hy(x,z);box(WDK,x,y-3,z,30,8,13,r,2);gable(0x54452f,x,y+5,z,34,8,17,r,WDK,2);solid(x,z,31,14,r);box(BLK,x+Math.cos(g)*6.7,y,z+Math.sin(g)*6.7,4,4.4,.5,r,3);for(const s of[-1,1])tube(WD,[[x+Math.cos(r)*s*17,y+5,z-Math.sin(r)*s*17],[x+Math.cos(r)*s*18,y+16,z-Math.sin(r)*s*18]],.4,.2,5,2);smokes.push([x,y+13,z,1.5]);for(let i=-3;i<4;i++)box(0x2b2a2c,x+Math.cos(r)*i*4+Math.sin(r)*6.6,y+2,z-Math.sin(r)*i*4+Math.cos(r)*6.6,1,1.3,.4,r,4)}
 const tc=[0x8a7350,0x6f6048,0x7c3f33,0x4f5a4a,0x9b855c];for(let i=0;i<15;i++){const a=g+.75+i*.36,d=i%2?39:30,[x,z]=T(a,d);if(Math.abs((a-g-3.1+9.42)%6.283-3.14)<.62)continue;const y=hy(x,z);i%3?cyl(tc[i%5],x,y-.3,z,3.2,.25,4.6,7,3):gable(tc[i%5],x,y-.2,z,6,3.4,4.6,a,0x3a3024,3);post(x,z,2.4);if(i%4==0)crates(x+3,z+3,4)}
 for(const[a,d]of[[g,8],[g+1.6,27],[g+4.9,24]]){const[x,z]=T(a,d),y=hy(x,z);for(let i=0;i<8;i++){const t=i*.785;blob(0x6d675f,x+Math.cos(t)*1.5,y+.1,z+Math.sin(t)*1.5,.45,.8,i)}cyl(0xd8541a,x,y,z,.8,.05,1.7,5,5);cyl(0xf09a30,x+.35,y,z+.2,.45,0,1.2,4,5);cyl(0xe8701e,x-.35,y,z-.2,.4,0,1.4,4,5);for(let i=0;i<4;i++)tube(WD,[[x+Math.cos(i*1.57+.4)*3.2-1,y+.35,z+Math.sin(i*1.57+.4)*3.2],[x+Math.cos(i*1.57+.4)*3.2+1,y+.35,z+Math.sin(i*1.57+.4)*3.2]],.35,.35,6,2);smokes.push([x,y+2,z,1.4])}
 for(let i=0;i<9;i++){const[x,z]=T(g+.55+i*.63,rad+7),y=hy(x,z);for(const s of[-1,1])tube(WDK,[[x-s*1.6,y-.4,z],[x+s*1.6,y+3,z]],.22,.05,4,2)}people.push([cx,cz,38,20,1])}
export function mine(px,py){const x=wx(px),z=wz(py),y=top(x,z,20);cyl(0x4a4038,x,y-10,z,30,27,11,18);cyl(0x0d0b0a,x,y+1.05,z,21,21,.1,18,3);post(x,z,24);for(const s of[-1,1])for(const t of[-1,1])tube(WD,[[x+s*20,y,z+t*20],[x+s*4,y+42,z+t*4]],1.3,1,5,2);for(const k of[12,24]){const q=20-k*.38;for(const s of[-1,1]){box(WD,x,y+k,z+s*q,q*2,1,1,0,2);box(WD,x+s*q,y+k,z,1,1,q*2,0,2)}}box(WD,x,y+41,z,12,2,12,0,2);for(let i=0;i<14;i++){const a=i/14*6.283,b=(i+1)/14*6.283;tube(0xd9822b,[[x+Math.cos(a)*6,y+49+Math.sin(a)*6,z],[x+Math.cos(b)*6,y+49+Math.sin(b)*6,z]],.7,.7,5)}
 for(let i=0;i<30;i++){const a=R()*6.28,d=36+R()*46,X=x+Math.cos(a)*d,Z=z+Math.sin(a)*d,Y=hy(X,Z);cyl([0xc93f33,0x2f98a4,0xdba336,0x7a4fb0][i%4],X,Y-.6,Z,.8+R(),0,2.4+R()*4.4,5,i%3?3:4,0,R()-.5,R()-.5)}hall(x+46,z-22,20,9,.3);hall(x-48,z+18,16,8,1.2);for(let i=0;i<5;i++)crates(x+30+R()*16,z+20+R()*16,4);people.push([x+30,z+30,34,9,0])}
export function ruins(D){for(const[x,z,r,t,s]of D){const w=x<0,sa=z+x*.55<1520,c=w?RU:sa?0xbfad8c:0x8a8292,k=w?RUK:sa?0x93836a:0x5f5866,y=hy(x,z);const C=Math.cos(r),S=Math.sin(r);
 if(t==0){const h=s*(.5+R()*1.1),q=s*.13+.35;box(k,x,y-1.5,z,q*3,2.1,q*3,r);cyl(c,x,y+.5,z,q,q*.86,h,9,0);post(x,z,q+.3);if(R()<.5)box(k,x,y+h+.5,z,q*2.7,.9,q*2.7,r);else if(R()<.6)tube(c,[[x+2,y+q*.7,z+2],[x+2+C*h*.7,hy(x+2+C*h*.7,z+2-S*h*.7)+q*.7,z+2-S*h*.7]],q,q*.9,9,0)}
 else if(t==1){let u=-s;while(u<s){const l=1.6+R()*1.8,h=s*(.12+R()*.62)*(1-.45*Math.abs(u/s));box(c,x+C*(u+l/2),y-2.5,z-S*(u+l/2),l+.1,h+2.5,1.5,r);u+=l}solid(x,z,s*2,1.6,r);rubble(x,z,3,s*.7,c)}
 else if(t==2){const h=s*.95,g=s*.42;for(const e of[-1,1]){const X=x+C*e*g,Z=z-S*e*g;box(c,X,y-2.5,Z,s*.24,h+2.5,s*.24,r);box(k,X,y+h,Z,s*.32,.7,s*.32,r);post(X,Z,s*.17)}for(let i=0;i<7;i++){if(i==5&&R()<.55)break;const a=Math.PI*(i+.5)/7,X=Math.cos(a)*g;box(c,x+C*X,y+h+.6+Math.sin(a)*g*.8,z-S*X,s*.24,s*.17,s*.24,r)}}
 else if(t==3){const q=s*.4,h=s*(.6+R()*1.3);cyl(c,x,y-3,z,q*1.15,q,h+3,10,0,0);cyl(BLK,x,y+h-.6,z,q*.8,q*.8,.2,10,3);for(let i=0;i<6;i++){const a=i*1.05;box(c,x+Math.cos(a)*q*.88,y+h,z+Math.sin(a)*q*.88,q*.9,R()*s*.45,q*.25,-a+1.571)}post(x,z,q*1.15);rubble(x,z,4,s*.8,c)}
 else if(t==5){for(let i=0;i<4;i++){const X=x+(R()-.5)*s*1.3,Z=z+(R()-.5)*s*1.3,b=s*(.12+R()*.25);box(i%2?c:k,X,hy(X,Z)-b*.4,Z,b*1.6,b*1.2,b*1.2,R()*3)}}
 else if(t==4){box(k,x,y-1,z,s*.4,1.8,s*.4,r);box(c,x,y+.8,z,s*.2,s*1.3,s*.2,r,0,.55,.55);post(x,z,s*.22)}
 else{for(let i=0;i<3;i++)box(i%2?c:k,x,y-4+i*1.1,z,s*2-i*3,5,s*1.6-i*3,r);const Y=y+3.2;for(let i=0;i<6;i++)for(const e of[-1,1]){const u=(i/5-.5)*s*1.5,v=e*s*.55,X=x+u*C+v*S,Z=z-u*S+v*C,h=s*.7*(R()<.35?.2+R()*.5:1);cyl(c,X,Y,Z,s*.055+.3,s*.045+.3,h,9,0);if(h>s*.65)box(k,X,Y+h,Z,s*.2,.9,s*.2,r)}box(c,x-C*s*.55,Y,z+S*s*.55,2,s*.55,s*.8,r);solid(x,z,s*2-3,s*1.6-3,r)}}}
export function docks(D){for(const[x,z,a]of D){const C=Math.cos(a),S=Math.sin(a),n=9;for(let i=-2;i<n;i++){const X=x+C*i*5,Z=z+S*i*5;box(WD,X,1.2,Z,5.1,.4,4.4,-a,2);for(const s of[-1,1])cyl(WDK,X-S*s*2,-5,Z+C*s*2,.28,.26,8,5,2)}plats.push([x+C*17,z+S*17,55,4.4,-a,1.6]);box(WD,x+C*40,1.2,z+S*40,7,.4,18,-a,2);plats.push([x+C*40,z+S*40,7,18,-a,1.6]);const px=x+C*39,pz=z+S*39;for(const s of[-1,1])boat(px-S*s*13+C*5,pz+C*s*13+S*5,-a+1.571,.55)}}
export function boat(x,z,r,k=1,y=0){const C=Math.cos(r),S=Math.sin(r),q=(u,Y,v)=>[x+(u*C+v*S)*k,y+Y*k,z+(-u*S+v*C)*k];for(const s of[-1,1]){const A=[[-8,2.6,1.9],[-3,1.8,2.7],[3,1.8,2.6],[8,3.4,.1]].map(p=>q(p[0],p[1],p[2]*s)),B=[[-7,-1,.8],[-3,-1,1.2],[3,-1,1.1],[7,-.6,.05]].map(p=>q(p[0],p[1],p[2]*s));for(let i=0;i<3;i++)tubeQ(A[i],A[i+1],B[i+1],B[i],s)}
 box(0x8a6a44,x,y+1.1*k,z,12*k,.3*k,3.6*k,r,2);const m=q(.5,1,0);cyl(WDK,m[0],m[1],m[2],.24*k,.16*k,13*k,6,2);const a=q(.8,12.6,0),b=q(-6,4,0),c=q(6.6,4,0),d=q(1,4,1.2);triBoth(a,q(-5.4,4.4,1.1),d,0xe6dcc4);triBoth(a,q(.9,4,0),c,0xd9cdb0)}
function tubeQ(a,b,c,d,s){face(a,b,c,d,0x5a3c24,2);face(d,c,b,a,0x3c2818,2)}
function triBoth(a,b,c,h){face(a,b,c,c,h,3);face(c,b,a,a,h,3)}
export {rubble,crates,stall,hall};
