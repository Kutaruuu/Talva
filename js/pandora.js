// 潘朵拉監獄. A grey fortress over the western ridge: blind towers, a bridge on stone legs, cells round an open well, and under it a dungeon that goes down
// into the mountain. It stands exactly where a castle of the city wall stood before, so both walls and the long stair still end at it.
import * as T from 'three';
import {box,cyl,tube,soft,blob,lamps,hy,pads,rng,solid,Buf,into,mat} from './core.js';
const S1=0x868a84,S2=0x747a75,S3=0x969a92,DK=0x5c625e,MO=0x5d6b50,BK=0x1d2022,IR=0x3a3f44,IL=0x565d63,WD=0x5a4632,ST=0x9c8a58,RAG=0x6d675a;
export const CELLS=[],PAN={x:0,z:0,y:0,C:1,S:0,h:0,deep:0,post:[],rail:[],hw:22};
const H9=(a,b=0)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)};
// ---- where the cells are: round three sides of every gallery, their backs to the outer wall. g is what the keep knows about itself
export const DEPTH=4.2,PITCH=4.7,RING=8.4;
export function layout(g,K){if(g.theme=='prison'&&!K)return[];const L=[],a0=g.De+.8,a1=g.D-DEPTH-.5,n=Math.floor((a1-a0)/PITCH),m=Math.floor((g.L-2*DEPTH-1)/PITCH),near=(a,b)=>g.holes.filter(h=>h.s==K).some(h=>{const o=g.inv(h.k,h.t);return Math.hypot(o[0]-a,o[1]-b)<5.4});
 for(const k of[0,1])for(let i=0;i<n;i++){const s=a1-(i+.5)*PITCH;if(!near(k?g.L/2:-g.L/2,s))L.push([k,s])}for(let i=0;i<m;i++){const s=(i+.5-m/2)*PITCH;if(!near(s,g.D))L.push([2,s])}return L}
const spot=(g,k,s,d)=>k==0?g.f(-g.L/2+d,s):k==1?g.f(g.L/2-d,s):g.f(s,g.D-d);
export function register(g,room,n,lv){for(let K=0;K<n;K++)layout(g,K).forEach(([k,s],i)=>{const c=spot(g,k,s,2),w=spot(g,k,s,5.6),e=k==1?1:-1,p=spot(g,k,s+e*.62,DEPTH),q=spot(g,k,s+e*1.92,DEPTH),y=lv(K);
  // who sits there: some cells wait for people like you
  const own=room=='13'?K==1:K==0,used=!own&&H9(i*3.7+k*17+K*5.3,room=='13'?1:2)<.42;
  CELLS.push({i:CELLS.length,room,K,k,s,x:c[0],z:c[1],y,ox:w[0],oz:w[1],h:p,e:q,deep:room!='13',own,used,open:0,want:0,a0:Math.atan2(q[1]-p[1],q[0]-p[0])})})}
