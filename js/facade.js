// The outside of the capital's castles, a hand's breadth at a time: buttresses with sloped shoulders, corbels under the battlements, pointed hoods and sills,
// bay windows, balconies, long banners and proper portals. And roofs that are built up in steps instead of being one plain cone.
import {box,cyl,annu,tube,soft,onRoad,small} from './core.js';
const ST=0xa39f95,LT=0xb6b1a4,DK=0x75716a,BK=0x25262a,WDK=0x4a3422,WD=0x6a4a2e,GO=0xc9a24a,IR=0x2c2a28,SK=0xb9b4a8,PL=0xcdbf9f;
const CLO=[0x8e2f2a,0x33506b,0x4d6b3f,0x6a4a8c,0xa8803c,0x2f6a68],TAU=6.28319;
export const dim=(c,k=.8)=>((c>>16&255)*k|0)<<16|((c>>8&255)*k|0)<<8|((c&255)*k|0);
// ---- roofs
// one slope of a round roof: courses of darker slate, ribs from the eaves up, and a moulding under the edge
export function skirt(rc,x,Y,z,r0,r1,h,n=24,ribs=12,eave=1){cyl(rc,x,Y,z,r0,r1,h,n,1);const R=t=>r0+(r1-r0)*t;soft(()=>{for(const t of h>7?[.16,.42,.68]:[.3])cyl(dim(rc),x,Y+h*t,z,R(t)+.14,R(t+.07)+.14,h*.07,n,1,0);for(let i=0;i<ribs;i++){const a=(i+.5)/ribs*TAU,p=t=>[x+Math.cos(a)*(R(t)+.05),Y+h*t+.05,z+Math.sin(a)*(R(t)+.05)];tube(dim(rc,.62),[p(0),p(1)],.24,.12,4,3)}if(eave){cyl(dim(rc,.7),x,Y-.45,z,r0*.985,r0+.35,.5,n,3,0);for(let i=0;i<Math.round(r0*2.2);i++){const a=i/Math.round(r0*2.2)*TAU;box(WDK,x+Math.cos(a)*(r0-.5),Y-1,z+Math.sin(a)*(r0-.5),.3,.7,1,-a+1.571,2)}}})}
// the cap of a small round tower: a flare at the eaves, a steep spire, a gilded tip
export function cap(rc,x,Y,z,r,h){cyl(rc,x,Y,z,r*1.16,r*.62,h*.27,12,1);cyl(rc,x,Y+h*.27,z,r*.62,0,h*.8,12,1);soft(()=>{cyl(dim(rc,.7),x,Y-.3,z,r*1.02,r*1.2,.34,12,3,0);cyl(dim(rc),x,Y+h*.25,z,r*.7,r*.58,h*.05,12,3,0);cyl(GO,x,Y+h*1.02,z,.07*r+.06,.02,h*.2,5,3);cyl(GO,x,Y+h*1.06,z,.12*r,.12*r,.09*r+.08,6,3)})}
// ridge, verges and courses of a gabled roof. at(a,b): a along the ridge, b across it
export function trimG(rc,at,Y,len,dep,h,a0=0){const d=dim(rc,.62),P=(a,b,y)=>{const p=at(a0+a,b);return[p[0],y,p[1]]};soft(()=>{for(const s of[-1,1]){for(const t of h>9?[.2,.42,.64,.84]:[.3,.65])tube(dim(rc,.76),[P(-len/2,s*dep/2*(1-t),Y+h*t+.06),P(len/2,s*dep/2*(1-t),Y+h*t+.06)],.17,.17,4,3);for(const e of[-1,1])tube(d,[P(e*len/2,s*dep/2,Y),P(e*len/2,0,Y+h)],.26,.26,4,3)}tube(d,[P(-len/2,0,Y+h),P(len/2,0,Y+h)],.32,.32,5,3);const n=Math.max(2,Math.round(len/2.6));for(let i=0;i<=n;i++){const e=i==0||i==n,p=at(a0+(i/n-.5)*(len-.6),0);cyl(e?GO:d,p[0],Y+h+.1,p[1],e?.26:.16,.03,e?3:1.3,4,3)}})}
// the same for a hipped roof
export function trimH(rc,x,Y,z,w,h,d,r,dormer){const C=Math.cos(r),S=Math.sin(r),q=(u,v,y)=>[x+u*C+v*S,y,z-u*S+v*C],W=w/2,D=d/2,lw=w>d?W-D*.9:0,ld=d>w?D-W*.9:0,c=dim(rc,.62);soft(()=>{for(const a of[-1,1])for(const b of[-1,1])tube(c,[q(a*W,b*D,Y),q(a*lw,b*ld,Y+h)],.28,.2,4,3);tube(c,[q(-lw,-ld,Y+h),q(lw+.01,ld,Y+h)],.32,.32,5,3);for(const s of[-1,1]){const p=q(s*lw,s*ld,0);cyl(GO,p[0],Y+h,p[2],.28,.04,3.4,5,3);cyl(GO,p[0],Y+h+.8,p[2],.5,.5,.35,6,3)}
  for(const t of h>9?[.2,.42,.64]:[.34]){const u=W+(lw-W)*t,v=D+(ld-D)*t,y=Y+h*t+.06;tube(dim(rc,.76),[q(-u,-v,y),q(u,-v,y),q(u,v,y),q(-u,v,y),q(-u,-v+.01,y)],.17,.17,4,3)}});
 if(dormer)for(const[k,L]of[[0,w],[1,d]]){const n=Math.floor((L-4)/6.5);for(let i=0;i<n;i++)for(const s of[-1,1]){const t=.12,a=((i+.5)/n-.5)*(L-7),p=k?q(s*(W+(lw-W)*t-1),a,0):q(a,s*(D+(ld-D)*t-1),0);dormer(p[0],Y+h*t-.4,p[2],r+(k?s*1.571:s>0?0:3.1416),rc,.95)}}}
