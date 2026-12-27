// DRG礦脈: an open shaft with a spiral stair, and real caverns underneath, shaped by a distance field that you also collide with.
import * as T from 'three';
import {Buf,into,intoHard,box,cyl,blob,tube,hy,wx,wz,rng} from './core.js';
const X=wx(715),Z=wz(1465),R0=16.5,WD=0x6a4a2e;export const MINE={x:X,z:Z,r:R0,y:0,base:0};
// rooms: [dx,dz,radius,height] and the tunnels between them
const RM=[[0,0,34,24],[88,22,27,19],[-78,46,30,22],[-28,-92,29,20],[62,-74,21,15],[130,86,24,20],[-150,-8,21,16],[60,96,20,15]],TU=[[0,1],[0,2],[0,3],[3,4],[4,1],[1,5],[2,6],[6,3],[5,7],[7,2]];
const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
// negative inside the open space
export function sdf(x,y,z){x-=X;z-=Z;y-=MINE.base;let d=1e3;for(const[a,b,r,h]of RM){const u=(x-a)/r,v=(y-h*.12)/h,w=(z-b)/r;d=smin(d,(Math.hypot(u,v,w)-1)*Math.min(r,h),7)}
 for(const[i,j]of TU){const a=RM[i],b=RM[j],ux=b[0]-a[0],uz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*ux+(z-a[1])*uz)/(ux*ux+uz*uz)));d=smin(d,Math.hypot(x-a[0]-ux*t,(y-3)*.9,z-a[1]-uz*t)-5.6,5)}
 d+=(Math.sin(x*.31+y*.2)*Math.sin(z*.27+1)*Math.sin(y*.36+x*.11)*1.5+Math.sin(x*.09+z*.13)*.9)*Math.min(1,Math.max(0,(y-1)/4));
 d=Math.max(d,-y+Math.sin(x*.16)*Math.sin(z*.19)*.5);
 return Math.min(d,Math.max(Math.hypot(x,z)-R0,-y))}
