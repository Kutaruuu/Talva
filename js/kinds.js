// The ones that are more than hungry. They join late in the wave: 撲襲者 leaps, 爆裂者 bursts, 腐吐者 spits, 攻城者 runs through walls, 尖嘯者 calls the rest.
import * as T from 'three';
import {Buf,into,soft,box,cyl,blob,tube,hy,patch,small,rayHit} from './core.js';
import * as WR from './wreck.js';
import {at} from './sfx.js';
const R=Math.random;
// from: share of the wave that has to be dead first; most: how many may be around at once; p: chance per newcomer
export const KIND={
 3:{n:'爆裂者',from:.2,p:.075,most:7,hp:120,sp:[7,8.4],s:1.14,wide:1.5,c:0x7a5a2c,pts:110,dc:7},
 4:{n:'攻城者',from:.45,p:.03,most:1,hp:3000,sp:[4.2,4.8],s:2.15,wide:1.28,c:0x4a4640,pts:600,dc:8},
 5:{n:'腐吐者',from:.32,p:.05,most:4,hp:170,sp:[4.6,5.6],s:1.2,wide:.9,c:0x4a6a3a,pts:150,dc:9},
 6:{n:'撲襲者',from:.12,p:.075,most:6,hp:105,sp:[9.5,11],s:.96,wide:.88,c:0x2e2a30,pts:130,dc:10},
 // only in the endless night: a little bigger than the one that breaks walls. Nothing is out of its reach, not even the air
 8:{n:'撲天者',from:9,p:0,most:4,hp:5200,sp:[7.6,8.6],s:2.55,wide:1.3,c:0x3a2030,pts:900,dc:27},
 7:{n:'尖嘯者',from:.55,p:.02,most:1,hp:240,sp:[5.6,6.4],s:1.1,wide:.78,c:0xb8b0a4,pts:220,dc:1}};