// ---- walls. W draws on a stretch of wall: a runs along it, v out of it. ok(a,m,y0,y1) says whether nothing opens there
function bayWindow(W,a,Y,rc,k){const c=k%2?PL:LT;W(DK,a,Y-2.7,.55,1.9,2.7,.9,0,2.5,2.6);W(c,a,Y,1.05,4.7,5.6,2.3,k%2?3:0);W(DK,a,Y-.15,1.1,5.1,.4,2.6);W(DK,a,Y+5.4,1.1,5.2,.45,2.7);W(rc,a,Y+5.85,1.1,5.5,3.1,3,1,.2,.16);
 for(const u of[-1.35,0,1.35]){W(BK,a+u,Y+1.2,2.16,1.1,3,.14,3);W(0xf0c070,a+u,Y+1.35,2.2,.84,2.7,.14,(k+u)%2?4:3);W(DK,a+u,Y+2.6,2.26,1.1,.14,.1,3)}for(const s of[-1,1])W(BK,a+s*2.3,Y+1.2,1.2,.16,3,1.1,4);if(k%2)for(const u of[-2.1,-.68,.68,2.1])W(WDK,a+u,Y,2.2,.22,5.6,.14,2)}
function balcony(W,a,Y,cl,k){W(DK,a,Y-.45,1.15,6.4,.45,2.5);for(const u of[-2.5,0,2.5])W(DK,a+u,Y-2.3,.5,.6,1.9,.8,0,1,2.6);W(LT,a,Y+.95,2.25,6.4,.22,.26);for(const s of[-1,1]){W(LT,a+s*3.05,Y+.95,1.15,.26,.22,2.4);W(LT,a+s*3.05,Y,2.25,.4,1.35,.4)}for(let i=0;i<9;i++)W(LT,a-2.6+i*.65,Y,2.25,.2,.95,.2,3);
 W(DK,a,Y,.1,2.6,4.4,.5);W(BK,a,Y,.2,1.7,3.6,.5,3);W(0xf0c070,a,Y+1.6,.26,1.3,1.7,.5,4);W(DK,a,Y+4.4,.1,2.6,1.3,.5,0,.1,1);W(cl,a,Y-6.6,2.48,2.6,6,.1,3);W(GO,a,Y-4.2,2.55,1,1,.06,3);W(GO,a,Y-6.8,2.48,2.6,.22,.14,3)}
