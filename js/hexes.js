// 護衛巫女. What the witches of the guard can do to somebody who is wanted: fire, ice, weight, seasickness, and a dome over their own people.
// Everything can be seen coming: the staff glows in the colour of the spell, and what falls on the ground shows where first.
import * as T from 'three';
import {small} from './core.js';
const R=Math.random,TAU=6.28319,len=Math.hypot;
export const SPELL={fire:{c:0xff8a2a,w:.8,cd:1},ice:{c:0x9fe6ff,w:.6,cd:.8},lift:{c:0xa06cff,w:.7,cd:1.2},sway:{c:0xff8fd0,w:.7,cd:1.2},dome:{c:0x74e2ff,w:.5,cd:1}};
const RATE=[0,0,.25,.8,1.5];
export function hexes(S,X){const{P,Gore,ARMY}=X,N=small?24:48,O=new T.Object3D(),C=new T.Color(),V=new T.Vector3(),XA=new T.Vector3(1,0,0),FX={ice:0,sway:0};ARMY.fx=FX;
 const im=(g,o,n,k)=>{const m=new T.InstancedMesh(g,new T.MeshBasicMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,...o}),n);m.setColorAt(0,C);m.count=0;m.visible=false;m.frustumCulled=false;m.renderOrder=k;S.add(m);return m};
 const orb=im(new T.IcosahedronGeometry(1,0),{opacity:.95},N,4),dome=im(new T.IcosahedronGeometry(1,1),{opacity:.2,blending:T.AdditiveBlending},8,5),ring=im(new T.RingGeometry(.86,1,28).rotateX(-Math.PI/2),{opacity:.8},20,5),star=im(new T.RingGeometry(.6,.66,3).rotateX(-Math.PI/2),{opacity:.8},40,5);
 const BO=[],DO=[],LI=[];let tok=1,t=0;
 const up=()=>ARMY.level;
 // which spell suits the moment
 function choose(p,s,D){if(!DO.some(d=>len(d.x-p.x,d.z-p.z)<9)&&DO.length<3&&!(p.mil.dm9>t)&&s.m.concat(...ARMY.sq.filter(o=>o!=s&&o.resp&&o.cx!==undefined&&len(o.cx-p.x,o.cz-p.z)<9).map(o=>o.m)).filter(q=>!q.mil.out&&!q.gone2&&len(q.x-p.x,q.z-p.z)<5).length>2&&R()<.5)return'dome';
  if(tok<1&&!p.mil.zo)return null;if(P.ship)return'fire';const L=[['fire',5]];if(FX.ice<=0&&D<42)L.push(['ice',3]);if(!P.air&&!P.eng&&!LI.length&&D<46)L.push(['lift',2.2]);if(FX.sway<=0&&D<34)L.push(['sway',1.6]);let n=L.reduce((a,q)=>a+q[1],0)*R();for(const[k,w]of L)if((n-=w)<=0)return k;return'fire'}
 function cast(p,k,me){const m=p.mil,y=(p.Y??p.y??0),o=[p.x+Math.cos(p.a)*.6,y+2.3,p.z+Math.sin(p.a)*.6],v=X.speed(),D=len(P.x-p.x,P.z-p.z);if(k!='dome'&&!m.zo)tok=Math.max(0,tok-1);
  if(k=='dome'){m.dm9=t+16;if(DO.length>2)return;DO.push({x:p.x,y,z:p.z,hp:520,t:7,a:0,by:p});X.sfx('gem',D,70,.7);return}
  if(k=='lift'){const T0=.5,x=P.x+v[0]*T0*.6,z=P.z+v[1]*T0*.6;LI.push({x,z,y:X.floor(x,z,P.y+1)+.12,t:1.05,r:3.6});X.sfx('gem',D,80,.5);return}
  if(k=='fire'){if(P.ship&&!P.mech){X.sky(o,p);return}const V0=30,T0=D/V0,ty=P.mech?P.y-14:X.floor(P.x,P.z,P.y+1),x=P.x+v[0]*T0*.7+(R()-.5)*2.4,z=P.z+v[1]*T0*.7+(R()-.5)*2.4,u=[(x-o[0])/T0,(ty-o[1])/T0+4*T0,(z-o[2])/T0],l=len(...u);X.loose(o,[u[0]/l,u[1]/l,u[2]/l],l,{g:8,dm:60,stone:1,fire:1,s:.9,k:1.05,r:3.4,ht:19,mech:46,l:6,at:P.mech?null:[x,z]});X.sfx('flame',D,90,.9);return}
  const T0=D/(k=='ice'?46:15),h=P.y+1.1-o[1],x=P.x+v[0]*T0*.7-o[0],z=P.z+v[1]*T0*.7-o[2],l=len(x,h,z)||1,s=k=='ice'?46:15;if(BO.length>=N)BO.shift();for(let i=0;i<(k=='ice'?3:1);i++){const a=(i-1)*(k=='ice'?.07:0),c=Math.cos(a),q=Math.sin(a);BO.push({k,x:o[0],y:o[1],z:o[2],u:[(x*c-z*q)/l*s,h/l*s,(z*c+x*q)/l*s],t:k=='ice'?1.7:4.4})}X.sfx(k=='ice'?'shield':'gem',D,80,.6)}
 // the part a witch plays in a fight. True: she is busy with it
 function turn(p,m,s,g,d){const lv=up(),y=p.Y??p.y??0,D=len(P.x-p.x,P.z-p.z);
  // 佐恩: the last strength of one who is nearly down, and it burns up what is left
  if(m.zo){p.hp-=13*d;if(R()<d*16)Gore.puff(p.x+(R()-.5),y+.4+R()*1.6,p.z+(R()-.5),R()<.5?0xff4a6a:0xa06cff,.5,1,.7,1.8,.5);if(p.hp<=0){p.cr=p.gq=1;m.zo=0;X.fall(p);return true}}else if(lv>4&&p.hp<m.K.hp*.45&&!m.z9){m.z9=1;if(R()<.45){m.zo=1;m.cd=0;p.hp=Math.max(p.hp,m.K.hp*.4);X.shout(p,'zorn',1,2.4);X.sfx('star9',D,90,.8)}}
  if(m.dw>0){m.dw-=d;X.face(p,P.x,P.z,d*1.6);p.now=38;p.sp=1;const c=SPELL[m.hx].c;if(R()<d*26)Gore.puff(p.x+Math.cos(p.a)*.5+(R()-.5)*.3,y+2.2+(R()-.5)*.3,p.z+Math.sin(p.a)*.5+(R()-.5)*.3,c,.34,1,.4,.9,.35);if(m.dw<=0){m.dw=0;m.cd=m.K.cd*SPELL[m.hx].cd*(m.zo?.22:.75+R()*.6);cast(p,m.hx,g)}return true}
  if((m.sp9=(m.sp9??0)-d)<0||m.blind>1){m.blind=0;m.sp9=2.4+R()*2.2;const a=Math.atan2(p.z-P.z,p.x-P.x)+(R()-.5)*1.3,r=(P.mech?30:17)+(p.no%4)*4.5;m.go9=[Math.cos(a)*r,Math.sin(a)*r]}
  if(D<7){const a=Math.atan2(p.z-P.z,p.x-P.x);X.go(p,p.x+Math.cos(a)*6,p.z+Math.sin(a)*6,m.K.v*1.4,d);return true}
  if(m.cd<=0&&D<(P.ship?230:58)&&lv>0){const k=choose(p,s,D);if(!k)m.cd=.3+R()*.4;else if(k=='dome'||X.sight(p,g,2)){m.hx=k;m.dw=SPELL[k].w*(m.zo?.5:1);if(!m.zo)X.shout(p,'hx_'+k,.4,1.8);return true}else{m.cd=.35;m.blind=(m.blind||0)+1}}
  if(X.go(p,P.x+m.go9[0],P.z+m.go9[1],m.K.v*(D>45?1.7:1.15),d,1.2)){X.face(p,P.x,P.z,d);p.now=12}return true}
 // under a dome nothing that comes from outside gets through until it breaks
 const under=p=>DO.find(q=>q.a>.4&&len(p.x-q.x,p.z-q.z)<4.3&&Math.abs((p.Y??p.y??0)-q.y)<4&&len(P.x-q.x,P.z-q.z)>4.5);
 const crack=(q,n)=>{q.hp-=n;q.f=1;if(q.hp<=0){q.t=0;X.sfx('knock',len(q.x-P.x,q.z-P.z),80,1);for(let i=0;i<12;i++)Gore.puff(q.x+(R()-.5)*7,q.y+R()*4,q.z+(R()-.5)*7,0x9fe6ff,.6,2,.8,.8,.6)}};
 function guard(p,boom){const q=under(p);if(!q||p.mil.hb===undefined)return false;p.hp=p.hq=p.mil.hb;crack(q,boom?300:60);X.sfx('clang',len(q.x-P.x,q.z-P.z),60,.4);return true}
 function sweep(men){if(!DO.length)return;for(const p of men){const m=p.mil;if(p.D>12e3||m.out||p.gone2){m.hb=undefined;continue}const q=under(p);if(!q||m.zo){m.hb=undefined;continue}if(m.hb!==undefined&&p.hp<m.hb){crack(q,(m.hb-p.hp)*1.1);p.hp=p.hq=m.hb}m.hb=p.hp}}
 function tick(d,men){t+=d;tok=Math.min(1+RATE[Math.max(0,up()-1)]*1.6,tok+RATE[Math.max(0,up()-1)]*d);FX.ice=Math.max(0,FX.ice-d);FX.sway=Math.max(0,FX.sway-d);const on=X.hostile();if(!on&&!up()){BO.length=LI.length=0;FX.ice=FX.sway=0;for(const q of DO)q.t=Math.min(q.t,.5)}sweep(men);
  let n=0;for(let i=BO.length;i--;){const b=BO[i];b.t-=d;const l=len(...b.u)*d;if(b.k=='sway'&&on){const h=[P.x-b.x,P.y+1.1-b.y,P.z-b.z],L=len(...h)||1,q=Math.min(1,d*1.5);for(let j=0;j<3;j++)b.u[j]+=(h[j]/L*15-b.u[j])*q}const v=len(...b.u)||1,u=b.u.map(e=>e/v),wall=X.ray(b.x,b.y,b.z,...u,l+.3)<l;
   if(on&&!P.ship&&len(P.x-b.x,P.y+1-b.y,P.z-b.z)<(b.k=='ice'?.95:1.15)){if(b.k=='ice'){FX.ice=2.6;X.hurt(u[0],u[2],false,7)}else{FX.sway=4.2;X.hurt(0,0,false,2)}for(let j=0;j<7;j++)Gore.puff(P.x+(R()-.5),P.y+R()*1.8,P.z+(R()-.5),SPELL[b.k].c,.4,1.5,.7,.7,.6);X.sfx(b.k=='ice'?'knock':'gem',0,1,.7);BO.splice(i,1);continue}
   if(b.t<=0||wall){for(let j=0;j<4;j++)Gore.puff(b.x,b.y,b.z,SPELL[b.k].c,.35,2,.8,.6,.5);BO.splice(i,1);continue}b.x+=b.u[0]*d;b.y+=b.u[1]*d;b.z+=b.u[2]*d;
   O.position.set(b.x,b.y,b.z);O.quaternion.setFromUnitVectors(XA,V.set(...u));if(b.k=='ice')O.scale.set(.62,.1,.1);else O.scale.setScalar(.3+.06*Math.sin(t*14+i));O.updateMatrix();orb.setMatrixAt(n,O.matrix);orb.setColorAt(n++,C.set(SPELL[b.k].c))}put(orb,n);
  n=0;for(let i=DO.length;i--;){const q=DO[i];q.t-=d;if(q.by.mil.out||q.by.gone2)q.t=Math.min(q.t,.6);if(q.t<=0){DO.splice(i,1);continue}q.a=Math.min(1,q.a+d*3.5);q.f=Math.max(0,(q.f||0)-d*4);O.position.set(q.x,q.y,q.z);O.quaternion.identity();O.rotation.y=t*.25;O.scale.setScalar(4.5*Math.min(1,q.a)*Math.min(1,q.t*2.5));O.updateMatrix();dome.setMatrixAt(n,O.matrix);dome.setColorAt(n++,C.set(0x5fc8ff).multiplyScalar(.8+q.f*1.6))}put(dome,n);O.rotation.set(0,0,0);
  // the circle on the ground: whoever still stands in it when it closes is thrown up
  n=0;let k=0;const rg=(x,y,z,r,c)=>{O.position.set(x,y,z);O.quaternion.identity();O.scale.setScalar(r);O.updateMatrix();ring.setMatrixAt(n,O.matrix);ring.setColorAt(n++,C.set(c));for(const e of[0,1.0472]){O.rotation.y=e+t*.9;O.scale.setScalar(r*1.42);O.updateMatrix();star.setMatrixAt(k,O.matrix);star.setColorAt(k++,C.set(c))}O.rotation.set(0,0,0)};
  for(let i=LI.length;i--;){const q=LI[i];q.t-=d;rg(q.x,q.y,q.z,q.r*Math.min(1,(1.05-q.t)*4),0xb48cff);if(q.t<=0){LI.splice(i,1);for(let j=0;j<14;j++)Gore.puff(q.x+(R()-.5)*q.r*1.6,q.y+.2,q.z+(R()-.5)*q.r*1.6,R()<.6?0xa06cff:0xd8ccf0,.6,1.5,1,3.4,.9);X.sfx('boom',len(q.x-P.x,q.z-P.z),90,.35);if(on&&!P.ship&&len(P.x-q.x,P.z-q.z)<q.r&&Math.abs(P.y-q.y)<2.4){X.lift(13);X.hurt(0,0,false,9)}}}
  for(const q of DO)if(n<18)rg(q.x,q.y+.16,q.z,4.4*q.a*Math.min(1,q.t*2.5),0x74e2ff);put(ring,n);put(star,k)}
 const put=(m,n)=>{m.count=n;m.visible=n>0;if(n){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}};
 return{turn,tick,guard,cast,BO,DO,LI,FX,reset(){BO.length=DO.length=LI.length=0;FX.ice=FX.sway=0}}}