export function pickKind(prog,L){const n={};for(const z of L)n[z.k]=(n[z.k]||0)+1;for(const k of[4,7,3,5,6]){const q=KIND[k];if(prog<q.from)continue;const most=k==4?1+(prog>.72)+(prog>.9):k==7?1+(prog>.85):Math.round(q.most*(.5+prog));if((n[k]||0)>=(small?Math.ceil(most/2):most))continue;if(R()<q.p*(.7+prog*.8))return+k}return 0}
// what each wears on top of a plain body, so that you know it from across the street
const G5=0x9ae03a,OR=0xff9a30,BN=0xd8cfb4;
const WEAR={
 8:()=>{for(const s of[-1,1]){blob(0x4a2a3a,-.02,1.44,s*.34,.28,.95,2,3,.14);tube(0x40242f,[[.02,1.38,s*.44],[.2,1.02,s*.58],[.42,.62,s*.5]],.17,.21,7);for(let i=0;i<4;i++)tube(BN,[[.46,.6,s*(.36+i*.08)],[.72,.42,s*(.34+i*.1)]],.05,.008,4);for(let i=0;i<4;i++)tube(0xffb040,[[-.1,1.5-i*.16,s*.2],[-.42-i*.03,1.78-i*.2,s*(.36+i*.05)]],.055,.01,4,5);tube(0x57303f,[[-.02,.5,s*.2],[-.18,.3,s*.26],[.1,.02,s*.24]],.13,.09,6)}for(let i=0;i<6;i++)tube(BN,[[-.18,1.6-i*.15,0],[-.5+i*.02,1.84-i*.16,0]],.06,.01,4);blob(0xff5a28,.22,1.1,0,.13,1.2,1,5,.1);box(0x2a161e,.13,1.58,0,.18,.2,.26,0,3);for(const s of[-.08,.08])blob(0xffd040,.23,1.68,s,.045,1,1,5,.05);for(const s of[-1,1])tube(BN,[[.05,1.74,s*.1],[-.04,1.94,s*.24],[.12,2.1,s*.26]],.05,.01,4)},
 3:()=>{blob(0x8a6a30,.12,1.08,0,.44,1.05,3,3,.12);blob(0x6f5426,-.14,1.22,0,.34,1,5,3,.14);for(let i=0;i<11;i++){const a=i*2.4,y=.86+(i%5)*.12;blob(OR,.12+Math.cos(a)*.38,y,Math.sin(a)*.38,.1+(i%3)*.025,1,i,5,.1)}},
 4:()=>{for(const s of[-1,1]){blob(0x57524a,-.02,1.46,s*.36,.27,.95,2,3,.14);tube(0x4c473f,[[.02,1.4,s*.44],[.16,1,s*.56],[.34,.6,s*.5]],.17,.2,7);blob(0x6a645a,.38,.52,s*.5,.22,1,4,3,.18);for(let i=0;i<3;i++)tube(BN,[[-.05+i*.08,1.62,s*(.3+i*.06)],[-.12+i*.1,1.86-i*.05,s*(.38+i*.09)]],.04,.008,4)}box(0x7a746a,.16,.98,0,.16,.52,.56,0,0,.8,.8);box(0x7a746a,-.2,.94,0,.12,.6,.6,0,0,.8,.85);for(let i=0;i<4;i++)blob(0xd8501c,.24,1.02+i*.12,(i%2-.5)*.18,.045,1,i,5,.1);box(0x3a3630,.13,1.6,0,.14,.16,.24,0,3)},
 5:()=>{blob(0x6f9a3a,.16,1.4,0,.23,1.25,2,3,.1);for(let i=0;i<7;i++){const a=i*.9;blob(G5,.18+Math.cos(a)*.14,1.3+(i%3)*.12,Math.sin(a)*.17,.07,1.1,i,5,.1)}tube(0x5a7a3a,[[-.1,1.3,0],[-.3,1.5,0],[-.24,1.8,0]],.1,.05,5);box(0x20260f,.2,1.58,0,.1,.12,.14,0,3);blob(G5,.24,1.58,0,.06,1,3,5,.1)},
 6:()=>{for(let i=0;i<5;i++)tube(0x5a4f62,[[-.12,1.45-i*.13,0],[-.34,1.6-i*.12,0]],.05,.008,4);for(const s of[-1,1])for(let i=0;i<3;i++)tube(BN,[[.42,1.08,s*(.24+i*.05)],[.66,.98,s*(.24+i*.06)]],.022,.004,3);cyl(0x241f28,0,1.5,0,.23,.06,.36,7,3);for(const s of[-.07,.07])blob(0xff4030,.2,1.62,s,.035,1,1,5,.05)},
 7:()=>{for(let i=0;i<9;i++){const a=2.2+i*.24;tube(0xe8e2d4,[[Math.cos(a)*.16,1.72,Math.sin(a)*.18],[Math.cos(a)*.3,1.3,Math.sin(a)*.26],[Math.cos(a)*.26,.8,Math.sin(a)*.22]],.045,.012,4)}cyl(0x160c0c,.17,1.5,0,.11,.09,.2,7,3);for(const s of[-.08,.08])blob(0xc8e8ff,.19,1.72,s,.04,1,1,6,.05);cyl(0x8a8478,0,.1,0,.36,.2,.75,8,3)}};