// ---- one storey, seen from inside. ctx: f bx L D De Y H K R sp n theme holes inv lamps
export function storey(g){const{f,bx,L,D,De,Y,H,K,sp,theme}=g,HT=H-.45,put=(k,c,s,d,ls,h,ld,Y0=0,m=0)=>k<2?bx(c,(k?1:-1)*(L/2-d),Y+Y0,s,ld,h,ls,m):bx(c,s,Y+Y0,D-d,ls,h,ld,m),pit=theme=='pit',W1=pit?0x5f645f:0x7d817a;
 if(theme=='prison'&&!K)return hall(g);
 const Q=layout(g,K);
 for(const[k,s]of Q){const e=k==1?1:-1,c=CELLS.find(c=>c.room==g.id&&c.K==K&&c.k==k&&Math.abs(c.s-s)<.01),h=H9(c.i,3);
  for(const t of[-1,1])put(k,W1,s+t*PITCH/2,DEPTH/2,.34,HT,DEPTH);
  // the front: piers, a deep lintel, bars, and an opening for the door
  for(const t of[-1,1])put(k,S2,s+t*(PITCH/2-.18),DEPTH,.5,3.3,.6);put(k,S2,s,DEPTH,PITCH,HT-3.1,.6,3.1);{const p=spot(g,k,s-e*.72,DEPTH);solid(p[0],p[1],k<2==(g.sk<2)?.18:2.72,k<2==(g.sk<2)?2.72:.18,g.r,Y,Y+3.1)}
  soft(()=>{for(let j=0;j<8;j++)put(k,IR,s-e*(1.98-j*.36),DEPTH,.075,3.1,.075,0,3);for(const t of[1.05,2.5])put(k,IL,s-e*.72,DEPTH,2.7,.1,.1,t,3);put(k,IR,s+e*.58,DEPTH,.12,3.1,.14,0,3);
   // a plank, straw, a bucket, a ring in the wall, and the days counted off
   put(k,ST,s-e*.9,1.3,1.5,.1,2,.01,3);put(k,IL,s+e*1.2,.1,.24,.24,.1,1.5,3);for(let j=0;j<4+h*9;j++)put(k,0xb9bcb2,s+e*(.1+j*.13+(j/5|0)*.12),.04,.03,.34,.03,1.7-(j%3)*.03,3);
   if(h>.55){const p=spot(g,k,s+e*1.2,.3),q=spot(g,k,s+e*.9,1);tube(IL,[[p[0],Y+1.5,p[1]],[(p[0]+q[0])/2,Y+.5,(p[1]+q[1])/2],[q[0],Y+.06,q[1]]],.045,.045,4,3)}});
  put(k,WD,s-e*1.55,1.25,.9,.45,2.1,.0,2);{const p=spot(g,k,s+e*1.7,.6);cyl(WD,p[0],Y,p[1],.26,.32,.5,7,2)}
  soft(()=>put(k,0xbfd0d8,s,.05,.5,1,.06,3.2,pit?3:4));
  if(c.used&&!c.free){const p=spot(g,k,s+(h-.5)*1.4,2.1+h*1.2),q=spot(g,k,s,7);sp.push([['inmate:0','inmate:1','inmate:2','inmate:3'][h*3.99|0],p[0],Y,p[1],Math.atan2(q[1]-p[1],q[0]-p[0])])}}
 // light: few torches on the piers, and what falls down the well
 const {torch}=g;Q.forEach(([k,s],i)=>{if(i%(pit?2:3)!=1)return;const p=spot(g,k,s+PITCH/2,DEPTH+.55);torch(p[0],Y+2.7,p[1],1)});
 for(const t of[-1,1]){const p=f(t*(L/2-3),De-2.4);torch(p[0],Y+2.6,p[1],1)}
 // the corners nobody has walled up
 soft(()=>{for(const t of[-1,1]){bx(WD,t*(L/2-1.6),Y,D-1.6,1.2,1,1.2,2);bx(IL,t*(L/2-1.6),Y+.7,D-1.6,1.26,.1,1.26,3)}for(let i=0;i<7;i++){const a=(H9(i,K)-.5)*(L-4),b=De+H9(i,K+9)*(D-De-2);if(Math.abs(a)>L/2-RING||b>D-RING)bx(i%2?DK:MO,a,Y+.005,b,1+H9(i,2)*1.6,.02,.8+H9(i,4)*1.4,0)}});
 if(pit&&!K){// the very bottom: a drain, chains from far above, a block of stone
  const p=f(0,(De+D-RING)/2);cyl(DK,p[0],Y,p[1],4.4,4.2,.35,8);soft(()=>{cyl(BK,p[0],Y+.35,p[1],2.6,2.6,.04,8,3);for(let i=-3;i<4;i++)box(IL,p[0]+Math.cos(g.r)*i*.7,Y+.4,p[1]-Math.sin(g.r)*i*.7,.12,.1,5,g.r,3)});lamps.push([p[0],Y+5,p[1],1])}
 if(!pit&&K==1||pit&&K==g.n-1)cages(g)}
