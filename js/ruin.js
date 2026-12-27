// Masonry that has really fallen down: walls with ragged tops and empty windows, hollow towers split open, heaps of their own stone.
import {hy,sea,rng,onRoad,soft,solid,box,cyl,tube,blob,face} from './core.js';
const R=rng(9091),Q=[0x8b8176,0x7d746b,0x978d80,0x746a60],DK=0x5a524c,CH=0x2a211c,WD=0x4c382a,MS=[0x66743f,0x58683a,0x77813f];
const pick=(i,c)=>c?c[i%c.length]:Q[i%4];
// heap of blocks, biggest at the bottom
export function heap(x,z,r,h,n=14,c){for(let i=0;i<n;i++){const a=i*2.4+R(),d=r*Math.sqrt((i+.3)/n),X=x+Math.cos(a)*d,Z=z+Math.sin(a)*d;if(sea(X,Z)<1||onRoad(X,Z,1.4))continue;const k=(1.1+R()*1.3)*(h>2?1.15:.8),H=Math.max(.5,h*(1-d/r)**1.3+R()*.5);box(pick(i,c),X,hy(X,Z)-.5,Z,k*1.5,H+.5,k*1.15,R()*3,0,.86,.86)}}
export const moss=(x,y,z,s,i=0)=>soft(()=>blob(MS[i%3],x,y,z,s,.32,i+1));
// one length of broken wall. prof = heights along it (0 to 1 of h); windows are holes left in it
export function broken(x1,z1,x2,z2,h,t=1.6,o={}){const L=Math.hypot(x2-x1,z2-z1),dx=(x2-x1)/L,dz=(z2-z1)/L,r=-Math.atan2(dz,dx),n=Math.max(3,Math.round(L/2.1)),l=L/n,c=o.c;
 let a=o.a??.55+R()*.45,b=o.b??.2+R()*.6;const dip=R()*n,dw=2+R()*n*.22,Hs=[];for(let i=0;i<=n;i++){const u=i/n;let k=a+(b-a)*u+(R()-.5)*.13;k*=1-.72*Math.exp(-(((i-dip)/dw)**2));Hs.push(Math.max(.05,Math.min(1,k))*h)}
 const base=R()*4|0,at=(u,v,Y)=>[x1+dx*u-dz*v,Y,z1+dz*u+dx*v],every=o.win??4,T=t/2;
 for(let i=0;i<n;i++){const u0=i*l,u1=u0+l,m=at((u0+u1)/2,0,0);if(onRoad(m[0],m[2],1.8)||sea(m[0],m[2])<-14)continue;const y=hy(m[0],m[2]),h0=Hs[i],h1=Hs[i+1],lo=Math.min(h0,h1),col=pick(base+(i%9==4?1:0),c);if(lo<.7&&R()<.6)continue;
  const seg=(b0,b1,t0,t1)=>{const A=at(u0,-T,y+b0),B=at(u1,-T,y+b1),C=at(u1,-T,y+t1),D=at(u0,-T,y+t0),E=at(u0,T,y+b0),F=at(u1,T,y+b1),G=at(u1,T,y+t1),H=at(u0,T,y+t0);face(B,A,D,C,col,0);face(E,F,G,H,col,0);face(D,H,G,C,pick(i+1,c),0);face(A,E,H,D,col,0);face(F,B,C,G,col,0);if(b0>0)face(A,B,F,E,DK,0);solid(m[0],m[2],l+.05,t,r,y+Math.min(b0,b1),y+(t0+t1)/2)};
  const hole=every&&i%every==(every>>1)&&lo>5.2;if(hole){seg(-5,-5,1.5,1.5);seg(4.2,4.2,h0,h1);if(lo>11){}}else seg(-5,-5,h0,h1);
  if(o.crest&&lo>h*.8&&i%2)box(pick(i,c),m[0],y+lo-.1,m[2],l*.55,1.5,t*.8,r);
  if(o.but&&i%o.but==1&&lo>3)for(const s of[-1,1]){const p=at((u0+u1)/2,s*(T+.7),0);box(pick(i+2,c),p[0],y-4,p[2],1.5,4+lo*.7,1.8,r,0,.9,.35)}
  if(R()<.22&&lo<h*.55){const p=at((u0+u1)/2,(R()<.5?-1:1)*(T+1.6),0);if(!onRoad(p[0],p[2],2))heap(p[0],p[2],2.4,1.4,6,c)}if(R()<.12)moss(m[0],y+lo+.1,m[2],1,i)}}