export const over=(x,z)=>Math.hypot(x-X,z-Z)<R0;                // is there a hole in the ground here
export const under=(x,y,z)=>Math.hypot(x-X,z-Z)<250&&(over(x,z)?y<MINE.y+.2:y<MINE.y-9);
// never answers higher than you already are: starting inside rock used to lift you forever
export function caveFloor(x,y,z){let t=Math.min(y+.6,MINE.y+.5);if(sdf(x,t,z)>-.03)return Math.min(y,Math.max(MINE.base,t-.6));for(let i=0;i<90;i++){const d=-sdf(x,t,z);if(d<.03)return Math.min(t,y+.6);t-=Math.max(.04,d*.7);if(t<MINE.base-3)break}return MINE.base-1}
export function cavePush(p,y){for(let i=0;i<4;i++){const d=sdf(p.x,y,p.z)+.8;if(d<=0)return;const e=.4,gx=sdf(p.x+e,y,p.z)-sdf(p.x-e,y,p.z),gz=sdf(p.x,y,p.z+e)-sdf(p.x,y,p.z-e),l=Math.hypot(gx,gz);if(l<1e-4)return;p.x-=gx/l*Math.min(d,.7);p.z-=gz/l*Math.min(d,.7)}}
const L=[];                                                     // baked lights [x,y,z,r,g,b,power]
export function mine(S,crowd){MINE.y=hy(X,Z);MINE.base=MINE.y-54;const R=rng(77),B=MINE.base,depth=54;R();
 for(const[a,b,r,h]of RM)for(let i=0;i<5;i++){const t=R()*6.28,q=r*(.35+.4*R());L.push([X+a+Math.cos(t)*q,B+2.6,Z+b+Math.sin(t)*q,1,.62,.26,13,1])}
 for(const[i,j]of TU)for(const t of[.35,.65]){const a=RM[i],b=RM[j];L.push([X+a[0]+(b[0]-a[0])*t,B+3.2,Z+a[1]+(b[1]-a[1])*t,1,.62,.26,11,1])}
 const GC=[[1,.12,.1,0xe04436],[.1,.75,.95,0x35b6cc],[1,.62,.12,0xf0b03c],[.55,.25,1,0x8f5cd8]],cr=[];
 for(let i=0;i<46;i++){const k=RM[i%RM.length],t=R()*6.28,q=k[2]*(.55+.4*R()),x=X+k[0]+Math.cos(t)*q,z=Z+k[1]+Math.sin(t)*q,g=GC[i%4];if(sdf(x,B+2,z)>-1)continue;const y=caveFloor(x,B+4,z);cr.push([x,y,z,g]);if(i%2)L.push([x,y+2.5,z,g[0],g[1],g[2],9,0])}L.push([X-150,B+4.4,Z-12,1,.7,.4,16,0],[X+62,B+3,Z+97,.2,.8,1,14,0])
 const bake=b=>{for(let i=0;i<b.n;i++){const x=b.p[i*3],y=b.p[i*3+1],z=b.p[i*3+2],nx=b.nr[i*4]/127,ny=b.nr[i*4+1]/127,nz=b.nr[i*4+2]/127;let r=.045,g=.042,q=.055;const up=Math.max(0,1-Math.hypot(x-X,z-Z)/30)*Math.pow(Math.max(0,(y-B)/depth*.8+.2),1.6)*.55;r+=up;g+=up;q+=up*1.05;for(const l of L){const dx=l[0]-x,dy=l[1]-y,dz=l[2]-z,d=dx*dx+dy*dy+dz*dz;if(d>1300)continue;const e=Math.sqrt(d)||1,n=Math.abs((dx*nx+dy*ny+dz*nz)/e)*.75+.25,k=n*l[6]/(d+9)*(1-d/1300);r+=l[3]*k;g+=l[4]*k;q+=l[5]*k}
   if(b.m[i]>3){r=g=q=1}const o=i*4;b.c[o]=Math.min(255,b.c[o]*Math.min(3,r));b.c[o+1]=Math.min(255,b.c[o+1]*Math.min(3,g));b.c[o+2]=Math.min(255,b.c[o+2]*Math.min(3,q))}return b};
 const M=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false}),put=b=>{const g=bake(b).geo();g.deleteAttribute('m');const m=new T.Mesh(g,M);m.matrixAutoUpdate=false;S.add(m);return m};
 // cave walls by surface nets on the distance field
 const C=3,nx=132,ny=30,nz=106,ox=X-202,oy=B-4,oz=Z-158,V=new Float32Array(nx*ny*nz),id=(i,j,k)=>(k*ny+j)*nx+i;for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)V[id(i,j,k)]=j*C+oy>MINE.y-.5&&!over(i*C+ox,k*C+oz)?1:sdf(i*C+ox,j*C+oy,k*C+oz);
 const pt=new Map(),b=new Buf(60000);for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let n=0,x=0,y=0,z=0;const e=(a,b2,c,d,f,g)=>{const p=V[id(i+a,j+b2,k+c)],q=V[id(i+d,j+f,k+g)];if(p<0!=q<0){const t=p/(p-q);x+=a+(d-a)*t;y+=b2+(f-b2)*t;z+=c+(g-c)*t;n++}};
   for(const a of[0,1])for(const c of[0,1]){e(0,a,c,1,a,c);e(a,0,c,a,1,c);e(a,c,0,a,c,1)}if(n)pt.set(id(i,j,k),[ox+(i+x/n)*C,Math.min(MINE.y-.2,oy+(j+y/n)*C),oz+(k+z/n)*C])}
 const colr=p=>{const y=p[1]-B;return y<1.2?0x8a7a68:Math.sin(y*.55+Math.sin(p[0]*.07)*2)>.35?0x8d745e:0x74665c};
 for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const v=V[id(i,j,k)]<0;[[1,0,0],[0,1,0],[0,0,1]].forEach(([a,b2,c],ax)=>{if(v==V[id(i+a,j+b2,k+c)]<0)return;const o=ax==0?[[0,-1,-1],[0,0,-1],[0,0,0],[0,-1,0]]:ax==1?[[-1,0,-1],[0,0,-1],[0,0,0],[-1,0,0]]:[[-1,-1,0],[0,-1,0],[0,0,0],[-1,0,0]],q=o.map(d=>pt.get(id(i+d[0],j+d[1],k+d[2])));if(q.every(Boolean)&&!q.every(p=>p[1]>MINE.y-1.3))b.quad(...q,colr(q[0]),0)})}
 put(b).name="cave";
 // stair, props, crystals
 const N=Math.ceil(depth/.5),turn=2.15*6.283,a0=1.571;put(intoHard(new Buf(20000),()=>{for(let i=0;i<N;i++){const a=a0+(i+.5)/N*turn,y=MINE.y-(i+1)*depth/N;box(i%2?0xa07a50:0x8c6840,X+Math.cos(a)*(R0-2.2),y,Z+Math.sin(a)*(R0-2.2),turn*(R0-.6)/N+.08,.42,3.4,-a+1.5708,2);if(i%5==0)tube(WD,[[X+Math.cos(a)*(R0-3.8),y,Z+Math.sin(a)*(R0-3.8)],[X+Math.cos(a)*(R0-3.8),y+1.6,Z+Math.sin(a)*(R0-3.8)]],.08,.08,4,2);if(i%12==6)box(0x4a3422,X+Math.cos(a)*(R0-1),y-1.2,Z+Math.sin(a)*(R0-1),.4,1.2,4,-a+1.5708,2)}
  for(const l of L)if(l[7]){const y=caveFloor(l[0],l[1]+1,l[2]);cyl(0x4a3422,l[0],y,l[2],.09,.09,l[1]-y,5,2);box(0xffc870,l[0],l[1]-.1,l[2],.34,.45,.34,.4,4)}
  for(const[x,y,z,g]of cr)for(let i=0;i<4;i++){const s=1.6+R()*3.6;cyl(g[3],x+(R()-.5)*1.8,y-.4,z+(R()-.5)*1.8,.34+s*.09,0,s,5,i==0?4:3,0,(R()-.5)*s*.6,(R()-.5)*s*.6)}
  for(let i=0;i<26;i++){const k=RM[i%RM.length],t=R()*6.28,q=k[2]*(.3+.5*R()),x=X+k[0]+Math.cos(t)*q,z=Z+k[1]+Math.sin(t)*q;if(sdf(x,B+2,z)>-2||Math.hypot(x-X,z-Z)<20)continue;const y=caveFloor(x,B+4,z);i%3==0?blob(0x7b6d62,x,y+.6,z,1.4+R()*1.6,.8,i):i%3==1?(box(WD,x,y,z,1.2,1.2,1.2,R()*3,2),box(0x7a5636,x+1.4,y,z+.3,1,1,1,R()*3,2)):cyl(WD,x,y,z,.6,.6,1.4,8,2)}
  // rails and ore carts through the main tunnels, timber sets every few metres
  for(const[i,j]of TU){const a=RM[i],b2=RM[j],l=Math.hypot(b2[0]-a[0],b2[1]-a[1]),dx=(b2[0]-a[0])/l,dz=(b2[1]-a[1])/l,r=-Math.atan2(dz,dx);for(let t=a[2]*.55;t<l-b2[2]*.55;t+=2){const x=X+a[0]+dx*t,z=Z+a[1]+dz*t;const y=caveFloor(x,B+4,z);box(0x4a3422,x,y-.12,z,.4,.24,2.2,r,2);for(const s of[-1,1])box(0x8f8a84,x-dz*s*.7,y+.06,z+dx*s*.7,2.1,.14,.12,r,3);if(Math.round(t)%9<2&&sdf(x,B+5.6,z)>-4.5){for(const s of[-1,1])box(WD,x-dz*s*3.4,y-.3,z+dx*s*3.4,.45,4.6,.45,r,2);box(WD,x,y+4.2,z,.5,.5,7.6,r,2)}}
   const x=X+a[0]+dx*l*.5,z=Z+a[1]+dz*l*.5,y=caveFloor(x,B+4,z);box(0x5f5a55,x,y+.5,z,2.4,1.1,1.6,r,3,1.15,1.15);for(let k=0;k<5;k++)blob([0xe04436,0x35b6cc,0xf0b03c,0x8f5cd8][k%4],x+(k-2)*.4,y+1.6,z+(k%2-.5)*.5,.38,1,k,4)}
  // 撤離倉 with its good sofa, in the far west chamber
  {const x=X-150,z=Z-12,y=caveFloor(x,B+4,z);cyl(0x5c6268,x,y,z,5.4,5.4,.7,8,3);for(let i=0;i<8;i++){if(i==2)continue;const a=i*.785;box(i%2?0xc9792e:0x6d747a,x+Math.cos(a)*5,y+.7,z+Math.sin(a)*5,4.2,4.6,.4,-a+1.571,3)}cyl(0x5c6268,x,y+5.3,z,5.6,2.4,2.2,8,3);cyl(0xc9792e,x,y+7.5,z,.8,.5,2.4,6,3);for(let i=0;i<4;i++){const a=i*1.571+.785;tube(0x3f4448,[[x+Math.cos(a)*5,y+3,z+Math.sin(a)*5],[x+Math.cos(a)*8,y,z+Math.sin(a)*8]],.35,.3,5,3)}box(0x7a2b26,x,y+.7,z-3.2,4.4,.8,1.5,0,3);box(0x7a2b26,x,y+1.5,z-3.8,4.4,1,.4,0,3);for(const s of[-1,1])box(0x7a2b26,x+s*2.1,y+1.4,z-3.2,.4,.6,1.5,0,3);blob(0x1c1a1a,x-1,y+1.7,z-3.1,.32,1.3,2,3,.1);blob(0xf0ede6,x+1,y+1.7,z-3.1,.32,1.3,3,3,.1);box(0xffc870,x,y+5,z,.8,.2,.8,0,4)}
  // 水痕碑石, split down the middle
  {const x=X+62,z=Z+99,y=caveFloor(x,B+4,z);for(const s of[-1,1])box(0x6b7a80,x+s*1.7,y-.4,z,2.8,6.6,1.3,s*.06,0,.75,.8);for(let i=0;i<6;i++)box(0x4fd0e6,x,y+.4+i*.9,z,.16,.7,1.34,0,6);cyl(0x5a5148,x,y-.2,z,4.6,4.2,.5,12)}
  // miners at work
  for(let i=0;i<18;i++){const k=RM[i%RM.length],t=R()*6.28,q=k[2]*(.25+.5*R()),x=X+k[0]+Math.cos(t)*q,z=Z+k[1]+Math.sin(t)*q;if(sdf(x,B+2,z)>-1.5||(i%6==0&&q<19))continue;const y=caveFloor(x,B+4,z),r=R()*6.28,c=[0xb5622e,0x3f6673,0x8b7a42][i%3];box(0x4a3a2c,x,y,z,.5,.6,.5,r,3);cyl(c,x,y+.5,z,.38,.3,.7,7,3);blob(0xe0b58c,x,y+1.4,z,.2,1,1,3,.05);blob(0xa8552a,x+Math.cos(r)*.12,y+1.2,z-Math.sin(r)*.12,.2,1.3,3,3,.1);cyl(0xd9a23a,x,y+1.48,z,.26,.12,.2,8,3);tube(WD,[[x+Math.cos(r)*.4,y+.5,z-Math.sin(r)*.4],[x+Math.cos(r)*.9,y+1.7,z-Math.sin(r)*.9]],.05,.05,4,2)}}));
}