const chain=(x,y0,y1,z)=>{for(let y=y0,i=0;y<y1;y+=.62,i++)box(IL,x,y,z,i%2?.2:.07,.5,i%2?.07:.2,0,3)};
// iron cages on chains in the open well
function cages(g){const{f,L,D,De,Y,H,n,K,theme}=g,up=theme=='pit'?g.H-.6:(n-1)*H-.8,lo=theme=='pit'?-3*H:0;soft(()=>{for(let i=0;i<(theme=='pit'?2:4);i++){const a=(i%2?1:-1)*(L/2-RING)*.5,b=(De+D-RING)/2+(i>1?1:-1)*((D-RING-De)*.26),p=f(a,b),y=Y+(theme=='pit'?-H*(1+i*1.4):3+H9(i,8)*H*2.4),h=2.6;chain(p[0],y+h+1,Y+up,p[1]);cyl(IR,p[0],y,p[1],1.15,1.15,.16,8,3);cyl(IR,p[0],y+h,p[1],1.15,.2,1,8,3);cyl(IR,p[0],y+h*.5,p[1],1.18,1.18,.1,8,3,0);for(let j=0;j<8;j++){const t=j*.785;box(IR,p[0]+Math.cos(t)*1.1,y,p[1]+Math.sin(t)*1.1,.09,h,.09,-t,3)}if(i==1){blob(0xcfcab8,p[0]+.3,y+.4,p[1],.22,1,3);for(let j=0;j<4;j++)box(0xc4bfae,p[0]-.4+j*.2,y+.17,p[1]+.3-j*.14,.6,.09,.09,j,3)}}})}
// the hall behind the gate: where names are written down
function hall(g){const{f,bx,L,D,De,Y,H,torch,lamps}=g,P=(a,b)=>f(a,b);
 // a fence with a way through, so that everybody passes the desk
 const F=D-13;for(const s of[-1,1]){bx(S2,s*(L/2-7.2),Y,F,14.4,1.1,.5);soft(()=>{for(let i=0;i<20;i++)bx(IR,s*(3.4+i*.78),Y+1.1,F,.08,2.2,.08,3);bx(IL,s*(L/2-9),Y+3.1,F,L/2-3.2,.12,.12,3);bx(IL,s*(L/2-9),Y+1.9,F,L/2-3.2,.1,.1,3)});bx(S2,s*2.7,Y,F,1.1,4.2,1.1);const p=P(s*2.7,F);soft(()=>{cyl(IR,p[0],Y+4.2,p[1],.3,.6,.5,8,3);cyl(0xffb04a,p[0],Y+4.6,p[1],.42,.05,1,6,5)});lamps.push([p[0],Y+5.6,p[1],1])}
 // the desk and the book
 bx(WD,-7.5,Y,D-7,4.4,1.05,1.5,2);bx(0x3a2c20,-7.5,Y,D-4.6,1,1.4,.9,2);soft(()=>{bx(0x3a2c20,-7.5,Y+1.05,D-7,4.6,.1,1.7,2);bx(0xe6dcc0,-7.7,Y+1.15,D-7,1.2,.1,.8,3);bx(0x6a2a24,-6.2,Y+1.15,D-7,.6,.3,.8,3);bx(IL,-8.9,Y+1.15,D-7,.3,.5,.3,3)});
 // racks, benches, chests of what was taken away
 for(let i=0;i<3;i++){const b=De+3+i*4.2;for(const s of[-1,1]){if(s>0&&b>11&&b<31)continue;bx(WD,s*(L/2-.6),Y,b,.7,2.3,3.2,2);soft(()=>{for(let j=0;j<6;j++)bx(IL,s*(L/2-1.05),Y+.3,b-1.2+j*.48,.09,2.6,.09,3)})}}
 for(const s of[-1,1])bx(WD,s*(L/2-3),Y,D-2.2,4.6,.5,.8,2);for(let i=0;i<4;i++)bx(i%2?WD:0x4a3828,-L/2+1.4+(i%2)*1.7,Y+(i>2?.9:0),D-9+i*.9,1.5,.9,1.1,2);
 // the eye of the well: a ring of iron in the floor under the cages
 {const p=P(0,De+9);soft(()=>{cyl(DK,p[0],Y+.01,p[1],6,6,.03,8,0);cyl(IR,p[0],Y+.045,p[1],5.4,5.4,.02,8,3);cyl(DK,p[0],Y+.07,p[1],5,5,.02,8,0)});cyl(IR,p[0],Y,p[1],.7,.5,.7,7,3);cyl(IR,p[0],Y+.7,p[1],.7,1.5,.7,8,3);soft(()=>{cyl(0xff8a2a,p[0],Y+1.35,p[1],1.2,.1,1.9,7,5);cyl(0xffd080,p[0],Y+1.35,p[1],.6,.02,1.3,6,5)});lamps.push([p[0],Y+3.4,p[1],1])}
 for(const s of[-1,1])for(const b of[De+1,D-6]){const p=P(s*(L/2-.7),b);torch(p[0],Y+3,p[1],1)}}