function banner(W,a,Y,l,cl,c2){W(IR,a,Y,.5,3,.2,.2,3);W(cl,a,Y-l,.42,2.4,l,.1,3);W(c2,a,Y-l*.5,.5,1.2,1.2,.06,3);W(c2,a,Y-l,.44,2.4,.3,.14,3);W(cl,a,Y-l-1.5,.42,2.4,1.5,.1,3,1,1)}
// the way into a great hall: a porch of clustered piers and a steep gable, arches stepping back to the door, knights of stone, banners, fire bowls
export function gateway9(W,cl,[w,h]){const u=w/2;for(const s of[-1,1]){for(const[a,v,q]of[[u+.75,.5,1.5],[u+2.2,.9,1.7],[u+3.9,1.3,2]]){W(LT,s*a,-.4,v,q,h+2.4,v*2);W(DK,s*a,-.5,v,q+.5,1.5,v*2+.5);W(DK,s*a,h+1.7,v,q+.4,.8,v*2+.4)}W(LT,s*(u+3.9),h+2.4,1.3,1.7,6.4,2.4,0,.05,.05);W(GO,s*(u+3.9),h+8.6,1.3,.3,1.3,.3,3);
  // a knight on a pedestal, his sword before him
  const p=s*(u+7.4);W(DK,p,-.6,2.2,2.9,3.4,2.9);W(LT,p,2.8,2.2,2.3,.4,2.3);W(SK,p,3.2,2.2,1.5,2.4,1.1,0,.85,.9);W(SK,p,5.6,2.2,1.35,1.9,1.05,0,1.25,1.1);W(SK,p,7.5,2.2,.75,.95,.8);W(DK,p,8.3,2.2,.85,.6,.9,0,.3,.3);W(DK,p,3.3,3.1,.26,3.2,.14);W(DK,p,6.2,3.1,1.1,.22,.2);for(const e of[-1,1])W(SK,p+e*.95,5.7,2.5,.45,1.7,.6);
  W(IR,s*(u+5.4),-.4,4.6,.4,2.2,.4,3,1.6,1.6);W(IR,s*(u+5.4),1.8,4.6,1.3,.4,1.3,3,1.2,1.2);W(0xff8a2a,s*(u+5.4),2.2,4.6,.9,1.3,.9,5,.1,.1);
  W(cl,s*(u+7.4),11,.5,2.6,8.5,.12,3);W(GO,s*(u+7.4),14.5,.6,1.2,1.2,.1,3);W(GO,s*(u+7.4),19.4,.5,3,.3,.3,3)}
 // the walls of the way in: carved panels, shields, lamps in niches, gold bands and hangings on every step of the piers
 for(const s of[-1,1]){[[u+.75,1,1.5],[u+2.2,1.82,1.7],[u+3.9,2.62,2]].forEach(([a,v,q],i)=>{const X=s*a,H=h-.6;W(GO,X,1.6,v+.02,q+.1,.14,.12,3);W(GO,X,H-.5,v+.02,q+.1,.14,.12,3);W(SK,X,1.9,v+.02,q*.72,H-2.7,.08,3);
   if(i==0){W(cl,X,2.4,v+.08,q*.5,H-3.6,.06,3);for(let t=0;t<3;t++)W(GO,X,2.9+t*(H-4.2)/3,v+.12,.4,.4,.05,3)}
   else if(i==1){W(BK,X,2.2,v+.06,.95,2.1,.1,3);W(0xf0c070,X,2.4,v+.14,.3,.7,.3,4);W(IR,X,2.2,v+.14,.5,.22,.4,3);W(GO,X,4.3,v+.1,1.15,.2,.16,3);if(H>6)for(let t=0;t<2;t++)W(t?GO:LT,X,5+t*.0+.02,v+.07+t*.05,1-t*.45,1.1-t*.45,.08,3)}
   else{W(cl,X,2.6,v+.07,1.25,1.5,.12,3);W(GO,X,2.6,v+.14,.2,1.5,.06,3);W(GO,X,3.25,v+.14,1.25,.2,.06,3);for(const e of[-1,1])W(IR,X+e*.05,4.4,v+.08,1.7,.1,.06,3);W(SK,X,5,v+.06,1,H-5.8,.14,3);W(LT,X,5.3,v+.12,.5,H-6.4,.12,3)}});
  // the side of the opening itself
  for(let t=0;t<3;t++){W(DK,s*(u-.08),1+t*h*.28,.5,.2,h*.2,1.2,3);W(t==1?cl:GO,s*(u-.14),1.4+t*h*.28,.5,.16,h*.2-.8,.6,3)}
  W(IR,s*(u-.35),h*.52,1.2,.5,.1,.1,3);W(0xffc25a,s*(u-.6),h*.52-.75,1.2,.34,.6,.34,4);W(IR,s*(u-.6),h*.52-.15,1.2,.46,.14,.46,3)}
 for(let i=0;i<5;i++)W(i%2?cl:GO,(i-2)*w*.19,h-1.05-(i%2)*.25,1.5,w*.15,1+(i%2)*.25,.06,3);W(IR,0,h-.05,1.5,w,.1,.12,3);
 for(let i=0;i<9;i++)W(GO,(i-4)*(w+8)/9,h+u*.5+1.15,2.25,.3,.36,.16,3);
 // the arches
 for(let q=0;q<3;q++){const R1=u+.7+q*1.35,v=.55+q*.42;for(let i=0;i<=10;i++){const a=i/10*3.1416;W(q%2?DK:LT,Math.cos(a)*R1,h-1.2+Math.sin(a)*R1*.62-.55,v,1.35+q*.14,1.25,v*1.6)}}
 W(DK,0,h+u*.5+1.5,1.1,w+9.6,.7,2.2);W(LT,0,h+u*.5+2.2,1,w+9,(w+9)*.62,1.6,0,.02,1);W(DK,0,h+u*.5+2.9,1.9,w+5,(w+5)*.56,.14,3,.02,1);W(cl,0,h+u*.5+3.2,2.02,w*.42,w*.52,.12,3);W(GO,0,h+u*.5+3.9,2.12,w*.2,w*.24,.1,3);W(GO,0,h+u*.5+2.2+(w+9)*.62-.4,1,.5,2.2,.5,3,.1,.1)}
