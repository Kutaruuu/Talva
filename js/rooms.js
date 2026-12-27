// Hollow keeps: shells with real doorways, and interiors that are only built while someone is near them.
import * as T from 'three';
import {Buf,intoHard,soft,box,cyl,gable,blob,mat,lamps,onRoad,rng,hy} from './core.js';
const DK=0x9a8c72,WD=0x6a4a2e,WDK=0x4a3422,PL=0xc9b48c,FL=0x7d5c3c,IN=0xb9ab8e,RED=0x8e2f2a,GOLD=0xc9a24a;
export const rooms=[];
export function torch(x,y,z,inn=0){soft(()=>{box(0x3a2c20,x,y-.9,z,.14,1,.14,0,2);cyl(0x2c241c,x,y-.05,z,.12,.22,.28,6,3);cyl(0xffb04a,x,y+.2,z,.17,.02,.6,5,5)});lamps.push([x,y+.5,z,inn])}
export const ring=(c,x,y,z,w,h,d,t,r,m=0)=>{const C=Math.cos(r),S=Math.sin(r);for(const s of[-1,1]){const v=s*(d/2-t/2),u=s*(w/2-t/2);box(c,x+v*S,y,z+v*C,w,h,t,r,m);box(c,x+u*C,y,z-u*S,t,h,d-2*t,r,m)}};
const DW=4.6,DH=5.6,TH=1.3;
// square keep: walls with doorways, floors, stairs. flat = you can climb out onto the roof
export function keep(x,z,w,d,r,y,h,c,doors,flat,theme){
 const C=Math.cos(r),S=Math.sin(r),q=(u,v)=>[x+u*C+v*S,z-u*S+v*C];if(!doors.length)doors=[1];
 const side=k=>k<2?{L:w,o:(k?1:-1)*(d/2-TH/2)}:{L:d-2*TH,o:(k==3?1:-1)*(w/2-TH/2)};
 const at=(k,a,o)=>k<2?q(a,o):q(o,a);
 for(let k=0;k<4;k++){const{L,o}=side(k),R=k<2?r:r+1.5708,B=(a,l,Y,H)=>{const p=at(k,a,o);box(c,p[0],Y,p[1],k<2?l:TH,H,k<2?TH:l,r)};
  if(doors.includes(k)){const l=(L-DW)/2;B(-(DW+l)/2,l,y-2,h+2);B((DW+l)/2,l,y-2,h+2);B(0,DW,y+DH,h-DH);const s=Math.sign(o),p=at(k,0,o+s*.5);box(DK,p[0],y+DH,p[1],DW+2,1,1.6,R);soft(()=>{for(const e of[-1,1]){const j=at(k,e*(DW/2+.3),o+s*.7);box(DK,j[0],y,j[1],.7,DH,.5,R);const f=at(k,e*(DW/2-.12),o-s*(TH/2+1.15));box(WD,f[0],y+.3,f[1],k<2?.2:2.3,DH-.5,k<2?2.3:.2,r,2)}});for(const e of[-1,1]){const j=at(k,e*(DW/2+2),o+s*1.05);torch(j[0],y+3.6,j[1])}{const o1=at(k,0,o+s*3),df=y+.3-hy(o1[0],o1[1]);for(let i=1;i<Math.min(14,df/.45);i++){const p=at(k,0,o+s*(1.4+i*.8));box(DK,p[0],y+.3-i*.45-3,p[1],k<2?DW+2:.82,3,k<2?.82:DW+2,r)}}}
  else B(0,L,y-2,h+2)}
 const iw=w-2*TH,id=d-2*TH;box(IN,x,y-1,z,iw,1.3,id,r);
 const n=Math.max(1,Math.min(9,Math.round(h/7))),H=h/n,ns=Math.ceil((H-.3)/.5),run=ns*.75;
 let sk=[2,3,0,1].filter(k=>!doors.includes(k)).find(k=>(k<2?iw:id)>run+7);if(sk===undefined)sk=doors.includes(0)?1:0;
 const L=sk<2?iw:id,D=sk<2?id:iw,f=(a,b)=>sk==0?q(a,-id/2+b):sk==1?q(-a,id/2-b):sk==2?q(-iw/2+b,-a):q(iw/2-b,a);
 const bx=(c,a,Y,b,l,hh,e,m=0)=>{const p=f(a,b);box(c,p[0],Y,p[1],sk<2?l:e,hh,sk<2?e:l,r,m)};
 const floor=(k,top)=>{const Y=top-.4,o=((k-1)%2)*2.9,i=2.9-o,cc=k==n?DK:FL,m=k==n?0:2;bx(cc,0,Y,(5.8+D)/2,L,.4,D-5.8,m);bx(cc,0,Y,i+1.45,L,.4,2.9,m);const e=(L-run)/2;for(const s of[-1,1])bx(cc,s*(run/2+e/2),Y,o+1.45,e,.4,2.9,m)};
 if(flat)floor(n,y+h+.05);else box(DK,x,y+h-.4,z,iw+.4,.5,id+.4,r);
 const dr=doors.map(k=>k<2?q(0,(k?1:-1)*(id/2)):q((k==3?1:-1)*iw/2,0));
 const legs=[];for(let k=0;k<(flat?n:n-1);k++){const o=(k%2)*2.9+1.45,e=run/2+.9;legs.push([f(-e,6.1),f(-e,o),f(e,o),f(e,6.1)])}
 rooms.push({x,z,y,h,r:Math.hypot(w,d)/2,dbg:[L,run,sk,doors.join('')].join(),legs,top:flat?y+h:y+(n-1)*H,n,H,build(R,K){const last=flat?n:n-1,lv=k=>k?k==n?y+h+.05:y+k*H:y+.3;
  if(K)floor(K,lv(K));
  for(let k=K;k<Math.min(last,K+1);k++){const o=(k%2)*2.9,y0=lv(k),st=(lv(k+1)-y0)/ns;for(let i=0;i<ns;i++)bx(i%2?0xa58a62:PL,-run/2+(i+.5)*.75,y0+(i+1)*st-.5,o+1.4,.77,.5,2.5,2)}
  for(let k=K;k<=K;k++){const Y=lv(k),nr=(a,b,m)=>k==0&&dr.some(e=>{const p=f(a,b);return Math.hypot(p[0]-e[0],p[1]-e[1])<m});
   const LL=L,DD=D,nb=Math.max(1,Math.round(LL/36)),nd=Math.max(1,Math.floor((DD-6.4)/24+.4)),dl=(DD-6.4)/nd,ff=f;
   for(let ia=0;ia<nb;ia++)for(let ib=0;ib<nd;ib++){const L=LL/nb,D=dl+6.4,ao=(ia+.5)*L-LL/2,bo=ib*dl,f=(a,b)=>ff(a+ao,b+bo),bx=(c,a,Y,b,l,hh,e,m=0)=>{const p=f(a,b);box(c,p[0],Y,p[1],sk<2?l:e,hh,sk<2?e:l,r,m)};
   const wall=ib==nd-1,main=ia==nb>>1&&wall;if(k&&ia){for(const s of[-1,1])bx(0xcbbd9f,-L/2,Y,(6.4+D)/2+s*(dl/4+.9),.4,H-.4,dl/2-1.8);bx(0xcbbd9f,-L/2,Y+3.2,(6.4+D)/2,.4,H-3.6,3.6)}
   const g={L,D,wall,H:H-.8,R,seed:R(),put:(c,a,t,b,l,hh,e,m=2,free=3.4)=>{if(!nr(a,b,free))bx(c,a,Y+t,b,l,hh,e,m)},cyl:(c,a,t,b,r0,r1,hh,nn=8,m=2)=>{if(nr(a,b,3.4))return;const p=f(a,b);cyl(c,p[0],Y+t,p[1],r0,r1,hh,nn,m)},lamp:(a,t,b)=>{const p=f(a,b);lamps.push([p[0],Y+t,p[1],1])},torch:(a,t,b)=>{const p=f(a,b);torch(p[0],Y+t,p[1],1)}};
   // daylight at the windows
   if(!ia&&!ib)soft(()=>{for(let i=0;i<4;i++){const s=side(i),m=Math.max(1,Math.round(s.L/10));if(i==sk)continue;for(let j=0;j<m;j++){const a=((j+.5)/m-.5)*s.L;if(k==0&&doors.includes(i)&&Math.abs(a)<5)continue;const p=at(i,a,s.o-Math.sign(s.o)*(TH/2+.03));box(0xc6d3d4,p[0],Y+1.9,p[1],i<2?1.5:.06,2.6,i<2?.06:1.5,r,3);box(WDK,p[0],Y+1.7,p[1],i<2?1.9:.3,.2,i<2?.3:1.9,r,2)}}});
   (k==0?(main?GROUND[theme]||GROUND.hall:theme=='barracks'?GROUND.barracks:theme=='market'?GROUND.market:[GROUND.hall,GROUND.council,GROUND.barracks][(ia+ib*2)%3]):UP[Math.floor(R()*UP.length)])(g);
   for(const s of L>26?[-1,1]:[0]){const a=s*L/4,b=(6+D)/2;soft(()=>{const p=f(a,b),t=Y+Math.min(g.H-.4,5.2);for(let i=0;i<8;i++){const t2=i*.785;box(WDK,p[0]+Math.cos(t2)*1.1,t-.8,p[1]+Math.sin(t2)*1.1,.9,.14,.14,-t2+1.57,2);cyl(0xffc25a,p[0]+Math.cos(t2)*1.1,t-.64,p[1]+Math.sin(t2)*1.1,.07,.02,.35,4,5)}box(0x2c2620,p[0],t-.7,p[1],.06,Y+H-t+.3,.06,0,3)});g.lamp(a,Math.min(g.H-1.6,4),b)}}}}})
}
// what stands on each floor; a runs along the stair wall, b away from it
const mid=g=>(6.4+g.D)/2;
const table=(g,a,b,l,w=1.5)=>{g.put(WD,a,.75,b,l,.14,w);for(const s of[-1,1]){g.put(WDK,a+s*(l/2-.4),0,b,.3,.75,w*.7);g.put(WDK,a,.42,b+s*(w/2+.7),l-.4,.12,.5)}soft(()=>{for(let i=0;i<l/1.3;i++)g.put([0xc9a24a,0xb8b0a0,0x8a5a34,0xa84a32][i%4],a-l/2+.6+i*1.3,.89,b+(i%2-.5)*.7,.34,.12,.34,3)})};
const cols=(g,b0,h)=>{for(let a=-g.L/2+4;a<=g.L/2-3.9;a+=Math.max(6,(g.L-8)/Math.max(1,Math.floor((g.L-8)/7))))for(const b of b0){g.cyl(DK,a,0,b,.95,.95,.5,10,0);g.cyl(0xd3c6aa,a,.5,b,.62,.56,h-1,10,0);g.cyl(DK,a,h-.6,b,.7,1.05,.6,10,0)}};
const banner=(g,a,b,c)=>g.wall&&soft(()=>{g.put(WDK,a,4.7,b,1.9,.12,.12,2,0);g.put(c,a,1.9,b,1.6,2.8,.07,3,0);g.put(GOLD,a,2.9,b,.6,.6,.12,3,0)});
const hearth=(g,a,b)=>{if(!g.wall)return;g.put(0x6d675f,a,0,b,4.2,.4,1.4,0);for(const s of[-1,1])g.put(0x857b6c,a+s*1.7,.4,b,.7,2.4,1.3,0);g.put(0x857b6c,a,2.8,b,4.4,1.1,1.5,0);soft(()=>{for(const s of[-.6,0,.6])g.cyl(0xffa03a,a+s,.4,b,.36,.03,1.1+Math.abs(s)*.4,5,5)});g.lamp(a,1.4,b-1)};
const GROUND={
 throne(g){const b=g.D-3,m=0;soft(()=>g.put(RED,m,.02,mid(g),3,.05,g.D-8,3,0));for(const[i,w]of[[0,11],[1,9],[2,7]])g.put(0xcfc2a2,m,i*.35,b+i*.3,w,.35,5-i*.6,0,0);g.put(GOLD,m,1.05,b+1.2,2.3,.9,1.6,3,0);g.put(GOLD,m,1.05,b+2,2.5,4.2,.4,3,0);g.put(RED,m,1.95,b+1.1,1.7,.15,1.3,3,0);for(const s of[-1,1]){g.put(GOLD,m+s*1.2,1.05,b+1.2,.3,1.5,1.5,3,0);g.torch(m+s*4.6,2.6,b);banner(g,m+s*3.4,g.D-.2,RED);banner(g,m+s*7,g.D-.2,0x33506b)}cols(g,[8,g.D-5.5],Math.min(g.H,7));for(const s of[-1,1])if(g.L>30)table(g,s*g.L/3.3,mid(g)-1,7)},
 hall(g){const b=mid(g);cols(g,g.D>18?[7.6,g.D-2.2]:[g.D-1.4],Math.min(g.H,7));for(const s of g.L>24?[-1,1]:[0])table(g,s*g.L/4,b,Math.min(9,g.L/3));hearth(g,g.L/3.2,g.D-.8);banner(g,-g.L/3,g.D-.1,0x33506b);banner(g,-g.L/6,g.D-.1,RED);for(let i=0;i<4;i++)g.cyl(WD,-g.L/2+1.4+i*1.2,0,g.D-1.1,.55,.55,1.3,9)},
 council(g){const b=mid(g);soft(()=>g.put(0x33506b,0,.02,b,g.L*.7,.05,4.4,3,0));for(const s of[-1,1])for(let i=0;i<3;i++)for(const t of[-1,1])g.put(i%2?WD:0x7a5636,t*g.L*.2,0,b+s*(3.6+i*1.5),g.L*.26,.5+i*.45,1.4);g.put(WDK,g.L*.38,0,b,2.4,1.3,3);g.put(GOLD,g.L*.38,1.3,b,2.5,.12,3.1,3);for(const s of[-1,1])banner(g,s*g.L/4,g.D-.1,s>0?0x33506b:0x6d5a86);cols(g,[g.D-1.4],Math.min(g.H,7))},
 barracks(g){for(let a=-g.L/2+2;a<g.L/2-2;a+=2.6){g.put(WD,a,0,g.D-1.7,1.3,.55,2.5);g.put(0x8a8f82,a,.55,g.D-1.7,1.2,.2,2.4,3)}for(const s of[-1,1]){g.put(WDK,s*g.L/4,0,8.2,6,1.9,.3);soft(()=>{for(let i=0;i<8;i++){g.put(0xaeb4b8,s*g.L/4-2.6+i*.75,.2,8.5,.09,2.3,.09,3);g.put(0xc9ced2,s*g.L/4-2.6+i*.75,2.5,8.5,.2,.4,.06,3)}})}table(g,0,mid(g),6);for(const s of[-1,1]){g.cyl(WDK,s*g.L/3,0,mid(g),.16,.16,2,6);g.put(PL,s*g.L/3,1,mid(g),1.1,.9,.5,2)}},
 market(g){for(let i=0;i<6;i++){const a=(i%3-1)*g.L/3.4,b=i<3?8.6:g.D-3;g.put(WD,a,0,b,3.4,1,1.4);soft(()=>{for(let j=0;j<8;j++)g.put([0xc46a34,0x8a9a3c,0xd8b04a,0x7a4fb0,0x2f98a4,0xa03a30][(i+j)%6],a-1.4+j*.4,1,b+(j%2-.5)*.6,.3,.3,.3,3);g.put([0xb5483a,0x3f6f7a,0xc9983c][i%3],a,2.9,b,3.9,.12,2.2,3)});for(const s of[-1,1])g.put(WDK,a+s*1.7,0,b,.14,2.9,.14)}cols(g,[g.D-1.2],Math.min(g.H,7))},
 temple(g){const b=g.D-2.6;g.put(0xe6dcc6,0,0,b,8,.5,4,0);g.put(0xe6dcc6,0,.5,b,3,1.1,1.3,0);soft(()=>g.put(GOLD,0,1.6,b,3.2,.1,1.5,3));for(let i=0;i<3;i++)for(const s of[-1,1])g.put(WD,s*4,0,7.6+i*2.4,5.4,.5,.6);for(const s of[-1,1]){g.torch(s*3.2,2.4,b);g.cyl(0xe6dcc6,s*5.6,0,b,1,.8,1,8,0);g.cyl(0xf0e8d6,s*5.6,1,b,.6,.35,2.8,8,3)}cols(g,[7.2],Math.min(g.H,7))}};
