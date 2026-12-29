// Ground that ends in stone instead of a slope: the raised courts before the great castles, and stairs wherever a floor lies above what is in front of it
import {level,hy,box,cyl,soft,blob,lamps,onRoad,push,sea} from './core.js';
const ST=0x9b9385,S2=0x867e72,DK=0x6d665c,LT=0xb3ab9b,IR=0x2f2f33;
export const TER=[];
export const onCourt=(x,z,m=3)=>TER.some(t=>{const X=x-t.x,Z=z-t.z,e=X*t.nx+Z*t.nz-t.e0,o=-X*t.nz+Z*t.nx;return e>-1&&e<F0+OUT+m&&Math.abs(o)<SD+OUT+m});
// steps from level y down to the ground, outward along n. Returns how far they reach
export function flight(x,z,nx,nz,w,y,o={}){const r=Math.atan2(nx,nz),at=(d,u)=>[x+nx*d+nz*u,z+nz*d-nx*u],T=o.tread||.5,g=d=>{const h=[-.5,-.25,0,.25,.5].map(u=>hy(...at(d,u*w))).sort((a,b)=>a-b);return[h[2],h[0]]};
 const L=[];let Y=y,d=0;for(let k=0;k<90;k++){const[m,l]=g(d+T/2);if(Y-m<=.34)break;Y-=Math.min(.26,Y-m);L.push([d,Y,l]);d+=T;if(sea(...at(d,0))<2)return 0}if(!L.length)return 0;
 L.forEach(([a,Y,l],i)=>{const p=at(a+T/2,0),b=Math.min(l,Y)-1.2;box(i%2?ST:LT,p[0],b,p[1],w,Y-b,T+.02,r)});
 // a wall on both sides, falling with the steps, and a bowl of fire at its head and foot
 if(o.cheek!==0)for(const s of[-1,1]){for(let i=0;i<L.length;i+=4){const n=Math.min(4,L.length-i),q=L[i],e=L[i+n-1],p=at(q[0]+n*T/2,s*(w/2+.36)),b=Math.min(e[2],e[1],hy(...p))-1.4;box(S2,p[0],b,p[1],.72,q[1]+.62-b,n*T+.02,r);soft(()=>box(LT,p[0],q[1]+.62,p[1],.92,.18,n*T+.12,r))}
  for(const[a,Yb]of[[-.1,y],...(L.length>9?[[d+.35,L.at(-1)[1]]]:[])]){const p=at(a,s*(w/2+.36)),b=Math.min(hy(...p),Yb)-1.4;box(ST,p[0],b,p[1],1.15,Yb+1.35-b,1.15,r);soft(()=>{box(LT,p[0],Yb+1.35,p[1],1.4,.22,1.4,r);cyl(IR,p[0],Yb+1.57,p[1],.2,.5,.42,8,3);cyl(0xffb040,p[0],Yb+1.95,p[1],.38,.05,1.05,6,5)});if(s>0||w>9)lamps.push([p[0],Yb+2.9,p[1],0])}}
 return d}
// a castle door above the street: a stone landing, then stairs straight ahead, or to one side along the wall where a house or a street is in the way
export function landing(d,y,id){const[x,z,nx,nz]=d,r=Math.atan2(nx,nz),free=(X,Z,ax,az,w)=>{let Y=y;for(let k=0;k<90;k++){const p=[X+ax*k*.5,Z+az*k*.5],g=hy(...p);if(k>3&&push({x:p[0],z:p[1]},w/2+.4,Y+.2,2.4))return false;if(Y-g<=.34)return k<4||!onRoad(...p,-1)||k<70;Y-=.26}return false};
 const D=5,W=7,slab=()=>{const p=[x+nx*(D/2+.2),z+nz*(D/2+.2)],g=Math.min(...[-1,0,1].flatMap(u=>[.5,D].map(k=>hy(x+nx*k+nz*u*W/2,z+nz*k-nx*u*W/2))))-1.5;box(ST,p[0],g,p[1],W,y-g,D+.4,r);soft(()=>box(LT,p[0],y-.35,p[1],W+.3,.32,D+.6,r));return p};
 const rail=(cx,cz,l,a)=>{box(S2,cx,y,cz,l,.85,.45,a);soft(()=>box(LT,cx,y+.85,cz,l+.1,.16,.7,a))};
 const F=[x+nx*(D+.4),z+nz*(D+.4)];if(free(F[0],F[1],nx,nz,W-1.4)){slab();for(const s of[-1,1])rail(x+nx*(D/2+.6)+nz*s*(W/2-.25),z+nz*(D/2+.6)-nx*s*(W/2-.25),D-.6,r+1.5708);return flight(F[0],F[1],nx,nz,W-1.5,y)}
 for(const s of[1,-1]){const a=[nz*s,-nx*s],q=[x+nx*(D/2+.4)+a[0]*W/2,z+nz*(D/2+.4)+a[1]*W/2];if(!free(q[0],q[1],a[0],a[1],D-1.4))continue;slab();rail(x+nx*(D+.1),z+nz*(D+.1),W,r);rail(x+nx*(D/2+.6)-a[0]*(W/2-.25),z+nz*(D/2+.6)-a[1]*(W/2-.25),D-.8,r+1.5708);return flight(q[0],q[1],a[0],a[1],D-1.5,y)}
 return 0}