// ---- the outside
export function outside(x,z,w,d,r,y,h,holes,dp){const C=Math.cos(r),S=Math.sin(r),q=(u,v)=>[x+u*C+v*S,z-u*S+v*C],R=rng(4177),hw=w/2,pick=L=>L[R()*L.length|0],SC=[S1,S1,S2,S3];
 const W=(k,c,a,Y,o,l,hh,e,m=0,tl=1,te=1)=>{const v=(k%2?1:-1)*(hw+o+e/2),p=k<2?q(a,v):q(v,a);box(c,p[0],y+Y,p[1],k<2?l:e,hh,k<2?e:l,r,m,k<2?tl:te,k<2?te:tl)},free=(k,a,m,y0,y1)=>!holes.some(g=>g.k==k&&Math.abs(g.t-a)<m+3&&y0<g.Y-y+5.4&&y1>g.Y-y-1.4)&&!(k==3&&Math.abs(a)<m+5.6&&y0<8);
 for(let k=0;k<4;k++){// the foot leans out over the cliff
  W(k,DK,0,-dp,-4,w+3,dp-.4,8,0,.97,.12);if(k!=3)for(const s of[-1,1])W(k,S2,s*hw*.5,-1,-2.6,hw*.98,9,5.2,0,.98,.1);
  // tall blind arches
  const n=5,l=w/n;for(let i=0;i<=n;i++){const a=(i-n/2)*l;if(!free(k,a,1.2,0,21))continue;W(k,S2,a,-1,0,2.1,18.6,1.5);W(k,S3,a,17.2,-.1,2.7,.8,1.9)}
  for(let i=0;i<n;i++){const a=(i-n/2+.5)*l;if(!free(k,a,2,12,22))continue;W(k,S1,a,18,0,l+.1,3.4,1.5);soft(()=>{for(const s of[-1,1])for(let j=0;j<3;j++)W(k,S2,a+s*(l/2-1.1-[.5,1.5,2.9][j]),[15.4,16.6,17.4][j],0,[1,1.4,1.6][j],[2.7,1.5,.7][j],1.35);if(!(k==3&&i==2)){W(k,DK,a,6,.02,2.6,5.4,.12);W(k,BK,a,6.3,.1,1.7,4.8,.1,3);for(const e of[-.5,0,.5])W(k,IL,a+e,6.3,.2,.1,4.8,.1,3);for(const e of[1.2,2.6,4])W(k,IL,a,6.3+e,.2,1.7,.1,.1,3)}})}
  soft(()=>{W(k,DK,0,21.4,0,w+.6,.7,1.7);
   // few windows, all of them narrow and barred; behind some of them somebody has a light
   for(let j=0;j<3;j++)for(let i=0;i<6;i++){const a=(i-2.5)*6.6+(j%2)*1.4,Y=24.6+j*6.8;if(H9(i*3+k,j)<.42||!free(k,a,1.4,Y-1,Y+4))continue;const lit=H9(i+k*7,j+4)>.8;W(k,DK,a,Y-.4,.02,1.7,3.9,.24);W(k,lit?0xe08a3a:BK,a,Y,.14,.95,2.9,.16,lit?4:3);W(k,IL,a,Y,.28,.09,2.9,.07,3);W(k,IL,a,Y+1.4,.28,.95,.09,.07,3)}
   // stains, moss, stones that have moved, and holes where one has fallen out
   for(let i=0;i<26;i++){const a=(H9(i,k)-.5)*(w-4),Y=H9(i,k+5)*(h-12)+2;if(!free(k,a,1.6,Y-2,Y+4))continue;const t=i%4,o=Y<21?.0:0;if(t==0)W(k,MO,a,Y,o+.02,1.4+H9(i,8)*3,.6+H9(i,9)*2.6,.07);else if(t==1)W(k,DK,a,Y-3,o+.02,.7+H9(i,8),5+H9(i,9)*5,.05);else W(k,pick([S3,DK,S2]),a,Y,o,1.5+H9(i,8),.75,.2+H9(i,9)*.35)}});
  // the head: corbels, an overhanging walk, and teeth that time has been at
  for(let i=0,n9=Math.round((w+2)/2.9);i<=n9;i++){const a=(i/n9-.5)*(w+1);soft(()=>{W(k,DK,a,h-7.6,0,.95,1.3,.9);W(k,S2,a,h-6.4,0,1.05,1.3,1.7)})}
  soft(()=>{for(let i=0;i<9;i++){const a=(i-4)*4.9;W(k,BK,a,h-3.6,2.02,.5,1.9,.1,3)}});
  for(let i=0,n9=Math.round((w+3)/3.3);i<n9;i++){const a=((i+.5)/n9-.5)*(w+3),b=H9(i+k*9,2);if(b<.2)continue;W(k,b>.6?S1:S3,a,h+1.2,1.35,2,b<.4?.8:1.75,.75)}}
 const ringB=(c,Y,W0,hh,t)=>{for(const s of[-1,1]){const v=s*(W0/2-t/2);let p=q(0,v);box(c,p[0],y+Y,p[1],W0,hh,t,r);p=q(v,0);box(c,p[0],y+Y,p[1],t,hh,W0-2*t,r)}};
 ringB(S1,h-5.1,w+4.2,5.15,2.1);ringB(S2,h,w+4.2,1.25,.75);
 // corners: square stair-towers, no two of the same height, one of them broken off
 [[-1,-1,9,7.2],[1,-1,15,7.6],[1,1,6,7],[-1,1,-9,7.4]].forEach(([a,b,up,s],i)=>{const p=q(a*(hw+.9),b*(hw+.9)),T9=h+up;box(DK,p[0],y-dp,p[1],s+5,dp+3,s+5,r,0,.72,.72);box(i%2?S1:S2,p[0],y-1,p[1],s,T9+1,s,r);const c=(Y,o,hh,col)=>box(col,p[0],y+Y,p[1],s+o,hh,s+o,r);
  soft(()=>{c(16.5,.5,.7,DK);c(34,.5,.7,DK);for(let j=0;j<5;j++)for(const e of[0,1,2,3]){if(H9(i*5+j,e)<.55)continue;const n=[[0,-1],[0,1],[-1,0],[1,0]][e],Y=9+j*8.4;if(Y>T9-6)continue;const g=q(a*(hw+.9)+n[0]*(s/2+.04),b*(hw+.9)+n[1]*(s/2+.04));box(DK,g[0],y+Y-.3,g[1],e<2?1.2:.16,2.7,e<2?.16:1.2,r);box(BK,g[0],y+Y,g[1],e<2?.55:.24,2.1,e<2?.24:.55,r,3)}});
  if(i==3){for(let j=0;j<5;j++){const g=q(a*(hw+.9)+(H9(j,1)-.5)*(s-1.6),b*(hw+.9)+(H9(j,2)-.5)*(s-1.6));box(pick(SC),g[0],y+T9-.2,g[1],1.8+H9(j,3)*1.6,.8+H9(j,4)*3,1.6+H9(j,5)*1.4,r+H9(j,6)*.2)}}
  else{c(T9-2.6,.9,.9,DK);c(T9-1.8,1.7,1.9,S1);for(const e of[-1,0,1])for(const v of[-1,1]){for(const g of[q(a*(hw+.9)+e*s*.42,b*(hw+.9)+v*(s/2+.5)),e?null:q(a*(hw+.9)+v*(s/2+.5),b*(hw+.9))])if(g&&H9(i+e*3,v+2)>.2)box(S3,g[0],y+T9+.1,g[1],1.5,1.5,1.5,r)}box(0x3f474d,p[0],y+T9+.1,p[1],s-.6,3.6,s-.6,r,1,.08,.08)}});
 // the great tower on the roof, kept away from where the stairs come out, and a lower one beside it
 {const tower=(u,v,s,H,k9)=>{const p=q(u,v),b=(c,Y,o,hh,m=0,t=1)=>box(c,p[0],y+h+Y,p[1],s+o,hh,s+o,r,m,t,t),sd=(e,c,a,Y,o,l,hh,dd,m=0)=>{const n=[[0,-1],[0,1],[-1,0],[1,0]][e],g=q(u+n[0]*(s/2+o)+(e<2?a:0),v+n[1]*(s/2+o)+(e<2?0:a));box(c,g[0],y+h+Y,g[1],e<2?l:dd,hh,e<2?dd:l,r,m)};
   b(S2,-.2,3,5,0,.86);b(S1,0,0,H);b(DK,H*.36,.7,.8);b(DK,H*.68,.6,.8);
   for(let e=0;e<4;e++){for(const a of[-1,1]){sd(e,S2,a*(s/2-.9),0,.25,1.8,H-1,.9);}soft(()=>{for(let j=0;j<H/8.5-1;j++)for(const a of s>12?[-2.8,2.8]:[0]){if(H9(j*3+e,a+k9)<.4)continue;const Y=7+j*8.2,lit=H9(j+e,a+k9+5)>.82;sd(e,DK,a,Y-.4,.02,1.6,3.8,.2);sd(e,lit?0xe08a3a:BK,a,Y,.1,.85,2.9,.2,lit?4:3);sd(e,IL,a,Y+1.3,.2,.85,.1,.08,3)}for(let j=0;j<9;j++)sd(e,pick([S3,DK,MO]),(H9(j,e+k9)-.5)*(s-3),3+H9(j,e+k9+3)*(H-9),.08,1.4+H9(j,1),.75,.3);for(let j=0,n=Math.round(s/2.4);j<=n;j++){sd(e,DK,(j/n-.5)*s,H-3.4,.4,.8,1.2,.9);sd(e,S2,(j/n-.5)*s,H-2.3,.75,.9,1.2,1.6)}});
    for(let j=0,n=Math.round((s+3)/3);j<n;j++){const f=H9(j+e*5,k9+7);if(f>.24)sd(e,S3,((j+.5)/n-.5)*(s+2.6),H+2.6,1.1,1.7,f<.45?.8:1.7,.7)}}
   b(S1,H-1.2,3,3.8);b(DK,H+2.5,1.4,.2);
   // a barred door at its foot, with a fire beside it
   sd(k9?2:1,DK,0,0,.2,3.4,4.8,.5);soft(()=>{sd(k9?2:1,BK,0,0,.42,2.2,4,.12,3);for(const a of[-.8,-.3,.3,.8])sd(k9?2:1,IL,a,0,.5,.12,4,.1,3);for(const Y of[1.2,2.8])sd(k9?2:1,IL,0,Y,.52,2.2,.14,.1,3)});return p};
  const p=tower(8.6,-8.4,15.5,45,0);tower(8.8,11.6,10.5,17,1);{const T9=y+h+47.6,g=q(12.4,-12.2);box(S2,g[0],T9,g[1],6,11,6,r);box(DK,g[0],T9+9.6,g[1],7,1,7,r);box(S1,g[0],T9+10.5,g[1],7.6,1.6,7.6,r);for(const a of[-1,1])for(const b of[-1,1]){const e=q(12.4+a*3,-12.2+b*3);box(S3,e[0],T9+12,e[1],1.6,a+b?1.6:.7,1.6,r)}cyl(IR,g[0],T9+12,g[1],.5,1.7,1.2,8,3);soft(()=>{cyl(0xff8a2a,g[0],T9+13,g[1],1.5,.1,3.2,7,5);cyl(0xffd890,g[0],T9+13,g[1],.8,.05,2.2,6,5)});lamps.push([g[0],T9+15,g[1],0])}
  for(const[u,v]of[[-6,2.6],[2.4,3.4]]){const g=q(u,v);cyl(IR,g[0],y+h,g[1],.7,.5,.8,7,3);cyl(IR,g[0],y+h+.8,g[1],.6,1.2,.6,8,3);soft(()=>cyl(0xff8a2a,g[0],y+h+1.3,g[1],1,.08,1.7,6,5));lamps.push([g[0],y+h+3,g[1],0])}}
 // the gate: a deep porch, a portcullis hanging over whoever goes in, chains, and two torn banners without a sign on them
 for(const s of[-1,1]){W(3,S2,s*5.4,-1,0,3.2,14,3.2);W(3,DK,s*5.4,12.6,-.1,3.9,1,3.8);W(3,S2,s*5.4,-1,3.2,3.4,5.5,2,0,1,.2);soft(()=>{W(3,0x3a3f4a,s*13.2,8.4,1.7,2.6,11,.1,3);for(const a of[-.8,.1,.9])W(3,0x3a3f4a,s*13.2+a,8.4-1.2-H9(a,s)*1.8,1.7,.6,3,.1,3);W(3,IR,s*13.2,19.4,1.6,3.4,.25,.3,3)})}
 W(3,S1,0,9.4,0,8,5,3.2);W(3,DK,0,14.2,-.1,8.6,.9,3.7);soft(()=>{for(let i=0;i<9;i++){W(3,IR,(i-4)*.74,6.1,1.6,.14,3.4,.16,3);W(3,IR,(i-4)*.74,5.5,1.6,.14,.7,.16,3,.1,.1)}for(const Y of[6.6,7.7,8.8])W(3,IL,0,Y,1.58,6.3,.14,.2,3);for(const s of[-1,1])for(let j=0;j<14;j++){const t=j/14;W(3,IL,s*(3.4+t*.2),9.6+t*8.6,3.4-t*2.2,j%2?.36:.12,.62,j%2?.12:.36,3)}});
 for(const s of[-1,1]){const g=q(hw+4.4,s*5.4);cyl(IR,g[0],y+4.4,g[1],.3,.7,.6,8,3);soft(()=>cyl(0xff9a3a,g[0],y+4.9,g[1],.6,.05,1.3,6,5));lamps.push([g[0],y+6.4,g[1],0])}}