// ---- the lift: call it or ride it with E. Its state is a direction and a start time, so every visitor sees it in the same place
export const lift={dir:0,q:0,y:0,m:null,moving:false};const RIDE=13;
export function makeLift(S){lift.y=MINE.y+.1;const b=into(new Buf(2500),()=>{box(0x5b4634,0,-.4,0,6,.4,6,0,2);for(const u of[-1,1])for(const v of[-1,1])box(0x3f4448,u*2.8,0,v*2.8,.24,3.6,.24,0,3);for(const u of[-1,1]){box(0x3f4448,u*2.8,3.5,0,.24,.24,5.8,0,3);box(0x3f4448,0,3.5,u*2.8,5.8,.24,.24,0,3);box(0x8c6840,u*2.85,1,0,.1,.16,5.4,0,2)}box(0x3f4448,0,3.6,0,.5,.3,5.8,0,3);box(0xffc870,0,3.1,0,.5,.4,.5,0,4);box(0xc9792e,2.6,0,2.2,.3,1.3,.3,0,3)});
 lift.m=new T.Mesh(b.geo(),new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x3a2c1c,emissiveIntensity:.7}));lift.m.castShadow=true;S.add(lift.m);lift.c=[-1.5,1.5].map(u=>{const m=new T.Mesh(new T.CylinderGeometry(.06,.06,1,5).translate(0,.5,0),new T.MeshBasicMaterial({color:0x1f1b18}));S.add(m);m.position.x=X+u;m.position.z=Z;return m});runLift()}
export function runLift(){const t=Math.max(0,Math.min(1,(Date.now()-lift.q)/1000/RIDE)),k=t*t*(3-2*t),top=MINE.y+.1,low=MINE.base+.62;lift.y=lift.dir?top+(low-top)*k:low+(top-low)*k;lift.moving=t<1;lift.m.position.set(X,lift.y,Z);lift.m.updateMatrixWorld();for(const c of lift.c){c.position.y=lift.y+3.6;c.scale.y=Math.max(.1,MINE.y+46-lift.y-3.6);c.updateMatrixWorld()}}
export const onLift=(x,z)=>lift.m&&Math.abs(x-X)<3&&Math.abs(z-Z)<3;