// a court: x,z the middle of the castle, n the way out of its door, e0 how far off the wall is
const F0=50,SD=20,OUT=6.2;
export function terraces(w){for(const[x,z,nx,nz,e0]of w.plaza||[]){const at=(e,o)=>[x+nx*(e0+e)-nz*o,z+nz*(e0+e)+nx*o],y=hy(...at(25,0)),E=F0+OUT,H=SD+OUT,seg=[],fl=[];
  // the ground of the court itself is made level, up to the paving along the wall
  {const c=at(E/2,0),R=Math.hypot(E/2,H)+6;level(c[0],c[1],R,R+1,y-.03,(X,Z)=>{const dx=X-x,dz=Z-z,e=dx*nx+dz*nz-e0,o=-dx*nz+dz*nx;return e<1||e>E-3.4||Math.abs(o)>H-3.4||hy(X,Z)>y+1.2||onRoad(X,Z,1)})}
  const side=(a,b,n,cut)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),N=Math.max(1,Math.round(L/3.6)),d=[nx*n[0]-nz*n[1],nz*n[0]+nx*n[1]];
   const mid=at(...cut.slice(0,2)),go=hy(mid[0]+d[0]*7,mid[1]+d[1]*7),low=y-go>.7&&!onRoad(...mid,cut[2]/2)&&!push({x:mid[0]+d[0]*2,z:mid[1]+d[1]*2},cut[2]/2,y-1,3);
   for(let i=0;i<N;i++){const k=(i+.5)/N,e=a[0]+(b[0]-a[0])*k,o=a[1]+(b[1]-a[1])*k,p=at(e,o),q=[p[0]+d[0]*4.6,p[1]+d[1]*4.6],drop=y-Math.min(hy(...q),hy(p[0]+d[0]*1.5,p[1]+d[1]*1.5));if(drop<.55||onRoad(...p,1.2)||push({x:p[0],z:p[1]},1.2,y+.3,3))continue;const open=low&&Math.hypot(e-cut[0],o-cut[1])<cut[2]/2+.4;seg.push([p,d,L/N,y-drop,open])}
   if(low)fl.push([mid,d,cut[2]])};
  side([E,-H],[E,H],[1,0],[E,0,15]);for(const s of[-1,1])side([1.5,s*H],[E,s*H],[0,s],[40,s*H,8]);
  for(const[p,d,l,g,open]of seg){const r=Math.atan2(d[0],d[1]),b=(c,v,Y,w,h,t,m=0)=>box(c,p[0]+d[0]*v,Y,p[1]+d[1]*v,w,h,t,r,m);
   b(ST,0,g-2,l+.04,y+.12-g+2,1.1);b(LT,-2.2,y-.7,l+.04,.82,3.5);if(!open){b(S2,.15,y+.12,l+.04,.8,.5);soft(()=>{b(LT,.15,y+.92,l+.1,.18,.78);b(DK,.62,y-.35,l+.04,.4,.3)})}
   soft(()=>b(DK,.45,g-1,.8,y-g+.7,.7))}
  for(const s of[-1,1]){const p=at(E,s*H);if(seg.some(q=>Math.hypot(q[0][0]-p[0],q[0][1]-p[1])<3)&&!onRoad(...p,1.6)){const g=hy(...at(E+4,s*(H+4)))-2,r=Math.atan2(nx,nz);box(ST,p[0],g,p[1],2,y+1.6-g,2,r);soft(()=>{box(LT,p[0],y+1.6,p[1],2.3,.25,2.3,r);cyl(DK,p[0],y+1.85,p[1],.35,.8,.7,8);blob(0x5f8a44,p[0],y+2.9,p[1],.85,1,s+2)})}}
  for(const[p,d,W]of fl)flight(p[0]+d[0]*.55,p[1]+d[1]*.55,d[0],d[1],W,y+.12);
  TER.push({x,z,nx,nz,e0,y,at,fl:fl.length,seg:seg.length})}return TER}
