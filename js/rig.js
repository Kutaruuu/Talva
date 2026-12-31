// The other players' bodies in motion. The figure is one solid piece; its points are moved by hand every frame: knees that bend, legs that
// swing, a back that leans. The arms are two pieces each and reach for wherever the hands belong at this moment.
import * as T from 'three';
import {Buf,into,soft,tube,blob} from './core.js';
const H=.82,UA=.335,FA=.33,DN=new T.Vector3(0,-1,0),TAU=6.28319,cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,ez=(a,b,d,r)=>a+(b-a)*(1-Math.exp(-d*r));
export const ACT={kneel:1,slide:2,run:4,air:8,aim:16,reload:32,jet:64,mask:128,lit:256,chop:512,eat:1024,look:2048,ride:4096,fistR:8192,fistL:16384};
const LIMB=new Map();
const limbs=(A,K)=>{const k=A+'/'+K;if(!LIMB.has(k)){if(LIMB.size>120)LIMB.clear();const g=f=>into(new Buf(200),()=>soft(f)).geo();LIMB.set(k,[g(()=>tube(A,[[0,.03,0],[0,-UA,0]],.1,.08,6,3)),g(()=>{tube(A,[[0,.02,0],[0,-FA*.8,0]],.08,.066,6,3);blob(K,0,-FA,0,.075,1,1,3,.05)})])}return LIMB.get(k)};
const S=new T.Vector3(),E=new T.Vector3(),G=new T.Vector3(),D=new T.Vector3(),N=new T.Vector3(),Q=new T.Quaternion();
// c: colours, how big, and where to get the things that can be in a hand
export function rig(p,geo,mat,c){const base=geo.attributes.position.array,g=new T.BufferGeometry();for(const k in geo.attributes)g.setAttribute(k,k=='position'?new T.BufferAttribute(new Float32Array(base),3):geo.attributes[k]);if(geo.index)g.setIndex(geo.index);g.boundingSphere=new T.Sphere(new T.Vector3(0,1,0),2.6);p.m.geometry=g;
 const[u,f]=limbs(c.A,c.K),L=[-1,1].map(s=>{const a=new T.Mesh(u,mat),b=new T.Mesh(f,mat);a.castShadow=b.castShadow=true;p.m.add(a,b);return{s,a,b,x:s*.34,y:.86,z:-.05}});
 const q={kn:0,sl:0,ph:0,amp:0,ln:0,ai:0,aim:0,run:0,rl:0,v:0,th:0,kk:0,t:Math.random()*9,sig:''},[bx,by]=c.size,h=H*by;let item=null,iid=0,face=null,axe=null;
 // the upper body as a whole: down by the knees, round by the hips
 const up=(x,y,z,o)=>{const dy=y*by-h,C=Math.cos(q.ln),s=Math.sin(q.ln);return o.set(x*bx,h-drop+dy*C+z*bx*s,z*bx*C-dy*s)};let drop=0;
 const put=(m,a,b,len)=>{D.subVectors(b,a);const l=D.length()||1;m.position.copy(a);m.quaternion.copy(Q.setFromUnitVectors(DN,D.divideScalar(l)));m.scale.set(bx,l/len,bx)};
 return{q,free(){g.dispose()},tick(d,D9){const a=p.ac||[0,0,0,0],b=a[0],on=k=>(b&k)>0,sw=p.s==1,fl=p.s==2;q.t+=d;
  const vx=(p.x-(q.x??p.x))/Math.max(d,.001),vz=(p.z-(q.z??p.z))/Math.max(d,.001);q.x=p.x;q.z=p.z;q.v=ez(q.v,Math.min(30,Math.hypot(vx,vz)),d,8);if(q.n!==undefined&&a[2]!=q.n)q.th=.42;q.n=a[2];q.th=Math.max(0,q.th-d);q.kk*=Math.exp(-d*(p.gm?.userData.st?6:14));
  if(D9>140)return;
  const rd=on(ACT.ride),kn=on(ACT.kneel)&&!rd,sl=on(ACT.slide),air=on(ACT.air)&&!fl&&!sw,mv=q.v>.4&&!sl&&!air&&!rd;q.rd=ez(q.rd||0,rd?1:0,d,10);if(rd)q.ph+=d*(3+q.v*.5);q.kn=ez(q.kn,kn?1:0,d,13);q.sl=ez(q.sl,sl?1:0,d,12);q.ai=ez(q.ai,air?1:0,d,10);q.aim=ez(q.aim,on(ACT.aim)?1:0,d,13);q.run=ez(q.run,on(ACT.run)&&mv?1:0,d,9);q.rl=ez(q.rl,on(ACT.reload)?1:0,d,10);
  q.ph+=d*(sw?7:fl?3:mv?3.6+q.v*.68:0);q.amp=ez(q.amp,sw?.32:fl?.1:mv?Math.min(.82,.2+q.v*.052)*(1-.45*q.kn):0,d,10);q.ln=ez(q.ln,sl?-.52:sw||fl?0:kn?.12:air?.1:q.run*.2+(mv?.05:0),d,10);drop=(.4*q.kn+.56*q.sl)*by;p.low=drop;
  const sig=[q.rd,q.kn,q.sl,q.amp,q.amp>.01?q.ph:0,q.ln,q.ai].map(v=>v.toFixed(2)).join();if(sig!=q.sig){q.sig=sig;const P=g.attributes.position.array,sn=Math.sin(q.ph),cs=Math.cos(q.ph),C=Math.cos(q.ln),s=Math.sin(q.ln),sq=1-drop/h;for(let i=0;i<P.length;i+=3){const x=base[i],y=base[i+1],z=base[i+2];if(y<h){const t=1-y/h,sd=cl(x/(.1*bx),-1,1),w=q.amp*sn*sd,leg=h-y;
     P[i+1]=y*sq+(1-Math.cos(w))*leg+Math.max(0,cs*sd)*q.amp*.24*t*by+q.ai*t*.2*by*(sd>0?1:.5);
     P[i+2]=z-Math.sin(w)*leg*(1-.5*q.kn)+q.kn*by*(-Math.sin(Math.PI*y/h)*.34*(sd<0?1:.25)+t*(sd>0?.4:-.12))-q.sl*t*.78*by*(sd<0?1:.72)+q.ai*t*by*(sd>0?.3:-.14)-q.rd*Math.sin(t*2.2)*.3*by;P[i]=x+q.rd*sd*Math.sin(Math.min(1,t*1.3)*1.57)*.3*bx}else P[i]=x;if(y<h){}
    else{const e=y-h;P[i+1]=h-drop+e*C+z*s;P[i+2]=z*C-e*s}}g.attributes.position.needsUpdate=true}
  // what is in the hands
  const chop=on(ACT.chop),gm=p.gm,armed=gm&&!chop;if(gm)gm.visible=!chop;const it=armed||chop?0:a[1];if(it!=iid){iid=it;item?.removeFromParent();item=it?c.goods?.(it-1,on(ACT.lit)):null;if(item){item.scale.setScalar(1.5*by);p.m.add(item)}}if(item?.setLit)item.setLit(on(ACT.lit));
  const mk=on(ACT.mask);if(mk&&!face){face=c.goods?.(4);if(face){face.scale.setScalar(1.9*by);p.m.add(face)}}if(face){face.visible=mk;up(0,1.68,-.25,face.position);face.rotation.x=-q.ln}
  if(chop&&!axe){axe=c.axe?.();if(axe)p.m.add(axe)}if(axe)axe.visible=chop;
  let swing=0;if(chop){const k=(q.t/.52)%1;swing=k<.3?k/.3*1.1:k<.46?1.1-(k-.3)/.16*2.3:-1.2+(k-.46)/.54*1.2}
  if(armed){const e=q.aim*(1-q.rl),r=q.run*(1-q.aim)*(1-q.rl),pt=(a[3]||p.o?.[1]||0);up(0,1.38,0,gm.position);gm.position.x+=(-.13*e-.04*r)*bx;gm.position.y+=(.3*e-.08*r-.03*q.rl+.015*Math.sin(q.ph*2)*q.amp)*by;gm.position.z+=.07*q.kk+.05*e;gm.rotation.set(pt*(1-.7*r)-.32*r+.28*q.rl+q.kk*.1,.55*r,.2*q.rl+.12*r);if(gm.userData.st&&gm.userData.st!='book'&&gm.userData.st.length>4||gm.userData.st=='sword'){gm.rotation.x-=1.3*q.kk;gm.rotation.y+=(q.kn9||1)*.8*q.kk}gm.updateMatrix()}
  {const f=b&24576;if(f&&f!=q.pb){q.pt=.3;q.ps=f&8192?1:-1}q.pb=f;q.pt=Math.max(0,(q.pt||0)-d);q.pg=q.pt>0?.7:Math.max(0,(q.pg||0)-d)}
  for(const l of L){const s=l.s,o=l;let x=s*.34,y=.86,z=-.05;const w=Math.sin(q.ph)*s;
   if(sw){const u=q.ph*.7+(s>0?0:Math.PI);x=s*.3;y=1.42+Math.cos(u)*.56;z=-Math.sin(u)*.5}
   else if(fl){const f=cl(q.v*.12);x=s*(.5-.2*f);y=s>0?1.1+.95*f:1-.1*f;z=s>0?-.15*f:.12}
   else{x=s*(.33+.03*q.amp);{const f=(1-w)/2,r=q.run;z=(-.05+w*q.amp*.62)*(1-r)+(.2-.66*f)*r;y=(.88+Math.abs(w)*.08*q.amp)*(1-r)+(1+.32*f)*r;x=x*(1-r)+s*(.37-.13*f)*r}if(air){x=s*.5;y=1.2;z=-.12}if(sl){x=s*(s>0?.42:.5);y=s>0?1.05:.82;z=s>0?-.2:.32}if(kn&&!mv&&s<0){x=-.2;y=.94;z=-.34}}
   if(chop){x=s*.07;y=1.2+swing*.24+(s>0?.1:-.06);z=-.4+Math.max(0,swing)*.16}
   else if(armed){}
   else if(on(ACT.look)){x=s*.1;y=1.68;z=-.31}
   else if(it&&s>0){const f=it-1==5;x=.24;y=(f?1.3:1.16)+.012*Math.sin(q.t*2)+Math.abs(w)*.03*q.amp;z=-.42;if(on(ACT.eat)){x=.05;y=1.52+.012*Math.sin(q.t*22);z=-.27}}
   if(q.th>0&&s>0&&!armed){const k=1-q.th/.42,m=cl(k/.3),n=cl((k-.3)/.3);x=.34-.12*n;y=1.2+.45*m-.35*n;z=.25*m*(1-n)-.7*n}
   if(q.pg>0&&!armed&&!chop){const u=q.pt>0&&q.ps==s?1-q.pt/.3:0,k=Math.sin(Math.min(1,u*1.25)*Math.PI);x=s*(.17-.1*k);y=1.24+.14*k;z=-.3-.42*k;l.x=x;l.y=y;l.z=z}
   if(armed){const gp=gm.userData.grip?.[s>0?0:1]||[s*.1,-.2,-.4];G.set(...gp);if(s>0&&(gm.userData.st=='book'||gm.userData.st=='ball')){G.z-=.36*q.kk+.1*q.aim;G.y+=.16*q.kk+.12*q.aim;G.x-=.16*q.kk}if(s<0&&q.rl>.05){const k=(q.t*1.5)%1,m=Math.sin(k*Math.PI);G.y-=.34*m*q.rl;G.z+=.24*m*q.rl;G.x+=.06*m}G.applyMatrix4(gm.matrix);l.x=l.y=NaN}
   else{const k=1-Math.exp(-d*(chop||q.th>0||sw||mv?26:12));l.x=Number.isFinite(l.x)?l.x+(x-l.x)*k:x;l.y=Number.isFinite(l.y)?l.y+(y-l.y)*k:y;l.z=Number.isFinite(l.z)?l.z+(z-l.z)*k:z;up(l.x,l.y,l.z,G)}
   // shoulder, elbow, hand
   up(s*.27,1.41,0,S);const lu=UA*by,lf=FA*by;D.subVectors(G,S);let r=D.length();const mx=(lu+lf)*.995;if(r>mx){G.copy(S).addScaledVector(D,mx/r);r=mx}D.divideScalar(r||1);const u=(lu*lu-lf*lf+r*r)/(2*(r||1)),v=Math.sqrt(Math.max(0,lu*lu-u*u));{const r=armed||chop||air||sl||q.pg>0?0:q.run;N.set(s*(.55-.25*r),-.75+.35*r,.5+.6*r)}N.addScaledVector(D,-N.dot(D)).normalize();E.copy(S).addScaledVector(D,u).addScaledVector(N,v);put(l.a,S,E,UA);put(l.b,E,G,FA);
   if(s>0){if(item){item.position.copy(G);item.position.y+=(it-1==5?-.14:.09)*by;item.position.z-=.03}if(axe&&chop){axe.position.copy(G);axe.position.y+=.1*by;axe.rotation.set(-.35-1.15*swing*-1-.6,0,0)}}}}}}