// ---- the bridge that leads away from it, on stone legs, to a tower nobody has lived in for a long time
export function outwork(A,B,Y,r9){const L=Math.hypot(B[0]-A[0],B[1]-A[1]),C=(B[0]-A[0])/L,S=(B[1]-A[1])/L,r=-Math.atan2(S,C),p=(u,v)=>[A[0]+C*u-S*v,A[1]+S*u+C*v],b=(c,u,v,y,l,h,e,m=0,tx=1,tz=1)=>{const g=p(u,v);box(c,g[0],y,g[1],l,h,e,r,m,tx,tz)},E=L-10.4;
 b(S1,E/2-.6,0,Y-2.6,E+1.6,2.6,5.6);b(DK,E/2,0,Y-3.1,E,.6,4.8);soft(()=>{for(let i=0;i<E/2.4;i++)b(i%2?S2:S3,i*2.4+1.2,0,Y,2.36,.02,4.4)});for(const s of[-1,1]){b(S2,E/2,s*2.5,Y,E,1.15,.6);soft(()=>{for(let i=0;i<E/3.4;i++)if(H9(i,s+3)>.25)b(S3,i*3.4+1.5,s*2.5,Y+1.15,1.6,H9(i,s)*.5+.25,.62)})}
 const n=Math.round(E/12);for(let i=1;i<=n;i++){const u=i*E/(n+.35),g=p(u,0),y0=Math.min(...[-2,0,2].flatMap(a=>[-2,0,2].map(e=>hy(...p(u+a,e)))))-4;b(S2,u,0,y0,3,Y-3-y0,3.4);b(DK,u,0,y0,4.6,Math.max(1,hy(...g)+1.6-y0),5);b(S3,u,0,Y-4.4,4.2,.7,4.6);b(S1,u,0,Y-3.8,5.6,.8,5.2);soft(()=>{for(let j=0;j<(Y-hy(...g))/1.5-3;j++)b(j%2?S3:DK,u+(H9(j,i)-.5)*.3,0,hy(...g)+2+j*1.5,3.16,.7,3.56)})}
 // the tower: a broad base with a terrace on a level with the bridge, and a shaft with nothing in it but dark windows
 const T0=p(L,0),s=21,lo=Math.min(...[-1,0,1].flatMap(a=>[-1,0,1].map(e=>hy(...p(L+a*s/2,e*s/2)))))-6;b(DK,L,0,lo,s+7,Math.max(4,(Y-lo)*.5),s+7,0,.76,.76);b(S1,L,0,lo,s,Y-lo,s);
 const sd=(e,c,a,y,o,l,h,d,q=s,m=0)=>{const n=[[0,-1],[0,1],[-1,0],[1,0]][e];b(c,L+n[0]*(q/2+o)+(e<2?a:0),n[1]*(q/2+o)+(e<2?0:a),y,e<2?l:d,h,e<2?d:l,m)};
 for(let e=0;e<4;e++){for(let j=0;j<=6;j++)soft(()=>{sd(e,DK,(j/6-.5)*(s-.6),Y-4.4,.45,.9,1.5,.9);sd(e,S2,(j/6-.5)*(s-.6),Y-3,.8,1,1.4,1.7)});
  // open where the bridge arrives
  if(e==2)for(const k of[-1,1])sd(e,S2,k*(s/4+1.5+.5),Y,1.1,s/2-1.6,1.2,.7);else sd(e,S2,0,Y,1.1,s+2.9,1.2,.7);for(let j=0;j<7;j++)if(H9(j,e+2)>.3&&!(e==2&&Math.abs(j-3)<2))sd(e,S3,(j-3)*3.3,Y+1.2,1.1,1.8,H9(j,e)>.6?.7:1.6,.7);
  soft(()=>{for(let j=0;j<3;j++)if(H9(j,e+20)>.3){sd(e,DK,(j-1)*5.6,Y-11.4,.03,1.8,4,.2);sd(e,BK,(j-1)*5.6,Y-11,.1,1,3.1,.2,s,3)}for(let j=0;j<9;j++)sd(e,[S3,DK,MO][j%3],(H9(j,e+4)-.5)*(s-3),Y-6-H9(j,e+7)*14,.05,1.6+H9(j,1),.8,.3)})}
 b(S1,L,0,Y-1.8,s+2.9,1.8,s+2.9);
 const q=12.4,HT=47;b(S2,L+1.6,0,Y-.1,q+3,4.6,q+3,0,.85,.85);b(S1,L+1.6,0,Y,q,HT,q,0,.93,.93);const s2=(e,c,a,y,o,l,h,d,m=0)=>{const n=[[0,-1],[0,1],[-1,0],[1,0]][e],k=q/2*(1-.07*(y-Y)/HT);b(c,L+1.6+n[0]*(k+o)+(e<2?a:0),n[1]*(k+o)+(e<2?0:a),y,e<2?l:d,h,e<2?d:l,m)};
 soft(()=>{for(let e=0;e<4;e++){for(let j=0;j<5;j++)for(const a of[-2.6,2.6])if(H9(j*3+e,a+30)>.42){s2(e,DK,a,Y+7+j*8,.0,1.6,3.6,.24);s2(e,BK,a,Y+7.4+j*8,.1,.9,2.8,.2,3)}for(let j=0;j<12;j++)s2(e,[S3,DK,MO,S2][j%4],(H9(j,e+40)-.5)*9,Y+4+H9(j,e+44)*38,.02,1.3+H9(j,3)*1.2,.8,.36)}
  for(const y of[16,31])b(DK,L+1.6,0,Y+y,q*(1-.07*y/HT)+.6,.7,q*(1-.07*y/HT)+.6)});
 // its crown has half fallen in
 for(let j=0;j<14;j++){const e=j%4,a=((j>>2)-1.4)*3.2,h=.8+H9(j,50)*4;s2(e,j%3?S1:S3,a,Y+HT-.3,-.75,3,h,1.5)}
 s2(2,DK,0,Y,.1,3.2,4.6,.5);soft(()=>{s2(2,BK,0,Y,.34,2,3.8,.12,3);for(const a of[-.7,-.2,.3,.8])s2(2,IL,a,Y,.42,.12,3.8,.1,3)});
 const g=p(L-7.4,5.4);cyl(IR,g[0],Y,g[1],.8,.5,.8,7,3);cyl(IR,g[0],Y+.8,g[1],.6,1.4,.7,8,3);soft(()=>{cyl(0xff8a2a,g[0],Y+1.4,g[1],1.2,.1,2.1,7,5);cyl(0xffd080,g[0],Y+1.4,g[1],.6,.03,1.4,6,5)});lamps.push([g[0],Y+3.6,g[1],0]);
 soft(()=>{const g=p(L-6,-6);for(let i=0;i<8;i++){const a=i*.785;tube(WD,[[g[0],Y+1.1,g[1]],[g[0]+Math.cos(a)*1.05*C,Y+1.1+Math.sin(a)*1.05,g[1]+Math.cos(a)*1.05*S]],.06,.05,4,2);tube(WD,[[g[0]+Math.cos(a)*1.05*C,Y+1.1+Math.sin(a)*1.05,g[1]+Math.cos(a)*1.05*S],[g[0]+Math.cos(a+.785)*1.05*C,Y+1.1+Math.sin(a+.785)*1.05,g[1]+Math.cos(a+.785)*1.05*S]],.09,.09,4,2)}})}