// hollow round tower, one side torn away; what fell lies in a fan in front of the gap
export function stump(x,z,r,h,o={}){const y=hy(x,z),n=Math.max(10,Math.round(6.283*r/2.6)),gap=o.gap??R()*6.283,w=1.3+r*.05,c=o.c,base=R()*4|0,W=(a,k)=>{let d=Math.abs(((a-gap+9.4248)%6.2832)-3.1416);const s=Math.max(0,Math.min(1,(d-.25)/1.5));return Math.max(.06,(s*s*(3-2*s))*(.84+.1*Math.sin(k*.8+x)+.07*Math.sin(k*2.1+z))+.05)*h};
 for(let i=0;i<n;i++){const a0=i/n*6.283,a1=(i+1)/n*6.283,m=(a0+a1)/2,h0=W(a0,i),h1=W(a1,(i+1)%n),col=pick(base+(i%7==3?1:0),c),P=(a,q,Y)=>[x+Math.cos(a)*q,Y,z+Math.sin(a)*q],q=r-w,lo=Math.min(h0,h1);
  const seg=(b,t0,t1)=>{face(P(a1,r*(b<0?1.05:1),y+b),P(a0,r*(b<0?1.05:1),y+b),P(a0,r,y+t0),P(a1,r,y+t1),col,0);face(P(a0,q,y+b),P(a1,q,y+b),P(a1,q,y+t1),P(a0,q,y+t0),DK,0);face(P(a0,r,y+t0),P(a0,q,y+t0),P(a1,q,y+t1),P(a1,r,y+t1),pick(i+1,c),0);face(P(a0,r,y+b),P(a0,q,y+b),P(a0,q,y+t0),P(a0,r,y+t0),col,0);face(P(a1,q,y+b),P(a1,r,y+b),P(a1,r,y+t1),P(a1,q,y+t1),col,0);solid(x+Math.cos(m)*(r-w/2),z+Math.sin(m)*(r-w/2),2*r*Math.sin((a1-a0)/2)+.1,w,-m+1.5708,y+b,y+(t0+t1)/2)};
  if(i%3==1&&lo>7){seg(-6,3.4,3.4);seg(5.9,h0,h1)}else seg(-6,h0,h1);if(lo>h*.82&&i%2)box(col,x+Math.cos(m)*(r-w/2),y+lo-.1,z+Math.sin(m)*(r-w/2),1.5,1.6,w,-m+1.5708)}
 cyl(DK,x,y-3,z,q0(r,w),q0(r,w),3.25,n);for(let f=6.5;f<h*.8;f+=6.5)for(let i=0;i<3;i++){const a=gap+3.14+(i-1)*.55,b=gap+3.14-(i-1)*1.2;tube(WD,[[x+Math.cos(a)*(r-w),y+f,z+Math.sin(a)*(r-w)],[x+Math.cos(b)*r*(.1+.2*i),y+f-(i%2?1.8:.2),z+Math.sin(b)*r*.2]],.24,.18,4,2)}
 heap(x+Math.cos(gap)*r*1.15,z+Math.sin(gap)*r*1.15,r*.95,Math.min(4,h*.16),16,c);moss(x+Math.cos(gap+2)*r*.5,y+.4,z+Math.sin(gap+2)*r*.5,1.3,i0(x))}
