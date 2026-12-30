// What a very tall castle needs so that it does not look like a box: towers on its corners, galleries that divide it into stages, one great bay in the middle of every side.
import {box,cyl,soft,hy,annu,lamps} from './core.js';
import {cap as spike} from './facade.js';
import {ring} from './rooms.js';
const ST=0xa39f95,S2=0x938e83,DK=0x75716a,LT=0xb6b1a4,DD=0x5b5750,GO=0xc9a24a,BK=0x25262a,LI=0xf0b860,CL=[0x8e2f2a,0x33506b,0x4a6b46,0x6d4a86];
export function stately(x,z,w,d,r,y,h,rc,holes,id,lean=1){const C=Math.cos(r),S=Math.sin(r),q=(u,v)=>[x+u*C+v*S,z-u*S+v*C],R=Math.min(w,d)*.088,cl=CL[(+id||0)%4],near=(k,t,m)=>holes.some(g=>g.k==k&&Math.abs(g.t-t)<m);
 for(const a of[-1,1])for(const b of[-1,1]){if(near(b>0?1:0,a*w/2,R*2+4)||near(a>0?3:2,b*d/2,R*2+4))continue;const p=q(a*(w/2+R*.3),b*(d/2+R*.3)),lo=Math.min(y-12,hy(...p)-8),T=y+h+R*1.3;cyl(DK,p[0],lo,p[1],R*1.2,R*1.05,y+5-lo,14);cyl(ST,p[0],y+5,p[1],R,R*.94,T-y-5,14);cyl(DK,p[0],T,p[1],R*.95,R*1.2,2.4,14);cyl(ST,p[0],T+2.4,p[1],R*1.2,R*1.2,1.8,14);spike(rc,p[0],T+4.2,p[1],R*1.25,R*2.9);
  soft(()=>{for(const f of[.3,.56,.82])cyl(DD,p[0],y+h*f,p[1],R*1.1,R*1.1,1.1,14);const A=Math.atan2(p[1]-z,p[0]-x);for(let k=0;k<Math.round(h/13);k++)for(const o of[-.6,.6]){const e=A+o,X=p[0]+Math.cos(e)*R*.97,Z=p[1]+Math.sin(e)*R*.97;box(k%3==1?LI:BK,X,y+9+k*13,Z,.35,3.4,1,-e,k%3==1?4:3)}})}
 // galleries: a ledge on brackets, a parapet, broken only where a wall or a bridge comes in
 for(const f of[.36,.68]){const Y=y+h*f;if(holes.some(g=>Math.abs(g.Y-Y)<8))continue;ring(DK,x,Y,z,w+5,1.3,d+5,2.6,r);ring(ST,x,Y+1.3,z,w+5,1.5,d+5,.7,r);soft(()=>{for(let k=0;k<4;k++){const L=k<2?w:d,o=(k%2?1:-1)*((k<2?d:w)/2+1.2),n=Math.round(L/5);for(let i=0;i<n;i++){const u=((i+.5)/n-.5)*L,p=k<2?q(u,o):q(o,u);box(S2,p[0],Y-3,p[1],k<2?1.1:2.4,3,k<2?2.4:1.1,r,0,k<2?1:.3,k<2?.3:1)}}})}
 // the great bay
 const y0=y+h*.4,y1=y+h*.9,B=Math.min(15,Math.min(w,d)*.2);for(let k=0;k<4;k++){if(holes.some(g=>g.k==k&&Math.abs(g.t)<B&&g.Y>y0-8))continue;const o=(k%2?1:-1)*((k<2?d:w)/2+1),b=(c,u,v,Y,W,H,D,m=0,tx=1,tz=1)=>{const e=o+Math.sign(o)*v,p=k<2?q(u,e):q(e,u);box(c,p[0],Y,p[1],k<2?W:D,H,k<2?D:W,r,m,k<2?tx:tz,k<2?tz:tx)};
  b(LT,0,.4,y0,B,y1-y0,3.6);b(DK,0,.3,y0-5,B*.9,5,3,0,1.1,1.2);b(rc,0,.7,y1,B+2,B*.55,4.6,1,.12,1);
  soft(()=>{const n=Math.max(2,Math.round((y1-y0)/21)),H=(y1-y0)/n;for(let i=0;i<n;i++){const Y=y0+i*H+2;for(const u of[-B*.3,0,B*.3]){b(DD,u,2.2,Y-.4,B*.25,H-4,.16);b(BK,u,2.26,Y,B*.18,H-6,.2,3);for(let j=0;j<Math.floor((H-6)/3.4);j++)b([0xf0d080,LI,0xd89a50][(i+j)%3],u,2.34,Y+.3+j*3.4,B*.15,2.9,.16,j%2?3:4);b(GO,u,2.34,Y+H-6,B*.18,.4,.2,3)}b(DK,0,2.3,Y+H-3.2,B+.7,1,.5)}
   for(const s of[-1,1]){b(cl,s*(B*.5+5),-.75,y+h*.72,4.4,h*.17,.14,3);b(GO,s*(B*.5+5),-.66,y+h*.8,2,2,.12,3)}})}}
