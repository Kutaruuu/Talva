// 星月城: four round towers, each standing on the one below and narrower than it, with a garden walk on every step, and an open lantern under a tall spire on top.
// One staircase after another leads all the way up: the flight inside a stage comes out on its terrace, and from there a door leads into the next stage.
import {box,cyl,tube,soft,annu,lamps,hy,lowest,small} from './core.js';
import {cap as spike,skirt} from './facade.js';
import {round,rooms,FRONT} from './rooms.js';
const ST=0xa39f95,S2=0x938e83,LT=0xc9c1ae,PALE=0xd8d0bd,DK=0x75716a,DD=0x5b5750,GO=0xd8ae4a,BK=0x25262a,LI=0xf0c878,BL=0x9ab8e8,TAU=6.28319;
// radius, storeys, height of a storey, which floors: 0 a hall over the whole floor, 2 a furnished gallery, 3 a bare gallery round an open middle
const LV=[[0,2,2,3,0,3,3,2,0,3,3,0,3,3],[0,3,3,3,0,3,3,3,0,3,3,3,3],[0,3,3,3,0,3,3,3,0,3,3,3],[0,3,3,0,3,3,3,0,3,3]];
export const STAGES=[[0,14,12],[66,13,12],[44,12,10.5],[26,10,10]],BASE=168;
export const TOP=STAGES.reduce((s,q)=>s+q[1]*q[2],0);
const off=(a,b)=>Math.abs(((a-b)%TAU+TAU*1.5)%TAU-Math.PI);
export function star(x,z,r0,y,c0,holes,free,rc){const da=FRONT.a??1.5708,ph=da+1.5708,doors=[0,1,2].map(i=>da+i*TAU/3),flags=[];let Y=y;const n0=rooms.length;
 STAGES.forEach(([R1,M,H],i)=>{const r=R1||r0,h=M*H,nx=STAGES[i+1]?.[0]||0,hs=i?[]:holes,col=[ST,0xada799,0xb8b1a0,0xc4bcaa][i],top=Y+h,P=(a,d)=>[x+Math.cos(a)*d,z+Math.sin(a)*d],A=(c,a,d,t,w,hh,e,m=0,tx=1,tz=1)=>{const p=P(a,d);box(c,p[0],Y+t,p[1],w,hh,e,-a+1.5708,m,tx,tz)};
  FRONT.a=da;round(x,z,r,Y,h,col,i?['','library','council','hall'][i]:'throne',h,hs,0,{M,H,LV:LV[i]});const o=rooms.at(-1);o.big=1;if(i){o.up9=1;o.dr=[]}FRONT.a=null;
  const byDoor=(a,m)=>doors.some((d,k)=>off(a,d)*r<m+(k?4.5:i?7:17)),byHole=(a,m,t0,t1)=>hs.some(g=>off(a,g.a)*r<m+5.6&&t0<g.Y-Y+7&&t1>g.Y-Y-3);
  // ---- twelve ribs: they step back twice on the way up and end in a pinnacle
  const nf=[18,14,10,8][i],wf=[4.8,4,3.2,2.5][i];
  for(let k=0;k<nf;k++){const a=ph+(k+.5)*TAU/nf;if(byDoor(a,wf)||i&&off(a,ph)*r<20)continue;const g=P(a,r+wf*.8),gy=i?0:lowest(g[0],g[1],wf)-Y-3;if(!i&&!free(g[0],g[1],a))continue;if(byHole(a,wf/2,-9,h))continue;
   A(S2,a,r+wf*.42,gy,wf*1.25,h*.1-gy,wf*1.9,0,.86,.62);A(col,a,r+wf*.28,h*.1,wf,h*.38,wf*1.25,0,.94,.9);A(DK,a,r+wf*.26,h*.48,wf*1.15,1.2,wf*1.35);A(col,a,r+wf*.12,h*.48+1.2,wf*.78,h*.4,wf*.95,0,.9,.8);
   if(!small)soft(()=>{for(const t of[.2,.34])A(DK,a,r+wf*.3,h*t,wf*1.08,.7,wf*1.3);A(GO,a,r+wf*.95,h*.3,wf*.5,wf*.5,.14,3)})}
  // ---- tall windows between the ribs, one row for every other storey
  soft(()=>{const rows=Math.floor((h-20)/([24,24,21,20][i])),sh=(h-16)/rows,w=[4.2,3.8,3.2,2.6][i];for(let k=0;k<nf;k++)for(const s of i<3?[-.25,.25]:[0]){const a=ph+(k+s)*TAU/nf;if(off(a,da)*r<(i?[0,14,10,8][i]:19)+w*.6)continue;for(let q=0;q<rows;q++){const t=(q?0:i?3:5)+7+q*sh,hh=sh*(q%2?.52:.6);if(byHole(a,w,t-4,t+hh+5)||byDoor(a,w)&&t<14)continue;const lit=(k*3+q*5+(s>0))%4;
    A(LT,a,r+.12,t-1,w+1.6,.9,1.3);A(LT,a,r-.02,t-.2,w+1.3,hh+.4,.55);A(BK,a,r+.12,t,w,hh,.5,3);for(const e of[-1,1]){const b=a+e*w*.25/r;A(lit?[LI,BL,LI,0xe0a860][(q+k)%4]:0x3a4252,b,r+.2,t+.3,w*.38,hh-.8,.45,lit?4:3)}
    A(LT,a,r+.26,t,.34,hh,.5,3);for(let u=1;u<4;u++)A(LT,a,r+.26,t+u*hh/4,w,.24,.44,3);
    A(LT,a,r-.02,t+hh+.2,w+1.3,w*.85,.55,0,.08,1);A(lit?LI:0x3a4252,a,r+.14,t+hh+.35,w*.6,w*.5,.4,lit?4:3,.1,1);if(q%2==0)A(DK,a,r+.3,t+hh+.1,w+2.1,.4,1)}}});
  // ---- the foot of the wall slopes outward, piece by piece, never in front of a door
  {const n=Math.round(r*TAU/5.2),hb=[15,9,8,7][i],ob=[5,3.4,2.8,2.2][i];for(let k=0;k<n;k++){const a=k/n*TAU,p=P(a,r+ob);if(byDoor(a,2.8)||!i&&!free(p[0],p[1],a)||i&&off(a,ph)*r<16)continue;const lo=i?0:Math.min(0,lowest(...P(a,r+ob*.6),ob)-Y)-1.5;A(k%2?S2:0x9b958a,a,r+.2,lo,5.5*(r+ob)/r,hb-lo-(k%2)*.5,ob*2,0,.94,.06)}}
  // ---- an arcade half way up: columns, pointed arches, shadow behind them, a ledge below and a tiled brow above
  for(const f of i<2?[.42,.8]:[.55]){const t=h*f,H9=[9.5,8.6,7.4,6.4][i];if(hs.some(g=>g.Y-Y>t-8&&g.Y-Y<t+H9+7))continue;const n=Math.round(r*TAU/[5.6,5,4.4,4][i]);annu(DK,x,Y+t-1.6,z,r-.4,r+2.1,1.6,72,0);annu(LT,x,Y+t+H9+1.5,z,r-.4,r+2.3,.9,72,0);annu(rc,x,Y+t+H9+2.4,z,r-.4,r+2.6,.6,72,1);annu(rc,x,Y+t+H9+3,z,r-.4,r+1.4,.7,72,1);
   soft(()=>{for(let k=0;k<n;k++){const a=k/n*TAU,b=(k+.5)/n*TAU,W9=r*TAU/n,p=P(a,r+1.4);cyl(LT,p[0],Y+t,p[1],.62,.5,H9-1.6,7,3);A(DK,a,r+1.4,t+H9-1.6,1.5,.9,1.5,0,1.2,1.2);A(0x34343a,b,r+.12,t,W9-1.5,H9,.4,3);if(k%2)A(k%4==1?LI:BL,b,r+.26,t+.8,W9*.4,H9*.62,.3,4);for(const e of[-1,1])A(LT,b+e*W9*.27/r,r+1.3,t+H9-1.4,W9*.46,3,1.2,0,1,1);A(0x34343a,b,r+1.92,t+H9-1.5,W9*.62,2.1,.14,3,.08,1)}
    for(let k=0;k<n;k+=2){const a=k/n*TAU;A(DD,a,r+.7,t-3.6,1.2,2.1,1.5,0,1,1.7)}})}
  // ---- above the great door of every stage: three tall lights under a round window
  soft(()=>{const k=[1,.72,.5,.36][i],t0=i?14:30,R=7.4*k,cy=t0+34*k+R*1.25;if(hs.some(g=>off(da,g.a)*r<14&&g.Y-Y>t0-6&&g.Y-Y<cy+R+8))return;const B=(c,u,v,t,w,hh,e,m=0,tx=1)=>A(c,da+u/r,r+v,t,w,hh,e,m,tx,1);
   B(LT,0,.2,t0-2.4,24*k,1.6,2.4);B(LT,0,-.1,t0-1,21*k,cy-t0+1,1);for(const s of[-1,1]){B(LT,s*11*k,.7,t0-1,2*k,cy-t0+R*.7,2.2);B(GO,s*11*k,.9,cy+R*.7,1.5*k,3.4*k,1.6,3,.05)}
   for(const u of[-1,0,1]){const hh=(u?25:30)*k;B(BK,u*6.4*k,.35,t0,4.8*k,hh,.5,3);for(const e of[-1,1])for(let q=0;q<4;q++)B([LI,BL,0xc88ae0,0xe89a60][(q+u+(e>0)+3)%4],u*6.4*k+e*1.15*k,.45,t0+.5*k+q*hh/4,1.9*k,hh/4-.7*k,.46,4);B(LT,u*6.4*k,.3,t0+hh,5.8*k,3.6*k,.7,0,.08);B(LI,u*6.4*k,.42,t0+hh+.2,2.6*k,1.7*k,.6,4,.1)}
   for(let q=0;q<20;q++){const e=q/20*TAU;B(LT,Math.cos(e)*R*1.08,.5,cy+Math.sin(e)*R*1.08-1.3*k,2.7*k,2.6*k,1.2);B([LI,BL,0xc88ae0,0xe89a60][q%4],Math.cos(e)*R*.72,.42,cy+Math.sin(e)*R*.72-1*k,2*k,2*k,.6,4);if(q%2)B([BL,LI][(q>>1)%2],Math.cos(e)*R*.4,.42,cy+Math.sin(e)*R*.4-.8*k,1.6*k,1.6*k,.6,4)}B(BK,0,.2,cy-R*.95,R*1.35,R*1.9,.4,3);B(BK,0,.18,cy-R*.65,R*1.9,R*1.3,.4,3);B(0xfff2b8,0,.6,cy-1.3*k,2.6*k,2.6*k,.6,4)});
  // ---- the masons were not all equally careful: stones that stand out from the face
  if(!small)soft(()=>{let q=i*977+13;const rnd=()=>(q=(q*16807)%2147483647)/2147483647;for(let k=0;k<[320,230,150,90][i];k++){const a=rnd()*TAU,t=6+rnd()*(h-16);if(byDoor(a,2)&&t<16||hs.some(g=>off(a,g.a)*r<5&&Math.abs(g.Y-Y-t)<8)||off(a,da)*r<13&&t<h*.6)continue;A([S2,0xb1ab9d,0x8a857b,0xc0b8a6][k%4],a,r+.02,t,1.2+rnd()*2.2,.6+rnd()*.8,.5+rnd()*.35)}});
  // ---- bands, and the walk on top held out on two rows of corbels
  soft(()=>{for(const t of[.24,.5,.76])if(!hs.some(g=>Math.abs(g.Y-Y-h*t)<9))annu(i%2?DK:DD,x,Y+h*t,z,r-.3,r+.7,1.1,64,0);
   const nc=Math.round(r*TAU/[3.4,3,2.6,2.2][i]);for(let k=0;k<nc;k++){const a=k/nc*TAU;A(DD,a,r+.5,h-6.6,1.15,1.7,1.3);A(DK,a,r+1.1,h-4.9,1.25,1.7,2.5);if(k%2)A(BK,a+Math.PI/nc,r+.06,h-5.6,.9,3.4,.4,3)}});
  annu(LT,x,Y+h-3.2,z,r-.6,r+2.7,3.2,72,0);annu(LT,x,Y+h,z,r+1.9,r+2.7,1.15,72,0);soft(()=>annu(GO,x,Y+h-1.7,z,r+2.6,r+2.86,.4,72,3));
  const nm=Math.round((r+2.3)*TAU/3.4);for(let k=0;k<nm;k++){const a=(k+.5)/nm*TAU;A(LT,a,r+2.3,h+1.15,1.9,1.9,.85);soft(()=>A(DK,a,r+2.3,h+3.05,2.15,.8,1.1,0,.3,.3))}
  // ---- six slender towers grown onto the wall, taller than the walk, each a little thinner at every ring
  const tr=[5.6,4.4,3.3,2.5][i],slots=[];for(let k=0;k<nf;k++){const a=ph+k*TAU/nf;slots.push(a)}let nt=0;for(const a of slots){if(nt>=[7,6,5,4][i])break;if(byDoor(a,tr+2)||off(a,ph)<(i?.42:.2))continue;const g=P(a,r+tr*.55),low=!i&&(!free(g[0],g[1],a))||byHole(a,tr,-9,h*.5);if(byHole(a,tr,h*.5,h)||slots.some((b,j)=>slots.done?.has(j)&&off(a,b)<TAU/nf*1.4))continue;(slots.done??=new Set()).add(slots.indexOf(a));nt++;
   const X=g[0],Z=g[1],b0=low?Y+h*.56:i?Y-.5:Math.min(Y-2,lowest(X,Z,tr*1.4))-3,up=h+[30,25,20,15][i],s1=low?h*.74:h*.5;
   if(low)soft(()=>cyl(DK,X,b0-tr*1.8,Z,.4,tr*1.06,tr*1.8,12));else cyl(S2,X,b0,Z,tr*1.4,tr*1.08,Y+h*.09-b0,14);
   const a0=low?b0:Y+h*.09;cyl(col,X,a0,Z,tr*1.06,tr*.98,Y+s1-a0,14);cyl(LT,X,Y+s1,Z,tr*.96,tr*.86,up-s1-12,14);cyl(LT,X,Y+up-12,Z,tr*.8,tr*.76,12,12);
   soft(()=>{for(const[t,q]of[[s1-.6,1.12],[h-7,1.02],[up-12.6,1]])cyl(DK,X,Y+t,Z,tr*q,tr*q,1.2,14);for(let k=0;k<6;k++)for(const t of[.3,.62,.86]){const e=a+(k-2.5)*.62;box(k%3?BK:LI,X+Math.cos(e)*tr*.95,Y+a0-Y+(up-a0+Y)*t*.94,Z+Math.sin(e)*tr*.95,tr*.2,4.6,.5,-e+1.5708,k%3?3:4)}for(let k=0;k<8;k++){const e=k*.785;box(BK,X+Math.cos(e)*tr*.75,Y+up-8.6,Z+Math.sin(e)*tr*.75,tr*.24,4.4,.4,-e+1.5708,4)}
    for(let k=0;k<10;k++){const e=k*.6283;box(DK,X+Math.cos(e)*tr*.95,Y+up-2.4,Z+Math.sin(e)*tr*.95,.7,2.2,1.1,-e+1.5708)}});
   cyl(DK,X,Y+up-1,Z,tr*.8,tr*1.12,1.6,12);cyl(LT,X,Y+up+.6,Z,tr*1.12,tr*1.12,1.2,12);spike(rc,X,Y+up+1.8,Z,tr*1.12,tr*3.6);soft(()=>cyl(GO,X,Y+up+1.6+tr*3.8,Z,.3,.05,3.4,5,3));
   // a flying arch from the tower to the next stage
   if(nx&&!small){const e=P(a,nx+.4),m=P(a,(r+nx)/2);soft(()=>{tube(LT,[[X,Y+h+7,Z],[m[0],Y+h+17,m[1]],[e[0],Y+h+21,e[1]]],1.15,1,5,0);tube(DK,[[X,Y+h+9.4,Z],[m[0],Y+h+19.4,m[1]],[e[0],Y+h+23,e[1]]],.6,.6,4,0)})}}
  // ---- hangings beside the door, lamps on the terrace, a green ring of planters below the next stage
  soft(()=>{for(const s of[-1,1]){const a=da+s*(i?11:19)/r,b9=[.56,.55,.66,.66][i],l9=.22;A(0x33306a,a,r+1.4,h*b9,[5,4.4,3.6,3][i],h*l9,.16,3);A(GO,a,r+1.52,h*b9,[5,4.4,3.6,3][i],.5,.12,3);A(GO,a,r+1.52,h*(b9+l9*.5),2.2,2.2,.1,3);A(GO,a,r+1.4,h*(b9+l9),[6,5.2,4.4,3.6][i],.45,.45,3)}
   if(nx){const n=Math.round(nx*.4);for(let k=0;k<n;k++){const a=da+(k+.5)/n*TAU;if(doors.some(d=>off(a,d)*nx<7)||off(a,ph)<.36)continue;const q=nx+3.2;A(LT,a,q,h,4.4,1.1,2);A(0x4f7a3c,a,q,h+1.1,4,.9,1.6,3,.9,.7);if(k%3==0)for(const e of[-1,0,1])A([0xe8a0b8,0xf0e0f0,0x9a8ae0][(k+e+3)%3],a+e*1.2/q,q,h+1.8,.7,.7,.7,3)}}});
  if(nx)for(let k=0;k<8;k++){const a=ph+(k+.5)*TAU/8,p=P(a,r-1.4);cyl(DK,p[0],top,p[1],.24,.16,3.4,6,3);soft(()=>{cyl(GO,p[0],top+3.4,p[1],.3,.55,.3,6,3);cyl(0xffd080,p[0],top+3.7,p[1],.42,.3,.9,6,5);cyl(GO,p[0],top+4.6,p[1],.6,.05,.7,6,3)});lamps.push([p[0],top+4,p[1],0])}
  // the way into an upper stage: a porch with a gable
  if(i)doors.forEach((d,k)=>{const w=k?3:5.6,t=k?6.6:9.4;for(const s of[-1,1]){A(LT,d+s*(w+.4)/r,r+.7,0,1.3,t,1.8);soft(()=>{A(GO,d+s*(w+.4)/r,r+1.7,t*.62,.7,.7,.12,3)})}soft(()=>{A(LT,d,r+.8,t,w*2+2.6,1.3,2.1);A(LT,d,r+.7,t+1.3,w*2+1.8,w*1.15,1.5,0,.04,1);A(GO,d,r+1.55,t+1.7,w*.55,w*.55,.12,3)})});
  Y+=h});
 rooms.slice(n0).forEach((o,i)=>o.id=i?'s'+i:'r11');
 // ---- the lantern: one can stand in it and see the whole land
 {const r=26,n=10,P=(a,d)=>[x+Math.cos(a)*d,z+Math.sin(a)*d],H=24,A=(c,a,d,t,w,hh,e,m=0,tx=1,tz=1)=>{const p=P(a,d);box(c,p[0],Y+t,p[1],w,hh,e,-a+1.5708,m,tx,tz)};
  for(let k=0;k<n;k++){const a=ph+(k+.5)*TAU/n;A(DK,a,24.3,0,2.8,2.4,2.8);A(PALE,a,24.3,2.4,2.1,H-6,2.1,0,.88,.88);soft(()=>{A(DK,a,24.3,H-3.6,2.7,1.2,2.7);for(const s of[-1,1])for(let q=0;q<3;q++)A(PALE,a+s*(1.6+q*1.5)/24.3,24.3,H-7+q*1.55,1.7,4.6-q*1.55,1.8)});const b=P(a,23);lamps.push([b[0],Y+9,b[1],0])}
  cyl(PALE,x,Y+H-2.4,z,25.9,26.4,2.6,40);annu(GO,x,Y+H-.2,z,25.8,27.2,.7,40,3);soft(()=>{const nc=48;for(let k=0;k<nc;k++)A(DK,k/nc*TAU,26.6,H-2.2,.9,2,1.2)});annu(PALE,x,Y+H+.5,z,25.2,26.6,1.6,40,0);
  let T=Y+H+.5;for(let k=0;k<n;k++){const a=ph+(k+.5)*TAU/n;const p=P(a,24.6);cyl(PALE,p[0],T,p[1],1.5,1.3,9,8);cyl(GO,p[0],T+9,p[1],1.5,1.7,.5,8,3);spike(rc,p[0],T+9.4,p[1],1.7,9)}
  // the drum under the spire, thinner again
  cyl(PALE,x,T,z,19,17.6,17,24);soft(()=>{for(let k=0;k<12;k++){const a=ph+(k+.5)*TAU/12;A(LT,a,18.4,T-Y+1.6,4,11.4,.5);A(k%2?LI:BL,a,18.6,T-Y+2.4,2.8,9,.5,4);A(LT,a,18.75,T-Y+2.4,.3,9,.5,3);A(LT,a,18.3,T-Y+13,4,2.8,.5,0,.1,1);A(PALE,a+TAU/24,18.6,T-Y,1.3,16,1.8)}});cyl(DK,x,T+17,z,17.6,20,1.8,24);T+=18.8;for(let k=0;k<20;k++)A(PALE,k/20*TAU,19.2,T-Y,1.8,1.9,1);
  skirt(rc,x,T,z,18.6,10.2,17,24,12);cyl(PALE,x,T+16.6,z,9.8,9,14,16);soft(()=>{for(let k=0;k<8;k++){const a=k*.785;A(LT,a,9.5,T+18-Y,2.8,8.4,.5);A(LI,a,9.7,T+18.7-Y,1.8,6.6,.5,4);A(LT,a,9.4,T+26.4-Y,2.8,2,.5,0,.1,1)}for(let k=0;k<8;k++){const a=(k+.5)*.785,p=P(a,15.4);box(PALE,p[0],T+4,p[1],3,4.6,4,-a+1.5708);box(LI,p[0]+Math.cos(a)*2.05,T+5,p[1]+Math.sin(a)*2.05,1.4,2.6,.2,-a+1.5708,4);cyl(rc,p[0],T+8.6,p[1],2.9,.1,4.6,4,1,1)}});
  cyl(DK,x,T+30.6,z,9,11,1.4,16);cyl(GO,x,T+32,z,11,11,.6,16,3);for(let k=0;k<8;k++){const p=P(k*.785+.39,9.8);cyl(PALE,p[0],T+32.6,p[1],.9,.1,8,5)}
  T+=32.6;cyl(rc,x,T,z,10.4,5.6,20,12,1);soft(()=>{for(const t of[0,10,20,42])cyl(GO,x,T+t,z,t<20?10.7-t*.24:t<21?6:3.4,t<20?10.7-t*.24:t<21?6:3.4,.6,12,3)});cyl(rc,x,T+20,z,5.6,.4,62,12,1);T+=80;
  cyl(GO,x,T-2,z,.8,.5,9,8,3);cyl(GO,x,T+3,z,1.6,1.6,1.6,8,3);
  // the crescent and its star, large enough to be seen from every gate
  const K=1.75;for(let i=0;i<26;i++){const t=-2.25+i/25*4.5,w=(Math.cos(t*.62)*1.3+.12)*K;box(GO,x+Math.sin(t)*6.2*K,T+7+(6.2-Math.cos(t)*6.2)*K,z,Math.max(.6,w*1.15),1.3*K,1.2*K,0,3)}soft(()=>{for(let k=0;k<4;k++)box(0xfff2b8,x,T+7+6*K,z,k%2?4.8*K:1.1*K,k%2?1.1*K:4.8*K,1.2,k>1?1.571:0,6);lamps.push([x,T+18,z,0])});flags.push([x,T+30,z])}
 return flags}