const q0=(r,w)=>r-w+.1,i0=x=>Math.abs(Math.round(x))%3;
// roofless hall: four broken sides, a few inner piers with a surviving arch, roof timbers on the floor
export function shell(x,z,w,d,r,h,o={}){const C=Math.cos(r),S=Math.sin(r),q=(u,v)=>[x+u*C+v*S,z-u*S+v*C],y=hy(x,z),e=[q(-w/2,-d/2),q(w/2,-d/2),q(w/2,d/2),q(-w/2,d/2)],hi=R()*4|0,open=(hi+2)%4,k=[0,1,2,3].map(i=>i==hi?1:i==(hi+1)%4?.75:i==(hi+3)%4?.7:.12);
 for(let i=0;i<4;i++)i==open&&R()<.5?heap(...q(0,(i==0?-1:i==2?1:0)*d*.42),4,1.6,10,o.c):broken(...e[i],...e[(i+1)%4],h,1.7,{a:(k[i]+k[(i+3)%4])/2,b:(k[i]+k[(i+1)%4])/2,c:o.c,but:o.but,crest:i==hi});
 e.forEach((p,i)=>{const H=h*Math.min(1.15,(k[i]+k[(i+3)%4])/2+.2);if(i==hi&&Math.min(w,d)>34)stump(p[0],p[1],4.2,H*1.15,{gap:-r+i*1.571+.8,c:o.c});else box(pick(i,o.c),p[0],hy(...p)-6,p[1],3,H+6,3,r,0,.86,.86)});
 const nx=Math.floor(w/13),nz=Math.min(2,Math.floor(d/15));if(nz)for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const p=q((i+.5-nx/2)*12.5,(j+.5-nz/2)*(nz>1?14:0));if(onRoad(...p,2))continue;const Y=hy(...p),H=h*(R()<.45?.12+R()*.2:.42);cyl(DK,p[0],Y-1,p[1],1.5,1.5,1.6,8);cyl(pick(i+j,o.c),p[0],Y+.6,p[1],1,.92,H,8);if(H>h*.4&&i<nx-1&&R()<.7){const p2=q((i+1.5-nx/2)*12.5,(j+.5-nz/2)*(nz>1?14:0)),Y2=hy(...p2);cyl(pick(i,o.c),p2[0],Y2-1,p2[1],1,.92,H+1.6,8);for(let g=0;g<7;g++){const u=(g+.5)/7,a=Math.PI*u;box(pick(g,o.c),p[0]+(p2[0]-p[0])*u,Y+H+Math.sin(a)*3.2,p[1]+(p2[1]-p[1])*u,2.2,1.5,1.7,r)}}}
 for(let i=0;i<Math.min(7,w/7);i++){const a=q((R()-.5)*w*.75,(R()-.5)*d*.7),b=[a[0]+(R()-.5)*9,a[1]+(R()-.5)*9];if(onRoad(...a,2)||onRoad(...b,2))continue;tube(i%2?WD:CH,[[a[0],hy(...a)+.3+R()*2.4,a[1]],[b[0],hy(...b)+.25,b[1]]],.32,.24,5,2)}
 for(let i=0;i<Math.min(6,w*d/420);i++)heap(...q((R()-.5)*w*.7,(R()-.5)*d*.7),2.6+R()*2,1+R()*1.4,8,o.c)}
// a gate that lost its arch
export function gateRuin(x,z,r,h,c){const C=Math.cos(r),S=Math.sin(r);for(const s of[-1,1])stump(x+C*s*11.5,z-S*s*11.5,5.4,h*(s>0?1.5:1.05),{gap:-r+(s>0?.6:3.4),c});for(let i=0;i<4;i++)box(pick(i,c),x+C*(4.6-i*1.5),hy(x,z)+h*.72+i*1.1,z-S*(4.6-i*1.5),2,1.6,3,r);for(const e of[-1,1])heap(x-C*5.4+S*e*6,z+S*5.4+C*e*6,3.2,1.6,9,c)}
export function catapult(x,z,r){const y=hy(x,z),C=Math.cos(r),S=Math.sin(r),q=(u,Y,v)=>[x+u*C+v*S,y+Y,z-u*S+v*C];for(const s of[-1,1]){tube(WD,[q(-3,.7,s*1.3),q(3,.7,s*1.3)],.26,.26,4,2);for(const u of[-2.3,2.3]){const p=q(u,0,s*1.7);cyl(0x3a2a1e,p[0],p[1]-.1,p[2],.95,.95,.3,9,2)}tube(WD,[q(-.4,.7,s*1.3),q(.5,3.6,s*.9)],.2,.18,4,2)}tube(CH,[q(.5,3.5,-1.1),q(.5,3.5,1.1)],.18,.18,4,2);tube(0x6a4a2e,[q(2.4,1,0),q(-2.6,5.4,0)],.24,.16,5,2);const p=q(-2.8,5.4,0);cyl(CH,p[0],p[1],p[2],.4,.8,.5,7,2)}
// a slab statue broken at the knees
export function fallen(x,z,r,s=1){const y=hy(x,z),C=Math.cos(r),S=Math.sin(r),q=(u,v)=>[x+u*C*s+v*S*s,z-u*S*s+v*C*s];box(DK,x,y-1,z,4.6*s,2.8*s,4.6*s,r);for(const v of[-.7,.7]){const p=q(0,v);box(Q[2],p[0],y+1.8*s,p[1],1.2*s,2.4*s,1*s,r,0,.8,.8)}const t=q(6,1.4);box(Q[0],t[0],y-.4,t[1],6*s,2*s,2.6*s,r+.2);const h=q(10.6,2.2);blob(Q[2],h[0],hy(...h)+.6*s,h[1],1.3*s,1.05,3,0,.12);moss(t[0],y+1.8*s,t[1],1.3*s,1)}