export function kinds(S,X){                                    // X: {P,L,near,gore,spot,push,ground,damage,launch,shake,killNpc,share,kill,make,alive}
 const {P,L,gore}=X,M=patch(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),1),O=new T.Object3D(),IM={};for(const k in WEAR){const m=new T.InstancedMesh(into(new Buf(1200),()=>soft(WEAR[k])).geo(),M,16);m.count=0;m.frustumCulled=false;m.castShadow=true;S.add(m);IM[k]=m}
 // balls of slime, and the pools they leave
 const gb=new T.MeshBasicMaterial({color:0x9ae03a}),BL=Array.from({length:6},()=>{const m=new T.Mesh(new T.IcosahedronGeometry(.34,1),gb);m.visible=false;S.add(m);return{m,t:-1}}),pm=new T.MeshBasicMaterial({color:0x7ec828,transparent:true,opacity:.62,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}),PO=Array.from({length:6},()=>{const m=new T.Mesh(new T.CircleGeometry(1,14).rotateX(-Math.PI/2),pm);m.visible=false;S.add(m);return{m,t:0}});
 const face=(z,x,y,d,r)=>{let e=Math.atan2(y-z.z,x-z.x)-z.a;e=Math.atan2(Math.sin(e),Math.cos(e));z.a+=e*Math.min(1,d*r);return Math.abs(e)};
 const dist=z=>Math.hypot(P.x-z.x,P.y-z.y,P.z-z.z),dirTo=z=>{const dx=P.x-z.x,dz=P.z-z.z,l=Math.hypot(dx,dz)||1;return[dx/l,dz/l]},sees=z=>{const ex=P.x-z.x,ey=P.y-z.y,ez=P.z-z.z,l=Math.hypot(ex,ey,ez)||1;return rayHit(z.x,z.y+1.6*z.s,z.z,ex/l,ey/l,ez/l,l)>=l-1};
 const crowd=(x,y,z,r,f)=>{for(const p of X.near())if(p.shown&&!p.zed&&!p.lie&&!p.gone2&&Math.hypot(p.x-x,(p.Y??0)-y,p.z-z)<r)f(p,[(p.x-x)/r,.6,(p.z-z)/r])};
 // it goes off, shot or not. Everything near is torn up, its own kind too
 let chain=0;function burst(z){if(z.blown||chain>5)return;z.blown=1;chain++;const x=z.x,y=z.y,q=z.z;gore.puff(x,y+1.2,q,0xffa030,3.4,5,1,.8,.6);gore.puff(x,y+1,q,0x7a6a30,3,4,1,.5,1.6);X.blast(x,y,q,5.2);const D=Math.hypot(P.x-x,P.y-y,P.z-q);if(D<7.5&&X.alive()){const[a,b]=dirTo(z);X.damage(D<3.4?62:62*(1-(D-3.4)/5.2),a,b,7);if(D<5)X.launch(a*8,7,b*8)}crowd(x,y,q,6,(p,u)=>X.killNpc(p,u,true));for(const o of[...L])if(o!=z&&Math.hypot(o.x-x,o.z-q)<5&&Math.abs(o.y-y)<4){if(o.k==4||o.k==8){o.hp-=260;continue}X.kill(o,[(o.x-x)/5,.5,(o.z-q)/5],false,true,true)}chain--}
 function spit(z){const f=BL.find(b=>b.t<0);if(!f)return;const T1=.55+dist(z)*.028,o=[z.x+Math.cos(z.a)*.6,z.y+1.6*z.s,z.z+Math.sin(z.a)*.6],[vx,vz]=X.vel(),gx=P.x+vx*T1*.7,gz=P.z+vz*T1*.7,G=17;Object.assign(f,{t:0,x:o[0],y:o[1],z:o[2],vx:(gx-o[0])/T1,vy:(P.y+.4-o[1])/T1+G*T1/2,vz:(gz-o[2])/T1,G});at('acid',dist(z),70,1)}
 function slime(d){for(const b of BL){if(b.t<0){b.m.visible=false;continue}b.t+=d;const ox=b.x,oy=b.y,oz=b.z;b.vy-=b.G*d;b.x+=b.vx*d;b.y+=b.vy*d;b.z+=b.vz*d;const l=Math.hypot(b.x-ox,b.y-oy,b.z-oz)||1e-6,h=rayHit(ox,oy,oz,(b.x-ox)/l,(b.y-oy)/l,(b.z-oz)/l,l+.2)<l;b.m.visible=true;b.m.position.set(b.x,b.y,b.z);b.m.rotation.set(b.t*9,b.t*5,0);gore.puff(b.x,b.y,b.z,0x9ae03a,.22,1,1,.2,.35);
   if(h||b.y<hy(b.x,b.z)+.15||b.t>5||Math.hypot(P.x-b.x,P.y+1-b.y,P.z-b.z)<1.1){b.t=-1;b.m.visible=false;at('acid',Math.hypot(P.x-b.x,P.z-b.z),60,.9);gore.puff(b.x,b.y+.5,b.z,0x9ae03a,1.5,5,1,.8,.9);
    // it eats into masonry
    if(WR.boom(b.x,b.y,b.z,2.7,{light:1,n:14,force:5,size:.4}))X.share(b.x,b.y,b.z,2.7);if(Math.hypot(P.x-b.x,P.y+1-b.y,P.z-b.z)<2.4&&X.alive())X.damage(16,0,0,9);const g=X.ground(b.x,b.z,b.y+1.4),p=PO.reduce((a,c)=>c.t<a.t?c:a);p.t=6.5;p.x=b.x;p.y=g+.06;p.z=b.z;p.r=2.6;p.m.position.set(p.x,p.y,p.z)}}
  for(const p of PO){p.m.visible=p.t>0;if(p.t<=0)continue;p.t-=d;p.m.scale.setScalar(p.r*Math.min(1,(6.6-p.t)*5)*Math.min(1,p.t));if(R()<d*7){const a=R()*6.28,q=R()*p.r;gore.puff(p.x+Math.cos(a)*q,p.y+.1,p.z+Math.sin(a)*q,0xa8e850,.3,1,1,1.2,.7)}if((p.h=(p.h||0)-d)<0&&X.alive()&&Math.hypot(P.x-p.x,P.z-p.z)<p.r&&Math.abs(P.y-p.y)<1.2){p.h=.4;X.damage(7,0,0,9)}}}
 // one step of a special one. true: it has moved itself and the ordinary walk is skipped
 function act(z,d,DP){const near=DP<160,A=X.alive();z.cd=(z.cd??1+R()*2)-d;
  if(z.k==3){let hot=A&&dist(z)<3.1;if(!hot&&z.tg&&Math.hypot(z.tg.x-z.x,z.tg.z-z.z)<2.2)hot=true;if(z.fuse===undefined&&hot){z.fuse=.62;at('swell',DP,60,1)}if(z.fuse!==undefined){z.fuse-=d;z.act=22;z.sw2=1+.32*(1-z.fuse/.62)+.05*Math.sin(z.fuse*70);if(z.fuse<=0){X.kill(z,[0,1,0],false,true,true);return true}return true}return false}
  if(z.k==6){if(z.fly){const f=z.fly;f.t+=d;const v={x:z.x+f.vx*d,z:z.z+f.vz*d};f.vy-=22*d;z.y+=f.vy*d;X.push(v,.3,z.y,1.4);z.x=v.x;z.z=v.z;z.act=24;const g=X.ground(z.x,z.z,z.y+.5);if(A&&!f.hit&&dist(z)<1.7){f.hit=1;const[a,b]=dirTo(z);X.damage(24,a,b,10);X.shake(1);at('bite',0,9,1)}if(z.y<=g&&f.vy<0){z.y=g;z.fly=null;z.cd=2.4+R()*1.6}return true}
   if(z.wind>0){z.wind-=d;z.act=26;face(z,P.x,P.z,d,9);if(z.wind<=0){const D=Math.hypot(P.x-z.x,P.z-z.z),T1=Math.max(.42,D/21),[vx,vz]=X.vel();z.fly={t:0,vx:(P.x+vx*T1*.5-z.x)/T1,vz:(P.z+vz*T1*.5-z.z)/T1,vy:(P.y-z.y)/T1+11*T1};at('whoosh',D,60,.6)}return true}
   if(A&&!z.tg&&z.cd<0&&DP>5.5&&DP<21&&Math.abs(P.y-z.y)<9&&sees(z)){z.wind=.42;at('groan',DP,60,1)}return false}
  if(z.k==5){if(A&&near&&DP>7&&DP<44){if(sees(z)){z.act=22;const e=face(z,P.x,P.z,d,5);if(z.cd<0&&e<.3){z.cd=2.7+R()*1.3;spit(z)}return DP<30}}return false}
  if(z.k==7){if(z.howl>0){z.howl-=d;z.act=24;if(R()<d*14)gore.puff(z.x+Math.cos(z.a)*.5,z.y+1.8,z.z+Math.sin(z.a)*.5,0xc8e8ff,.7,1,1.4,.6,.5);return true}if(A&&near&&DP<48&&z.cd<0&&sees(z)){z.cd=15;z.howl=1.7;face(z,P.x,P.z,1,1);at('shriek',DP,170,1);X.shake(.5);X.call(z)}return false}
  if(z.k==8)return sky(z,d,DP,A,near);if(z.k==4)return siege(z,d,DP,A,near);return false}
 // 撲天者: runs you down, smashes what it reaches, and throws itself at you wherever you are, also high above it
 const LEAP=40;function sky(z,d,DP,A,near){z.tg=null;const D3=dist(z);z.act=22;
  if(z.fly){const f=z.fly;f.t+=d;
   if(!f.fall){// on its way up it still bends a little towards you
    const ex=P.x-z.x,ey=P.y+(P.mech?-14:.4)-(z.y+1.6),ez=P.z-z.z,l=Math.hypot(ex,ey,ez)||1,k=Math.min(1,d*2.6);f.u[0]+=(ex/l-f.u[0])*k;f.u[1]+=(ey/l-f.u[1])*k;f.u[2]+=(ez/l-f.u[2])*k;const n=Math.hypot(...f.u)||1,v=50;z.x+=f.u[0]/n*v*d;z.y+=f.u[1]/n*v*d;z.z+=f.u[2]/n*v*d;f.go+=v*d;if(l>1)z.a=Math.atan2(ez,ex);
    if(R()<d*40)gore.puff(z.x,z.y+1.5,z.z,0xffa040,1.1,1,1,.2,.4);if((f.b=(f.b||0)-d)<0){f.b=.07;if(f.go>3&&rayHit(z.x-f.u[0]*2,z.y+2,z.z-f.u[2]*2,f.u[0]/n,f.u[1]/n,f.u[2]/n,5)<4.5&&WR.boom(z.x+f.u[0]*1.5,z.y+2,z.z+f.u[2]*1.5,3.6,{n:16,force:14}))X.share(z.x,z.y+2,z.z,3.6)}
    if(A&&!f.hit&&l<(P.mech?13:P.ship?5.5:3.1)){f.hit=1;z.cs=2.6;const[a,b]=dirTo(z),up=P.y-hy(P.x,P.z)>1.6;at('step',0,9,1);X.shake(2.2);gore.puff(P.x,P.y+1,P.z,0xffc070,2.4,6,1.2,.8,.4);
     // in the air it knocks you down out of the sky; with the ground already under you there is nowhere for the blow to go
     if(up){X.damage(34,a,b,27);X.smash(a*5,-44,b*5)}else{X.damage(48,a,b,27);X.launch(a*7,5,b*7)}f.fall=1;f.vy=-6}
    else if(f.go>LEAP+4){f.fall=1;f.vy=f.u[1]/n*14}}
   else{f.vy-=32*d;z.y+=f.vy*d;z.x+=f.u[0]*9*d;z.z+=f.u[2]*9*d}
   z.act=24;const g=X.ground(z.x,z.z,z.y+1);if(z.y<=g&&(f.fall||f.go>4&&f.u[1]<0)){z.y=g;z.fly=null;z.cd=4+R()*2.5;z.rest=.7;at('step',DP,150,1);X.shake(Math.max(0,1.8*(1-DP/60)));for(let i=0;i<10;i++){const a=i*.628;gore.puff(z.x+Math.cos(a)*3,g+.4,z.z+Math.sin(a)*3,0x9a8e7a,1.7,1,1,.6,1)}if(WR.boom(z.x,g+.8,z.z,3,{n:14}))X.share(z.x,g+.8,z.z,3);if(A&&!f.hit&&Math.hypot(P.x-z.x,P.z-z.z)<5&&Math.abs(P.y-g)<1.6){const[a,b]=dirTo(z);X.damage(15,a,b,27);X.launch(a*9,8,b*9)}crowd(z.x,z.y,z.z,4,(p,u)=>X.killNpc(p,u,true))}return true}
  if(z.rest>0){z.rest-=d;z.act=21;return true}
  if(z.wind>0){z.wind-=d;z.act=26;face(z,P.x,P.z,d,9);if(R()<d*24)gore.puff(z.x+(R()-.5)*2,z.y+.4,z.z+(R()-.5)*2,0xffa040,.9,1,1,1.4,.5);if(z.wind<=0){const[vx,vz]=X.vel(),T1=Math.min(1,D3/50),ex=P.x+vx*T1*.7-z.x,ey=P.y+(P.mech?-14:.4)-z.y-1.6,ez=P.z+vz*T1*.7-z.z,l=Math.hypot(ex,ey,ez)||1;z.fly={t:0,go:0,u:[ex/l,Math.max(ey/l,.06),ez/l]};z.y+=.4;at('skyleap',D3,200,1)}return true}
  if(z.st4=='slam')return siege(z,d,DP,A,near);
  if(A&&z.cd<0&&D3>7&&D3<LEAP&&sees(z)){z.wind=P.y-z.y>4?.5:.75;at('skycry',D3,260,1);return true}
  z.cs=(z.cs||0)-d;if(A&&DP<5.4&&Math.abs(P.y-z.y)<5&&z.cs<0){z.st4='slam';z.rt=.8;z.dn=0;return true}
  if(near&&z.st>0){z.st=0;const x=z.x+Math.cos(z.a)*2.2,q=z.z+Math.sin(z.a)*2.2;if(WR.boom(x,z.y+2.6,q,3.8,{n:24}))X.share(x,z.y+2.6,q,3.8)}return false}
 // 攻城者: walks up, lowers its head and runs in a straight line through whatever is there
 function siege(z,d,DP,A,near){z.act=22;const S1=z.s;
  if(z.st4=='run'){z.rt-=d;const v=19.5,c=Math.cos(z.a),s=Math.sin(z.a);if(A)face(z,P.x,P.z,d,.55);z.x+=c*v*d;z.z+=s*v*d;const g=X.ground(z.x,z.z,z.y+1.6);z.y+=Math.max(-14*d,Math.min(9*d,g-z.y));if(z.y<hy(z.x,z.z))z.y=hy(z.x,z.z);
   if((z.bt=(z.bt||0)-d)<0){z.bt=.085;const x=z.x+c*2.4,q=z.z+s*2.4;if(near){const n=WR.boom(x,z.y+2.6,q,3.5,{n:26,force:17,size:.75});if(n>3){at('crash',DP,150,.6);X.shake(Math.max(0,1.2*(1-DP/60)));z.sh=(z.sh||0)+1;if(z.sh%4==1)X.share(x,z.y+2.6,q,3.5)}}gore.puff(z.x,z.y+.4,z.z,0x9a8e7a,1.4,2,1,.5,.9)}
   if((z.sp4=(z.sp4||0)-d)<0){z.sp4=.24;at('step',DP,90,.34);X.shake(Math.max(0,.6*(1-DP/50)))}
   if(A&&!z.hit4&&Math.hypot(P.x-z.x,P.z-z.z)<2.7&&Math.abs(P.y-z.y)<4){z.hit4=1;X.damage(52,c,s,8);X.launch(c*21,12,s*21)}crowd(z.x,z.y,z.z,3,(p)=>X.killNpc(p,[c,.7,s],true));for(const o of[...L])if(o!=z&&o.k!=4&&Math.hypot(o.x-z.x,o.z-z.z)<1.9){o.kx=(o.kx||0)-s*3;o.kz=(o.kz||0)+c*3}
   if(z.rt<=0||z.hit4&&z.rt<z.r0-.5){z.st4='rest';z.rt=1.5;z.cd=4.5+R()*2.5}return true}
  if(z.st4=='rest'){z.rt-=d;z.act=21;if(z.rt<=0)z.st4=null;return true}
  if(z.st4=='aim'){z.rt-=d;z.act=24;if(A)face(z,P.x,P.z,d,7);if(R()<d*18)gore.puff(z.x-Math.cos(z.a)*1.2,z.y+.3,z.z-Math.sin(z.a)*1.2,0x9a8e7a,1,2,1,.7,.8);if(z.rt<=0){z.st4='run';z.r0=z.rt=2.6+Math.min(1.2,DP/50);z.hit4=0;at('charge',DP,160,.9)}return true}
  if(z.st4=='slam'){z.rt-=d;z.act=26;if(z.rt<.45&&!z.dn){z.dn=1;const x=z.x+Math.cos(z.a)*2.6,q=z.z+Math.sin(z.a)*2.6;at('step',DP,120,.9);X.shake(Math.max(0,1.6*(1-DP/40)));for(let i=0;i<9;i++){const a=i*.7;gore.puff(x+Math.cos(a)*2.6,z.y+.3,q+Math.sin(a)*2.6,0x9a8e7a,1.6,1,1,.6,1)}if(WR.boom(x,z.y+1.2,q,3.4,{n:22}))X.share(x,z.y+1.2,q,3.4);const D=Math.hypot(P.x-x,P.z-q);if(A&&D<4.4&&Math.abs(P.y-z.y)<3){const[a,b]=dirTo(z);X.damage(z.k==8?26:38,a,b,z.k==8?27:8);X.launch(a*9,8,b*9)}crowd(x,z.y,q,3.6,(p,u)=>X.killNpc(p,u,true))}if(z.rt<=0){z.st4=null;z.dn=0;z.cs=2.2}return true}
  z.cs=(z.cs||0)-d;if(A&&DP<4.6&&Math.abs(P.y-z.y)<4&&z.cs<0){z.st4='slam';z.rt=.95;z.dn=0;return true}
  if(A&&z.cd<0&&DP>11&&DP<85&&Math.abs(P.y-z.y)<16){z.st4='aim';z.rt=1.05;at('roar',DP,220,.55);return true}
  // a wall in its way is no reason to walk round
  if(near&&z.st>0){z.st=0;const x=z.x+Math.cos(z.a)*2,q=z.z+Math.sin(z.a)*2;if(WR.boom(x,z.y+2.4,q,3.4,{n:24}))X.share(x,z.y+2.4,q,3.4)}return false}
 return{act,burst,tick(d){slime(d);const n={};for(const k in IM)n[k]=0;for(const z of L){const m=IM[z.k];if(!m||!z.shown||n[z.k]>15)continue;const q=z.sw2||1,s=z.s*q,low=z.k==8&&z.fly?z.fly.fall?-.2:-.75:z.k==4&&z.st4=='run'?-.34:z.k==4&&z.st4=='aim'?-.2:z.fly?-.7:z.wind>0?-.3:0;z.lean=low;O.position.set(z.x,z.act==23?z.y-1.1*z.s:z.y+(z.act==22?Math.abs(Math.sin(performance.now()*.006*z.sp))*.04:0),z.z);O.rotation.set(0,-z.a,low,'YZX');O.scale.set(s*(z.wide||1)*(z.k==4||z.k==8?.95:1),s,s*(z.wide||1)*(z.k==4||z.k==8?.95:1));O.updateMatrix();m.setMatrixAt(n[z.k]++,O.matrix)}for(const k in IM){IM[k].count=n[k];IM[k].visible=n[k]>0;if(n[k])IM[k].instanceMatrix.needsUpdate=true}},
  clear(){for(const b of BL){b.t=-1;b.m.visible=false}for(const p of PO){p.t=0;p.m.visible=false}for(const k in IM)IM[k].count=0}}}