function portal(W,cl){for(const s of[-1,1]){W(GO,s*3.4,2.2,1.42,1.12,.12,.06,3);W(GO,s*3.4,5.9,1.42,1.12,.12,.06,3);W(cl,s*3.4,2.6,1.42,.7,3,.05,3);W(GO,s*3.4,3.8,1.46,.4,.4,.05,3);W(IR,s*2.75,4.1,1.1,.1,.1,.7,3);W(0xffc25a,s*2.75,3.4,1.4,.3,.5,.3,4);W(IR,s*2.75,3.9,1.4,.42,.12,.42,3)}for(let i=0;i<5;i++)W(i%2?cl:GO,(i-2)*1,5.75-(i%2)*.2,1.05,.8,.8+(i%2)*.2,.05,3);for(const s of[-1,1]){W(LT,s*3.4,-.2,.75,1.1,7.2,1.3);W(DK,s*3.4,-.3,.8,1.5,1.2,1.7);W(LT,s*3.4,7,.75,1.2,3,1.3,0,.12,.12)}W(LT,0,6.6,.6,7.6,4.6,1.1,0,.04,1);W(DK,0,7,1.18,5,3,.1,3,.04,1);W(cl,0,7.1,1.26,1.5,1.8,.12,3);W(GO,0,7.6,1.34,.7,.8,.08,3)}
const stretch=(W,ok,solidW,L,n,y,h,o)=>{const{rc,sd,k,rows,edge=[1,n-1]}=o,cl=CLO[(sd+k)%6],cl2=k%2?GO:LT;
 const mids=[];for(let i=edge[0];i<=edge[1];i++)mids.push(i);const pos=i=>o.pos?o.pos(i):(i/n-.5)*L,used=new Set();
 // which gaps between the windows carry something special
 const want=n>8?5:n>5?4:n>3?3:n>1?1:0;for(let j=0;j<want&&mids.length;j++){const i=mids[Math.floor((j+.5)/want*mids.length+(sd+k)%2*.5)%mids.length];if(used.has(i))continue;const a=pos(i),Y=6.4+9.5*Math.min(rows-1,1+(sd+k+j)%2),t=(sd+k*2+j)%3;if(rows>1&&t!=1&&ok(a,3.4,Y-8,Y+9)){used.add(i);t?soft(()=>balcony(W,a,Y,cl,j)):soft(()=>bayWindow(W,a,Y,rc,sd+k+j));continue}if(ok(a,1.6,h-15,h-3)&&h>18){used.add(i);soft(()=>banner(W,a,h-4.2,Math.min(9.5,h*.34),cl,cl2))}}
 for(let i=0;i<=n;i++){if(used.has(i)||o.round&&i==n)continue;const e=!o.round&&(i==0||i==n),a=e?pos(i)*(1-2.6/L):pos(i);if(e&&o.towers)continue;const H=h*.46;if(ok(a,1.1,-1,H+2)){solidW(0xb0ab9e,a,-1.4,.5,1.7,H+1.4,1.9);soft(()=>{W(DK,a,H,.5,1.9,1.9,2.1,0,.9,.15);W(DK,a,-1.5,.55,2.3,2.7,2.6,0,.8,.75)})}if(ok(a,.8,H,h-3))soft(()=>{W(0xb0ab9e,a,H,.25,1.15,h*.32,1.1);W(DK,a,H+h*.32,.25,1.3,1.3,1.2,0,.8,.1)})}
 // corbels carrying the walk of the battlements
 const nc=Math.max(3,Math.round(L/2.15));if(!small)soft(()=>{for(let i=0;i<nc;i++){const a=o.round?i/nc*L:((i+.5)/nc-.5)*L;if(ok(a,.4,h-3.6,h-1.2))W(DK,a,h-3.3,.34,.75,1.95,.5,0,1.05,2.3)}})};