// 星月城: two rings of roofs and galleries divide the great round tower, with a light in every arch
export function tiers(x,z,r,y,h,rc,holes){for(const[f,o]of[[.37,9],[.7,6.5]]){const Y=y+h*f;if(holes.some(g=>Math.abs((g.Y??0)-Y)<14))continue;const n=28;cyl(DK,x,Y-9,z,r-.4,r+o,9,48,0,0);annu(ST,x,Y,z,r-1,r+o,1.2,48,0);
  soft(()=>{for(let i=0;i<n;i++){const a=(i+.5)/n*6.28319,X=x+Math.cos(a)*(r+o-1),Z=z+Math.sin(a)*(r+o-1);cyl(LT,X,Y+1.2,Z,.62,.5,7.6,7,3);const b=i/n*6.28319;box(i%2?LI:0x9ab8e8,x+Math.cos(b)*(r+.1),Y+2,z+Math.sin(b)*(r+.1),2.6,5.4,.3,-b+1.5708,4);if(i%7==0)lamps.push([x+Math.cos(b)*(r+o),Y+5,z+Math.sin(b)*(r+o),0])}});
  annu(DK,x,Y+8.8,z,r-1,r+o+1,.9,48,0);{const m=5;for(let i=0;i<m;i++)annu(rc,x,Y+9.7+i*1.9,z,r-.6,r+(o+1.6)*(1-i/m),1.95,48,1)}}
 // ribs from the ground to the first ring
 for(let i=0;i<14;i++){const a=(i+.5)/14*6.28319;if(holes.some(g=>Math.cos((g.a??9)-a)>.98)||Math.abs(Math.atan2(Math.sin(a-1.5708),Math.cos(a-1.5708)))<.3)continue;const X=x+Math.cos(a)*(r+1.2),Z=z+Math.sin(a)*(r+1.2);box(S2,X,Math.min(y,hy(X,Z))-6,Z,5,h*.37+y-Math.min(y,hy(X,Z))-2,4,-a+1.5708,0,.8,.5)}}
// the look-out on CK軍校: a round tower over the roof with an open gallery and a fire that the whole west can see
export function beacon(x,z,y,rc){const r=9.5,H=78;cyl(ST,x,y-22,z,r*1.08,r,H+22,16);cyl(DK,x,y+H,z,r,r+3.4,4,16);cyl(ST,x,y+H+4,z,r+3.4,r+3.4,1.4,16);soft(()=>{for(let i=0;i<16;i++){const a=i*.3927;box(ST,x+Math.cos(a)*(r+3),y+H+5.4,z+Math.sin(a)*(r+3),1.7,1.5,.8,-a+1.5708)}for(let k=0;k<7;k++)for(let i=0;i<6;i++){const a=i*1.047+k*.5;box(i%3?BK:LI,x+Math.cos(a)*r*1.0,y+5+k*10,z+Math.sin(a)*r*1.0,1.2,4,.4,-a+1.5708,i%3?3:4)}cyl(DD,x,y+H*.5,z,r+.5,r+.5,1.2,16)});
 for(let i=0;i<8;i++){const a=i*.7854;cyl(LT,x+Math.cos(a)*(r-1),y+H+5.4,z+Math.sin(a)*(r-1),.8,.65,9,8)}cyl(DK,x,y+H+14.4,z,r+1.4,r+1.4,1.4,16);spike(rc,x,y+H+15.8,z,r+2.2,20);cyl(0x2f2f33,x,y+H+5.4,z,1.6,3.6,2.2,10,3);soft(()=>{cyl(0xffb040,x,y+H+7.2,z,3,.4,6,8,5);cyl(0xffe08a,x,y+H+7.2,z,1.8,.2,4,7,5)});lamps.push([x,y+H+12,z,0])}