const shelf=(g,a,b,l)=>{g.put(WDK,a,0,b,l,3,.75);soft(()=>{for(let r=0;r<4;r++)for(let i=0;i<l/.55-1;i++)for(const s of[-1,1])g.put([0x7a2f2a,0x2f4a62,0x5d6b3a,0xa8803c,0x4a3a5a][(i*3+r*2)%5],a-l/2+.5+i*.55,.25+r*.68,b+s*.36,.42,.42+(i%3)*.05,.12,3)})};
const bed=(g,a,b)=>{g.put(WD,a,0,b,2,.55,2.8);g.put(0xe9e2d0,a,.55,b,1.9,.22,2.7,3);g.put(RED,a,.62,b-.4,2,.22,1.8,3);g.put(WD,a,0,b+1.4,2.1,1.7,.2)};
const UP=[
 g=>{for(let b=8.2;b<g.D-1.5;b+=3)for(const s of[-1,1])shelf(g,s*g.L/4,b,g.L*.3);table(g,0,mid(g),2.6,2)},
 g=>{const n=Math.max(2,Math.floor(g.L/8));for(let i=0;i<n;i++){const a=((i+.5)/n-.5)*g.L;bed(g,a,g.D-1.8);g.put(WDK,a+2,0,g.D-.8,1.4,2.1,.9);if(i)g.put(0xcbbd9f,a-g.L/n/2,0,g.D-2.6,.3,3.2,5)}soft(()=>g.put(0x6d3a34,0,.02,8.4,g.L*.7,.04,2.4,3))},
 g=>{for(let i=0;i<4;i++){const a=((i+.5)/4-.5)*g.L*.86;g.put(WDK,a,0,g.D-.7,4,1.8,.35);soft(()=>{for(let j=0;j<5;j++)g.put(0xb8bec2,a-1.6+j*.8,.3,g.D-.9,.1,2.2,.1,3)})}for(let i=0;i<7;i++)g.put(i%2?WD:0x7a5636,-g.L/3+i*g.L/9,0,8.4+(i%3)*.4,1.4,.9,1);hearth(g,0,g.D-.8)},
 g=>{table(g,0,mid(g),5,3.4);soft(()=>{g.put(0xd9c594,0,.9,mid(g),4.4,.03,2.8,3);g.put(0x7b9a5c,-.4,.93,mid(g),2.2,.03,1.5,3)});shelf(g,-g.L/3.2,g.D-.8,g.L*.24);shelf(g,g.L/3.2,g.D-.8,g.L*.24);banner(g,0,g.D-.1,0x33506b)},
 g=>{for(const s of[-1,1])table(g,s*g.L/4,mid(g),g.L*.28);hearth(g,0,g.D-.8);for(let i=0;i<3;i++)g.cyl(WD,-g.L/2+1.2,0,8+i*1.3,.55,.55,1.3,9)}];
