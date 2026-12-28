// What buildings leave behind: single stones, lengths of wall, drums, beams, planks and tiles. Every piece falls, bounces, slides down slopes that
// are too steep for it and lies on whatever is under it, other rubble included, so heaps grow by themselves and always follow the ground.
import * as T from 'three';
import {caveFloor,sdf} from './mine.js';
import {Buf,into,soft,box,blob,tube,cyl,face,hy,gfloor,standOn,small,rng,G} from './core.js';
const Rn=Math.random,W=0xffffff,LIVE=small?90:420,V=T.Vector3,UP=new V(0,1,0),A=new V(),B=new V(),Q=new T.Quaternion(),Q2=new T.Quaternion(),M=new T.Matrix4(),SC=new V(),PO=new V(),C=new T.Color();
// [build, half height, radius, how many]. The thin axis of every piece is y, so that it comes to rest on its broad side
const sh=(f,h,r,n)=>({f,h,r,n:small?Math.ceil(n/6):n}),r0=rng(77);r0();const j=k=>(r0()-.5)*k,grey=()=>{const v=205+r0()*50|0;return v<<16|v<<8|v},brick=(x,y,z,w,h,d,a=0)=>box(grey(),x+j(.05),y+j(.03),z+j(.05),w*(.94+j(.08)),h*.95,d*(.94+j(.08)),a+j(.07),3,.93+j(.08),.93+j(.08));
// courses of brick with a ragged outline. keep(i,k): is this one still there
const wall=(nx,nz,ly,keep)=>{for(let y=0;y<ly;y++)for(let k=0;k<nz;k++)for(let i=0;i<nx;i++){const u=(i-(nx-1)/2+(k%2?.5:0))*.86,v=(k-(nz-1)/2)*.46;if(keep(u,v,y))brick(u,y*.4-ly*.2,v,.86,.4,.46)}};
const prism=(P,h,c)=>{const t=P.map(p=>[p[0]*.93,h,p[1]*.93]),b=P.map(p=>[p[0],-h,p[1]]),n=P.length;for(let i=0;i<n;i++){const k=(i+1)%n;face(b[k],b[i],t[i],t[k],c,3)}for(let i=1;i<n-1;i++){face(t[0],t[i+1],t[i],t[i],c,3);face(b[0],b[i],b[i+1],b[i+1],c,3)}};
const SH=[
 sh(()=>{box(W,.02,-.34,0,1.15,.68,.82,.1,3,.86,.9);box(grey(),-.42,-.3,.24,.5,.5,.42,.5,3,.8,.8)},.34,.72,260),                                     // 0 hewn block, a corner off
 sh(()=>prism([[-.62,-.4],[.2,-.5],[.66,-.1],[.4,.44],[-.3,.5],[-.7,.12]],.3,W),.3,.66,240),                                                          // 1 split stone
 sh(()=>wall(3,3,2,(u,v,y)=>!(u>.6&&v>.2)&&!(y&&u<-.7)),.4,1.35,170),                                                                               // 2 a few bricks still in their mortar
 sh(()=>wall(5,5,2,(u,v,y)=>u*u/4.4+v*v/1.35<1.02-(y?.28:0)&&!(u>1.1&&v<-.4)),.4,2.2,110),                                                            // 3 a length of wall
 sh(()=>{wall(4,2,3,(u,v,y)=>!(y==2&&u>.2));for(let k=0;k<3;k++)brick(-1.35,-.6+.4*(k%2),.7+k*.42,.5,.4,.8,1.571)},.6,1.7,80),                         // 4 a corner
 sh(()=>{cyl(W,0,-.34,0,.72,.68,.68,9,3);cyl(grey(),.05,.3,0,.6,.45,.12,7,3)},.36,.75,60),                                                            // 5 drum of a column
 sh(()=>{prism([[-1.1,-.6],[.5,-.75],[1.15,-.2],[.75,.65],[-.55,.7]],.14,W);prism([[.8,-.5],[1.3,-.75],[1.45,-.3],[1.2,-.1]],.12,grey())},.16,1.2,170),   // 6 cracked flagstone
 sh(()=>blob(W,0,0,0,.72,.66,5,3,.36),.42,.7,150),                                                                                                  // 7 rough core of a wall
 sh(()=>{for(let i=0;i<17;i++){const a=i*2.4,q=.24*Math.sqrt(i)*1.5,s=.13+r0()*.2;box(grey(),Math.cos(a)*q,-.1,Math.sin(a)*q,s*1.6,s,s*1.2,a,3,.7,.75)}},.1,1.35,230),   // 8 crumbs
 sh(()=>{box(W,0,-.14,0,3.5,.28,.26,0,2);box(0xd8d0c8,-.6,.1,0,.3,.1,.3,0,3)},.15,1.75,130),                                                            // 9 beam
 sh(()=>{box(W,-.3,-.13,0,2.2,.26,.24,0,2);for(const[z,l,y]of[[-.07,.8,.05],[.05,1.15,-.04],[.02,.55,.08]])tube(W,[[.7,y,z],[.8+l,y+j(.2),z*2.4]],.085,.012,3,2)},.14,1.5,110),   // 10 snapped beam
 sh(()=>{for(let i=0;i<4;i++)box(grey(),j(.5),-.09+i*.045,(i-1.5)*.28,1.9+j(.7),.06,.25,j(.5),2)},.13,1.15,130),                                          // 11 floor boards
 sh(()=>{box(W,0,-.09,0,1.9,.12,1.5,0,3,.92,.9);for(const z of[-.7,.7])box(0x6b5444,0,-.12,z,2,.2,.17,0,2);box(0x6b5444,-.9,-.12,0,.17,.2,1.5,0,2);tube(0x6b5444,[[-.8,.03,-.6],[.8,.03,.6]],.09,.09,4,2)},.14,1.35,70),   // 12 panel of a timbered wall
 sh(()=>{for(let a=0;a<3;a++)for(let b=0;b<4;b++)if(!(a==2&&b==3)&&!(a==0&&b==0))box(grey(),(b-1.5)*.5+(a%2)*.22,-.06+a*.05,(a-1)*.42,.47,.055,.5,j(.12),3)},.12,1.15,150),       // 13 tiles still hanging together
 sh(()=>{for(let i=0;i<9;i++){const a=i*2.4,q=.32*Math.sqrt(i);box(grey(),Math.cos(a)*q,-.05,Math.sin(a)*q,.34+j(.2),.05,.4,a,3,.9,.7)}},.06,1,150),        // 14 broken tiles
 sh(()=>{for(let i=0;i<7;i++){const a=.2+i*.34,q=1.35;box(grey(),Math.cos(a)*q-.55,-.26,Math.sin(a)*q-.85,.5,.52,.62,-a+1.571,3,.86,.92)}},.28,1.3,60)     // 15 piece of an arch
],STONE=[0,0,0,1,1,1,2,2,2,3,6,6,7,7,8,8,8,5,4,15],WOOD=[9,9,10,10,11,11,8],TILE=[13,13,14,14,14,6],PLAS=[1,6,7,8,8,12,12,2,10];
let S0=null;const P=[],act=new Set(),near=new Map(),CE=8,nk=(x,z)=>Math.floor(x/CE)*8192+Math.floor(z/CE);
// how high rubble already lies on every square metre
const acc=new Map(),ak=(i,k)=>i*16384+k,av=(i,k)=>acc.get(ak(i,k))||0;
export const lie=(x,z)=>{if(!acc.size)return 0;const u=x-.5,v=z-.5,i=Math.floor(u),k=Math.floor(v),a=u-i,b=v-k;return(av(i,k)*(1-a)+av(i+1,k)*a)*(1-b)+(av(i,k+1)*(1-a)+av(i+1,k+1)*a)*b};
const CV=5e8,lieC=(x,z)=>{const u=x-.5,v=z-.5,i=Math.floor(u),k=Math.floor(v),a=u-i,b=v-k,q=(i,k)=>acc.get(ak(i,k)+CV)||0;return(q(i,k)*(1-a)+q(i+1,k)*a)*(1-b)+(q(i,k+1)*(1-a)+q(i+1,k+1)*a)*b};
// cv: down in the mine, where the floor is whatever lies under this height
const under=(x,z,y,cv)=>{if(cv){const f=caveFloor(x,y,z);return f+lieC(x,z)}const g=standOn(x,z,y,gfloor(x,z,y));return Math.abs(g-hy(x,z))<.7?g+lie(x,z):g};
export const all=()=>P;export const count=()=>[P.length,act.size,acc.size];
export function setup(S){S0=S;const mt=new T.MeshStandardMaterial({vertexColors:true,roughness:.95,side:T.DoubleSide});for(const s of SH){const g=into(new Buf(600),()=>soft(s.f)).geo();s.m=new T.InstancedMesh(g,mt,s.n);s.m.count=1;s.m.instanceMatrix.array.fill(0);s.m.frustumCulled=false;s.m.castShadow=s.m.receiveShadow=true;s.m.setColorAt(0,C.set(W));S.add(s.m);s.L=new Array(s.n).fill(null);s.at=0;s.d=false}}
const unlie=p=>{if(p.c)for(const[k,h]of p.c){const v=(acc.get(k)||0)-h;v<.01?acc.delete(k):acc.set(k,v)}p.c=null},unlist=p=>{if(p.nk!==undefined){const L=near.get(p.nk);if(L){const i=L.indexOf(p);if(i>=0)L.splice(i,1);if(!L.length)near.delete(p.nk)}p.nk=undefined}};
function drop(p){unlie(p);unlist(p);act.delete(p);const i=P.indexOf(p);if(i>=0)P.splice(i,1);p.sh.L[p.i]=null}
// a piece of kind k (see SH), let go somewhere with some speed
export function add(k,x,y,z,vx,vy,vz,c,s=1,cv=0){if(!S0||act.size>=LIVE)return false;const q=SH[k];let i=q.at;const old=q.L[i];if(old)drop(old);q.at=(i+1)%q.n;const p={sh:q,i,x,y,z,vx,vy,vz,s,h:q.h*s,r:q.r*s,q:new T.Quaternion().setFromEuler(new T.Euler(Rn()*6,Rn()*6,Rn()*6)),wx:(Rn()-.5)*9/s,wy:(Rn()-.5)*5,wz:(Rn()-.5)*9/s,ya:Rn()*6.28,tl:(Rn()-.5)*(k==8||k==14?.1:.55),tm:(Rn()-.5)*(k==8||k==14?.1:.5),t:0,n:0,c:null,snd:0,cv};q.L[i]=p;P.push(p);act.add(p);q.m.setColorAt(i,C.set(c));q.m.instanceColor.needsUpdate=true;q.m.count=Math.max(q.m.count,i+1);return true}
// which kind suits a surface: 0 stone, 1 tiles, 2 wood, 3 plaster
const pickOf=(m,big)=>{const L=m==2?WOOD:m==1?TILE:m==3?PLAS:STONE;let k=L[Rn()*L.length|0];if(big<.6&&(k==3||k==4||k==15))k=1;return k};
export const piece=(m,x,y,z,vx,vy,vz,c,s)=>{const k=pickOf(m,s);return add(k,x,y,z,vx,vy,vz,k==12||k==2&&m==3?0xd8d0be:c,s*(k==3||k==4?.75:1))};
// everything lying in a circle is loose again: the ground went, or something hit it
export function wake(x,z,r,kick=0,y,cv=0){for(let a=Math.floor((x-r)/CE);a<=Math.floor((x+r)/CE);a++)for(let b=Math.floor((z-r)/CE);b<=Math.floor((z+r)/CE);b++){const L=near.get(a*8192+b);if(L)for(const p of[...L]){const dx=p.x-x,dz=p.z-z,d=Math.hypot(dx,dz);if(d>r||!!p.cv!=!!cv||y!==undefined&&Math.abs(p.y-y)>r+3||act.size>=LIVE)continue;unlie(p);unlist(p);p.rest=0;p.n=0;p.t=0;act.add(p);if(kick){const f=kick*(1.15-d/r)/Math.sqrt(p.s);p.vx=dx/(d||1)*f+(Rn()-.5)*f*.5;p.vz=dz/(d||1)*f+(Rn()-.5)*f*.5;p.vy=f*(.5+Rn()*.7);p.wx=(Rn()-.5)*f;p.wz=(Rn()-.5)*f}else p.vx=p.vy=p.vz=0}}}
export function clear(){for(const s of SH){s.L.fill(null);s.at=0;if(s.m)s.m.count=0}P.length=0;act.clear();near.clear();acc.clear()}
const put=p=>{M.compose(PO.set(p.x,p.y,p.z),p.q,SC.setScalar(p.s));p.sh.m.setMatrixAt(p.i,M);p.sh.d=true};
let at0=0;export function tick(d,dust){
 // whatever has lost the ground under it falls again
 for(let k=0;k<14&&k<P.length;k++){const p=P[at0++%P.length];if(p.rest&&act.size<LIVE&&p.y-under(p.x,p.z,p.y+.7,p.cv)>1){unlie(p);unlist(p);p.rest=0;p.n=p.t=0;p.vx=p.vy=p.vz=0;act.add(p)}}
 if(!act.size)return;d=Math.min(d,.05);for(const p of act){p.t+=d;p.vy-=22*d;p.x+=p.vx*d;p.y+=p.vy*d;p.z+=p.vz*d;if(p.cv&&sdf(p.x,p.y+.3,p.z)>-.25){p.x-=p.vx*d*1.5;p.z-=p.vz*d*1.5;p.vx*=-.3;p.vz*=-.3}const e=p.n?p.h:p.r*.45;if(p.uf===undefined||p.y-e<p.uf+.05||Math.abs(p.x-p.ux)+Math.abs(p.z-p.uz)>.6){p.ux=p.x;p.uz=p.z;p.uf=under(p.x,p.z,p.y+.7,p.cv)}const S=p.uf;
  if(p.y-e<S){
   // which way the ground falls off here, rubble included
   const o=Math.max(.6,Math.min(1.3,p.r*.7));if(!(p.gk>0)){p.gk=3;p.ga=under(p.x+o,p.z,p.y+1,p.cv)-under(p.x-o,p.z,p.y+1,p.cv);p.gb=under(p.x,p.z+o,p.y+1,p.cv)-under(p.x,p.z-o,p.y+1,p.cv)}p.gk--;const a=p.ga,b=p.gb,gx=Math.max(-2.2,Math.min(2.2,a/(2*o))),gz=Math.max(-2.2,Math.min(2.2,b/(2*o))),l=Math.hypot(gx,1,gz),nx=-gx/l,ny=1/l,nz=-gz/l,vn=p.vx*nx+p.vy*ny+p.vz*nz;p.y=S+e;p.n++;
   if(vn<0){const k=vn<-4?1.22:1;p.vx-=nx*vn*k;p.vy-=ny*vn*k;p.vz-=nz*vn*k;if(vn<-5&&p.s>.7&&p.snd<2){p.snd++;dust?.(p.x,S+.2,p.z,p.s)}if(vn<-3){const f=Math.min(8,-vn*.6);p.wx=(Rn()-.5)*f;p.wz=(Rn()-.5)*f}}
   // friction holds on anything up to about 35 degrees; steeper than that it keeps sliding
   const v=Math.hypot(p.vx,p.vy,p.vz),fr=Math.min(v,(.68*22*ny+v*1.6)*d);if(v>1e-4){p.vx-=p.vx/v*fr;p.vy-=p.vy/v*fr;p.vz-=p.vz/v*fr}
   const u=Math.exp(-d*5);p.wx*=u;p.wy*=u;p.wz*=u;A.set(nx+p.tl*(1-Math.min(1,l-1)),ny,nz+p.tm*(1-Math.min(1,l-1))).normalize();Q.setFromUnitVectors(UP,A).multiply(Q2.setFromAxisAngle(UP,p.ya));p.q.slerp(Q,Math.min(1,d*(v<4?9:2.5)));
   if((p.mt=(p.mt||0)+d)>.45){p.still=Math.hypot(p.x-(p.ox??1e9),p.z-(p.oz??1e9))<.12;p.ox=p.x;p.oz=p.z;p.mt=0}if(p.still&&p.n>5||p.t>9){p.still=false;p.ox=undefined;p.q.copy(Q);p.y=S+p.h*.75;act.delete(p);p.rest=1;p.uf=undefined;p.gk=0;p.nk=nk(p.x,p.z);const N=near.get(p.nk);N?N.push(p):near.set(p.nk,[p]);
    // it is part of the heap now
    if(p.cv||Math.abs(S-lie(p.x,p.z)-hy(p.x,p.z))<.8){p.c=[];const R=Math.max(.8,p.r*.85);for(let i=Math.floor(p.x-R);i<=p.x+R;i++)for(let k=Math.floor(p.z-R);k<=p.z+R;k++){const q=1-Math.hypot(i+.5-p.x,k+.5-p.z)/(R+.45);if(q<=0)continue;const h=p.h*1.25*Math.min(1,q*1.7);if(h<.03)continue;const c=ak(i,k)+(p.cv?CV:0);acc.set(c,Math.min(9,(acc.get(c)||0)+h));p.c.push([c,h])}}}}
  else p.n=Math.max(0,p.n-1);
  if(!p.rest){const w=Math.hypot(p.wx,p.wy,p.wz);if(w>.05)p.q.premultiply(Q.setFromAxisAngle(A.set(p.wx/w,p.wy/w,p.wz/w),w*d))}put(p);if(p.y<(p.x>15000?-980:p.cv?-260:-120))drop(p)}
 for(const s of SH)if(s.d){s.m.instanceMatrix.needsUpdate=true;s.d=false}}