// ---- the doors of the cells: one mesh for all of them, turned by hand
export function doors(S){const B=new Buf(600);into(B,()=>soft(()=>{for(let i=0;i<5;i++)box(IR,.09+i*.29,0,0,.08,3,.08,0,3);for(const y of[0,1.05,2.1,2.9])box(IL,.67,y,0,1.3,.1,.12,0,3);box(IL,1.1,1.2,0,.28,.4,.2,0,3)}));const M=new T.InstancedMesh(B.geo(),mat(),CELLS.length),O=new T.Object3D();M.frustumCulled=false;M.visible=false;S.add(M);
 for(const c of CELLS)c.po=solid((c.h[0]+c.e[0])/2,(c.h[1]+c.e[1])/2,1.3,.2,-c.a0,c.y,c.y+3.1);const set=c=>{O.position.set(c.h[0],c.y+.02,c.h[1]);O.rotation.y=-c.a0+c.open*1.75;O.updateMatrix();M.setMatrixAt(c.i,O.matrix);M.instanceMatrix.needsUpdate=true;const w=c.open>.3;c.po.y0=w?-900:c.y;c.po.y1=w?-900:c.y+3.1};CELLS.forEach(set);
 return{M,tick(d){for(const c of CELLS)if(c.open!=c.want){c.open+=Math.sign(c.want-c.open)*Math.min(Math.abs(c.want-c.open),d*2.2);set(c)}}}}