// round keep: a ramped stair runs round the inside of the wall
export function round(x,z,r,y,h,c,theme,top=h){let da=0,bd=1e9;for(let i=0;i<48;i++){const a=i*.1309;for(let d=r+2;d<r+26;d+=1.5)if(onRoad(x+Math.cos(a)*d,z+Math.sin(a)*d,1)){if(d<bd){bd=d;da=a}break}}
 const n=Math.max(12,Math.round(6.283*r/5)),st=6.283/n,ds=r>30?[0,Math.round(n/3),Math.round(2*n/3)]:[0,n>>1],pw=2*(r-.65)*Math.tan(st/2)+.12;
 for(let i=0;i<n;i++){const a=da+i*st,X=x+Math.cos(a)*(r-.65),Z=z+Math.sin(a)*(r-.65),R=-a+1.5708;if(ds.includes(i)){box(c,X,y+5.6,Z,pw,h-5.6,TH,R);box(DK,x+Math.cos(a)*(r+.1),y+5.5,z+Math.sin(a)*(r+.1),pw+1,1,1.2,R);for(const s of[-1,1])torch(x+Math.cos(a+s*st*.75)*(r+.5),y+3.6,z+Math.sin(a+s*st*.75)*(r+.5))}else box(c,X,y-2,Z,pw,h+2,TH,R)}
 cyl(IN,x,y-1,z,r-1,r-1,1.3,24,0);cyl(DK,x,y+h-.4,z,r-.3,r-.3,.5,24,0);
 const ri=r-1.4,H=7,m=r<34?Math.max(1,Math.floor((top-1)/H)):1,rs=ri-1.7;
 rooms.push({x,z,y,h,r,n:m,H,build(R,K){const lv=k=>k?y+k*H:y+.3,N=28,hv=m>1?ri-3.5:ri;
  if(K)cyl(FL,x,lv(K)-.4,z,hv,hv,.4,28,2);
  const dA=ds.map(i=>da+i*st),a0=da+st*1.2;for(let i=N*K;i<Math.min(N*(m-1),N*(K+1));i++){const a=a0+(i+.5)/N*6.283,t=y+.3+(i+1)*(H*(m-1)-.3)/(N*(m-1));box(i%2?0xa58a62:PL,x+Math.cos(a)*rs,t-.4,z+Math.sin(a)*rs,6.283*(rs+1.6)/N+.1,.4,3.3,-a+1.5708,2)}
  for(let k=K;k<=K;k++){const Y=lv(k),A=(c,a,d,t,w,hh,e,mm=2)=>box(c,x+Math.cos(a)*d,Y+t,z+Math.sin(a)*d,w,hh,e,-a+1.5708,mm),nl=r>34?6:hv>14?3:1;
   for(let i=0;i<nl;i++){const a=i/nl*6.283+.4,d=nl>1?hv*.55:0;soft(()=>cyl(0xffc25a,x+Math.cos(a)*d,Y+4.6,z+Math.sin(a)*d,.5,.1,.5,8,5));lamps.push([x+Math.cos(a)*d,Y+4.2,z+Math.sin(a)*d,1])}
   if(k==0&&theme=='temple'){for(let i=0;i<16;i++){const a=da+(i+.5)/16*6.283;cyl(DK,x+Math.cos(a)*ri*.72,Y,z+Math.sin(a)*ri*.72,1.5,1.5,.6,12);cyl(0xf0e8d6,x+Math.cos(a)*ri*.72,Y+.6,z+Math.sin(a)*ri*.72,1,.85,h-2.2,12,3)}cyl(0xe6dcc6,x,Y,z,Math.min(13,ri*.4),Math.min(13,ri*.4),.5,24,3);cyl(0xe6dcc6,x,Y+.5,z,Math.min(11,ri*.33),Math.min(11,ri*.33),.5,24,3);
    const g=r>34?3:1;for(let i=0;i<g;i++){const a=da+3.14+i*2.094,d=g>1?5.5:0,X=x+Math.cos(a)*d,Z=z+Math.sin(a)*d,q=[0xd0ad54,0xbc4630,0x9cc0d2][i];box(0xcfc2a2,X,Y+1,Z,3,1.4,3,-a+1.57);cyl(q,X,Y+2.4,Z,1.1,.6,4,10,3);cyl(q,X,Y+5.4,Z,.95,.5,1.2,10,3);blob(0xf0e8d6,X,Y+7.3,Z,.75,1.1,i+1);soft(()=>cyl(q,X,Y+8.1,Z,1.1,1.1,.12,14,5))}
    for(let i=0;i<30;i++){const a=da+(i+.5)/30*6.283;if(dA.some(q=>Math.cos(q-a)>.975))continue;A(WD,a,ri*.54,0,ri*.09,.5,.7)}}
   else if(k==0&&theme=='throne'){const a=da+3.1416,p=(d,s)=>[x+Math.cos(a)*d-Math.sin(a)*s,z+Math.sin(a)*d+Math.cos(a)*s];soft(()=>box(RED,x,Y+.02,z,3,.05,hv*1.5,-a+1.57,3));for(let i=0;i<3;i++)A(0xcfc2a2,a,hv*.62+i*.4,i*.35,9-i*1.6,.35,5.4-i*.7,0);A(GOLD,a,hv*.62+2.1,1.05,2.6,4.6,.4,3);A(GOLD,a,hv*.62+1.2,1.05,2.4,.9,1.5,3);A(RED,a,hv*.62+1.1,1.95,1.8,.12,1.3,3);for(const s of[-1,1]){const t=p(hv*.62,s*5.4);torch(t[0],Y+2.7,t[1],1);for(let i=0;i<4;i++){const c=p(hv*(.55-i*.36),s*hv*.42);cyl(DK,c[0],Y,c[1],.9,.9,.5,10,0);cyl(0xd3c6aa,c[0],Y+.5,c[1],.6,.55,5.8,10,0)}}}
   else if(k==0&&theme=='market'){for(let i=0;i<9;i++){const a=da+(i+.5)/9*6.283;if(dA.some(q=>Math.cos(q-a)>.96))continue;A(WD,a,hv*.72,0,3.6,1,1.4);soft(()=>{A([0xb5483a,0x3f6f7a,0xc9983c][i%3],a,hv*.72,2.8,4,.12,2.4,3);for(let j=0;j<6;j++)box([0xc46a34,0x8a9a3c,0xd8b04a,0x7a4fb0,0x2f98a4][(i+j)%5],x+Math.cos(a)*hv*.72-Math.sin(a)*(j-2.5)*.5,Y+1,z+Math.sin(a)*hv*.72+Math.cos(a)*(j-2.5)*.5,.35,.35,.35,a,3)})}cyl(0xcfc2a2,x,Y,z,2.4,2.4,.9,14);soft(()=>cyl(0x4d8a92,x,Y+.9,z,2.1,2.1,.08,14,3))}
   else{const t=(k+Math.floor(R()*3))%3;if(t==0){cyl(WD,x,Y+.7,z,2.6,2.6,.16,14,2);cyl(WDK,x,Y,z,.6,.5,.7,8,2);for(let i=0;i<8;i++){const a=i*.785;A(WDK,a,3.6,0,.8,.5,.8)}}for(let i=0;i<8;i++){const a=da+(i+.5)*.785,d=hv-1.6;if(k==0&&dA.some(q=>Math.cos(q-a)>.93))continue;if(t==1){A(WDK,a,d,0,3.6,3,.8);soft(()=>{for(let j=0;j<4;j++)A([0x7a2f2a,0x2f4a62,0x5d6b3a,0xa8803c][(i+j)%4],a,d-.38,.3+j*.68,3.2,.45,.12,3)})}else if(t==2){A(WD,a,d-.4,0,2,.55,2.8);A(i%2?RED:0x33506b,a,d-.4,.55,1.9,.25,2.6,3)}else A(i%2?WD:0x7a5636,a,d,0,1.6,1,1.2)}}}}})
}
let M=null;
function make(S,o,k){const b=new Buf(9000);intoHard(b,()=>{const R=rng(Math.abs(Math.round(o.x*7+o.z*13))+11+k*97);R();o.build(R,k)});M??=mat();const m=new T.Mesh(b.geo(),M);m.receiveShadow=true;m.matrixAutoUpdate=false;S.add(m);o.m[k]=m}
export function openRooms(S,p,all){let did=false;for(const o of rooms){o.m??=[];const d=Math.hypot(p.x-o.x,p.z-o.z)-o.r;if(all){if(d<1)for(let k=0;k<o.n;k++)if(!o.m[k])make(S,o,k);continue}
  const c=Math.max(0,Math.min(o.n-1,Math.floor((p.y+.8-o.y)/o.H))),near=d<4&&p.y>o.y-3&&p.y<o.y+o.h+4;for(let k=0;k<o.n;k++){const v=near?Math.abs(k-c)<2:k==0&&d<26&&p.y<o.y+14;if(v&&!o.m[k]&&!did){make(S,o,k);did=true}if(o.m[k])o.m[k].visible=v}}return did}