// a square keep. doors and holes as keep() takes them; skip: sides that stay plain
export function dress(x,z,w,d,r,y,h,doors,holes,rc,sd=0,towers=false,skip=[],grand=null){const C=Math.cos(r),S=Math.sin(r);
 for(let k=0;k<4;k++){if(skip.includes(k))continue;const ax=k>1,s=k%2?1:-1,L=ax?d:w,o=(ax?w:d)/2,R=ax?r+1.5708:r,at=(a,v)=>{const u=ax?s*(o+v):a,q=ax?a:s*(o+v);return[x+u*C+q*S,z-u*S+q*C]},W=(c,a,Y,v,l,hh,e,m=0,tx=1,tz=1)=>{const p=at(a,v);box(c,p[0],y+Y,p[1],l,hh,e,R,m,tx,tz)},H=holes.filter(g=>g.k==k),D=doors.includes(k),g9=grand&&k==doors[0],
  ok=(a,m,y0,y1)=>Math.abs(a)+m<L/2+1.5&&!(D&&y0<(g9?21:12)&&Math.abs(a)<m+(g9?9.4:4.6))&&!H.some(g=>Math.abs(g.t-a)<m+3.6&&y0<g.Y-y+6.5&&y1>g.Y-y-2),n=Math.max(1,Math.round(L/10)),rows=Math.max(1,Math.floor((h-5-7)/9.5-1e-6)+1);
  stretch(W,ok,(c,a,Y,v,l,hh,e)=>{const p=at(a,v+.9);onRoad(p[0],p[1],.9)?0:W(c,a,Y,v,l,hh,e)},L,n,y,h,{rc,sd,k,rows,towers});
  soft(()=>{for(let j=0;j<rows;j++)for(let i=0;i<n;i++){const a=((i+.5)/n-.5)*L,Y=7+j*9.5;if(!ok(a,.4,Y,Y+4)&&!(D&&j==0&&Math.abs(a)>(g9?9.4:4.6)))continue;W(DK,a,Y+3.45,.16,2.3,1.25,.5,0,.1,1);W(LT,a,Y-.85,.3,2.7,.36,.9);if(j==rows-1){W(LT,a-1.35,Y-.5,.2,.4,4,.5);W(LT,a+1.35,Y-.5,.2,.4,4,.5)}}
   for(const e of D?[[-L/2-.8,g9?-9:-4.3],[g9?9:4.3,L/2+.8]]:[[-L/2-.8,L/2+.8]])if(e[1]>e[0])W(DK,(e[0]+e[1])/2,-.6,.4,e[1]-e[0],2.3,1.1,0,1,.35);if(D)g9?gateway9(W,CLO[(sd+k)%6],grand):portal(W,CLO[(sd+k)%6])})}
 // dressed stones up the corners
 if(!towers&&!small)soft(()=>{for(const a of[-1,1])for(const b of[-1,1])for(let j=0;j*2.5<h-5;j++){const q=j%2,X=a*(w/2-(q?.55:.95)),Z=b*(d/2-(q?.95:.55));box(j%3?LT:ST,x+X*C+Z*S,y+j*2.5+.6,z-X*S+Z*C,q?1.5:2.3,1.9,q?2.3:1.5,r)}})}
