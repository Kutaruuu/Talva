// A taller house is not a stretched one: it is cut open under the eaves, lifted, and gets whole new floors with windows, beams and sills of the usual size.
import * as T from 'three';
import {Buf,into,box,tube} from './core.js';
const TB=0x4a3220,FR=0x43301f,GL=0x2b2a2c,ST=0x857f74,SI=0xa39c8c;
// where a house can be cut: just under the eaves e, not through a window and not through a roof
export function cutAt(g,e){const p=g.attributes.position.array,m=g.attributes.m.array,n=p.length/9;let y=e-.35;for(let k=0;k<6;k++){let hit=0;for(let i=0;i<n;i++){const o=i*9,a=Math.min(p[o+1],p[o+4],p[o+7]),b=Math.max(p[o+1],p[o+4],p[o+7]);if(a<y&&b>y){if((m[i*3]&7)==1)return 0;if((m[i*3]&7)==4){hit=1;y=a-.16;break}}}if(!hit)return y}return y>1.5?y:0}
export function raise(g,e,n,sh,dh=2.85){const y0=cutAt(g,e);if(!y0)return null;const A=g.attributes,p=A.position.array.slice(),m=A.m.array,N=p.length/9,F=new Map();
 // the walls that are cut: which way they face, how far out, from where to where
 for(let i=0;i<N;i++){const o=i*9,a=Math.min(p[o+1],p[o+4],p[o+7]),b=Math.max(p[o+1],p[o+4],p[o+7]);if(!(a<y0&&b>y0))continue;const ux=p[o+3]-p[o],uy=p[o+4]-p[o+1],uz=p[o+5]-p[o+2],vx=p[o+6]-p[o],vy=p[o+7]-p[o+1],vz=p[o+8]-p[o+2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,l=Math.hypot(nx,ny,nz);const ax=Math.max(Math.abs(nx),Math.abs(nz))/l;if(ax<.985){if(ax<.94||l<1.2)for(let j=0;j<9;j++)p[o+j]=p[o+j%3];continue}if(l<4||a>y0-.4)continue;
  for(const[k,c,d]of[[0,nz,2],[1,nx,0]])if(Math.abs(c)/l>.94){let q=0;for(let j=0;j<3;j++)if(p[o+j*3+1]>y0)q=Math.max(q,Math.abs(p[o+j*3+d]))||q;const s=Math.sign(p[o+d]||1),u=2-d,x0=Math.min(p[o+u],p[o+3+u],p[o+6+u]),x1=Math.max(p[o+u],p[o+3+u],p[o+6+u]);if(x1-x0<1.7)continue;const key=[k,s,Math.round(q*5),Math.round(x0),Math.round(x1)].join(),w=F.get(key);if(!w)F.set(key,{k,s,q,x0,x1,m:(m[i*3]&7)})}}
 const W=[...F.values()],out=(f,x)=>!W.some(o=>o!=f&&o.k==f.k&&o.s==f.s&&o.q>f.q+.05&&x>o.x0-.1&&x<o.x1+.1),up=n*dh;
 for(let i=1;i<p.length;i+=3)if(p[i]>y0)p[i]+=up;
 const add=into(new Buf(600),()=>{for(const f of W){const L=f.x1-f.x0,b=(c,u,y,o,w,h,d,mm)=>f.k?box(c,f.s*(f.q+o),y,u,d,h,w,0,mm):box(c,u,y,f.s*(f.q+o),w,h,d,0,mm),pl=f.m==3||f.m==2,c=Math.max(1,Math.round((L-.7)/(f.k?2.7:2.15)));
   for(let j=0;j<n;j++){const y=y0+j*dh;if(out(f,(f.x0+f.x1)/2))b(pl?TB:SI,(f.x0+f.x1)/2,y-.02,.02,L+.1,.22,.16,pl?2:0);
    for(let i=0;i<c;i++){const u=f.x0+(i+.5)*L/c;if(!out(f,u))continue;const blank=(i*5+j*3+sh+(f.s>0?1:0))%7==3&&c>2;if(!blank){b(FR,u,y+.82,.02,1.22,1.52,.16,2);b(GL,u,y+.94,.05,.94,1.24,.18,4);b(FR,u,y+.94,.12,.07,1.24,.1,3);b(FR,u,y+1.5,.12,.94,.07,.1,3);b(pl?FR:SI,u,y+.72,.08,1.5,.12,.34,pl?2:0);if((i+j+sh)%4==1&&!f.k)for(const e of[-1,1])b([0x4d6b5a,0x7a4034,0x4a5a72][sh%3],u+e*.86,y+.86,.03,.46,1.44,.1,2);if((i*3+j+sh)%6==2&&!f.k){b(0x7a5636,u,y+.52,.24,1.2,.26,.36,2);for(let g=0;g<4;g++)b([0xc8506a,0xe8c050,0x6a8a3c,0xd8d0e8][(g+sh)%4],u-.42+g*.28,y+.76,.24,.22,.2,.24,3)}}
     else if(!pl)b(SI,u,y+.8,0,.9,1.3,.06,0);
     if(pl&&i)b(TB,f.x0+i*L/c,y+.2,.01,.2,dh-.2,.13,2);if(pl&&blank){const v=[[u-.8,y+.3],[u+.8,y+dh-.1]];tube(TB,v.map(([a,t])=>f.k?[f.s*(f.q+.03),t,a]:[a,t,f.s*(f.q+.03)]),.1,.1,4,2)}}
    if(pl)for(const e of[f.x0+.1,f.x1-.1])b(TB,e,y+.2,.01,.24,dh-.2,.14,2)}}});
 const g2=add.n?add.geo():null,G=new T.BufferGeometry(),cat=(a,b,S)=>{if(!b)return a.slice();const r=new a.constructor(a.length+b.length);r.set(a);r.set(b,a.length);return r};
 for(const[k,s,nm]of[['normal',4,true],['color',4,true],['m',1,false]])G.setAttribute(k,new T.BufferAttribute(cat(A[k].array,g2?.attributes[k].array),s,nm));G.setAttribute('position',new T.BufferAttribute(cat(p,g2?.attributes.position.array),3));return G}
// the simple shape for far away, lifted just the same, with two rows of dark windows painted on by the shape it already has
export function raiseLite(g,e,up){const A=g.attributes,G=new T.BufferGeometry(),p=A.position.array.slice();let c=e-.3;for(let i=1;i<p.length;i+=3)if(p[i]>=c)p[i]+=up;for(const[k,s,nm]of[['normal',4,true],['color',4,true],['m',1,false]])G.setAttribute(k,A[k]);G.setAttribute('position',new T.BufferAttribute(p,3));return G}