// a round keep. da: the angles of its doors
export function dressRound(x,z,r,y,h,da,holes,rc,sd=0,plain=false,gw=0){const L=TAU*r,W=(c,a,Y,v,l,hh,e,m=0,tx=1,tz=1)=>{const t=a/r,q=r+v;box(c,x+Math.cos(t)*q,y+Y,z+Math.sin(t)*q,l,hh,e,-t+1.5708,m,tx,tz)},off=(a,b)=>{const t=Math.abs(((a/r-b)%TAU+TAU*1.5)%TAU-Math.PI);return t*r},
  ok=(a,m,y0,y1)=>!(y0<12&&da.some(b=>off(a,b)<m+4.8))&&!(gw&&y0<22&&off(a,da[0])<m+gw/2+9.6)&&!holes.some(g=>off(a,g.a)<m+3.8&&y0<g.Y-y+6.5&&y1>g.Y-y-2),n=Math.max(5,Math.round(r*.55)),rows=Math.max(1,Math.floor((h-4-7.4)/9.5-1e-6)+1);
 stretch(W,ok,(c,a,Y,v,l,hh,e)=>{const t=a/r,q=r+v+.9;onRoad(x+Math.cos(t)*q,z+Math.sin(t)*q,.9)?0:W(c,a,Y,v,l,hh,e)},L,n,y,h,{rc,sd,k:0,rows,round:true,pos:i=>i/n*L,edge:[0,n-1]});
 soft(()=>{for(let j=0;j<rows;j++)for(let i=0;i<n;i++){const a=(i+.5)/n*L,Y=7.4+j*9.5;if(!ok(a,.4,Y,Y+4))continue;W(DK,a,Y-.4,.02,2.2,4.1,.3,3);W(BK,a,Y,.1,1.3,3.4,.3,(i+j)%3?3:4);W(DK,a,Y+3.45,.16,2.4,1.25,.5,0,.1,1);W(LT,a,Y-.85,.3,2.7,.36,.9)}for(let k=16.5;k<h-5;k+=19)annu(DK,x,y+k,z,r-.4,r+.35,.7,40,0);
  for(const b of gw?da.slice(1):da)portal((c,a,...q)=>W(c,a+b*r,...q),CLO[sd%6])})}
