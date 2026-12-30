// What everybody has with him: a sword or a greatsword, a crossbow or a bow, and for those who can, a book of spells.
// The hands are moved between poses (where the grip is, where the blade points, which way its edge goes); who is hit is worked out in zombie.js.
import * as T from 'three';
import {Buf,into,soft,box,cyl,blob,tube,small} from './core.js';
import {rig} from './guns.js';
import {play,at as sfxAt} from './sfx.js';
const R=Math.random,cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,ss=(x,a=0,b=1)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},V=(x,y,z)=>new T.Vector3(x,y,z),UP=V(0,1,0),len=Math.hypot;
export const STEEL=['sword','great','xbow','bow','book'];
export const PAGES=['fire','ice','lift','charm'],PAGE={fire:{n:'火球',c:0xff8a2a,h:'#d8541a',cd:.5},ice:{n:'冰霜',c:0x9fe6ff,h:'#2f86b0',cd:.5},lift:{n:'重力',c:0xa06cff,h:'#6a3fc0',cd:7},charm:{n:'迷惑',c:0xff8fd0,h:'#c03f86',cd:12}};
// the signs in the book, also used on the weapon tile (48 by 48)
export const SIGN={fire:'M25 4c2 8 11 12 11 24a12 12 0 0 1-24 1c0-6 3-9 5-13 1 4 3 5 4 6 2-6 1-12 4-18zM24 40a6 6 0 0 0 6-6c0-4-3-6-5-9-1 4-7 5-7 10a6 6 0 0 0 6 5z',
 ice:'M22 3h4v8l5-4 2 3-7 6v5l5-3 1-9 4 1-1 6 7-4 2 3-7 4 6 2-1 4-9-3-5 3 5 3 9-3 1 4-6 2 7 4-2 3-7-4 1 6-4 1-1-9-5-3v5l7 6-2 3-5-4v8h-4v-8l-5 4-2-3 7-6v-5l-5 3-1 9-4-1 1-6-7 4-2-3 7-4-6-2 1-4 9 3 5-3-5-3-9 3-1-4 6-2-7-4 2-3 7 4-1-6 4-1 1 9 5 3v-5l-7-6 2-3 5 4z',
 lift:'M24 3l10 11h-6v12h-8V14h-6zM6 34q18-9 36 0v4q-18-9-36 0zM11 42q13-6 26 0v3q-13-6-26 0z',
 charm:'M24 43C10 32 4 26 4 16A10 10 0 0 1 24 12a10 10 0 0 1 20 4c0 10-6 16-20 27zM16 18a3 3 0 1 0 .1 0zM32 18a3 3 0 1 0 .1 0zM16 27q8 7 16 0l-2-2q-6 4-12 0z'};
const SK=0xd9ae86,SL=0x4a5f6a,ST=0xc3cad0,S2=0xe9edf0,GO=0xc9a24a,LE=0x4a2a1e,WO=0x7a4a28,WD=0x5a341c,DK=0x3a4046;
const geo=(f,n=700)=>into(new Buf(n),()=>soft(f)).geo();
// blades stand on their pommel and point up; the edge looks along x
const MOD={
 sword:()=>{cyl(LE,0,-.12,0,.018,.016,.2,6,2);for(let i=0;i<4;i++)cyl(GO,0,-.1+i*.045,0,.0195,.0195,.006,6,3);blob(GO,0,-.14,0,.03,1,2);box(GO,0,.075,0,.23,.028,.036,0,3);for(const s of[-1,1])blob(GO,s*.12,.089,0,.021,1,3);box(ST,0,.1,0,.06,.98,.014,0,3,.86,1);box(S2,0,.1,0,.015,.8,.018,0,3);box(ST,0,1.08,0,.0516,.15,.014,0,3,.06,.4)},
 great:()=>{cyl(LE,0,-.36,0,.022,.02,.44,6,2);for(let i=0;i<6;i++)cyl(0x8a6a34,0,-.32+i*.07,0,.0235,.0235,.007,6,3);blob(DK,0,-.39,0,.042,1,2);cyl(GO,0,-.4,0,.02,.03,.03,6,3);box(DK,0,.07,0,.4,.036,.05,0,3);for(const s of[-1,1])box(DK,s*.2,.07,0,.04,.075,.05,0,3);box(GO,0,.08,0,.09,.05,.056,0,3);box(0x59626b,0,.1,0,.15,.14,.05,0,3,1.5,1);box(0x6b747d,0,.24,0,.2,1.46,.05,0,3,.94,.9);for(const s of[-1,1])box(0xc3cad0,s*.118,.24,0,.045,1.44,.022,0,3,.8,.8);box(0x4a525a,0,.3,0,.05,1.2,.058,0,3);for(let i=0;i<4;i++)box(0x9aa3ab,(i%2?-.055:.06),.42+i*.31,0,.012,.12+.03*(i%3),.054,0,3);box(0x6b747d,0,1.7,0,.188,.24,.045,0,3,.12,.5);for(const s of[-1,1])box(0xc3cad0,s*.09,1.68,0,.05,.1,.022,0,3,.5,.8)},
 // the crossbow looks along -z like the guns
 xbow:()=>{tube(WO,[[0,-.03,-.42],[0,-.035,0],[0,-.06,.2],[0,-.09,.36]],.026,.036,6,2);box(WD,0,-.16,.33,.045,.13,.04,0,2);box(DK,0,-.008,-.14,.03,.012,.52,0,3);box(DK,0,.0,.06,.036,.03,.05,0,3);tube(DK,[[0,-.05,.03],[0,-.1,.02],[0,-.12,.08]],.008,.007,4,3);tube(GO,[[-.05,0,-.41],[0,.05,-.45],[.05,0,-.41]],.009,.009,4,3);box(GO,0,.02,-.38,.012,.02,.012,0,3)},
 bowl:()=>{for(const s of[-1,1]){tube(WD,[[0,-.01,-.4],[s*.17,-.005,-.41],[s*.3,0,-.34],[s*.36,0,-.27]],.02,.009,5,2);blob(GO,s*.36,0,-.27,.013,1,3)}},
 // the bow stands up, its belly towards you
 bow:()=>{cyl(LE,0,-.075,0,.021,.021,.15,7,2);for(const s of[-1,1]){tube(0x8a5a30,[[0,s*.07,0],[0,s*.3,-.035],[0,s*.52,.03],[0,s*.64,.13]],.021,.01,5,2);tube(GO,[[0,s*.6,.095],[0,s*.65,.14]],.013,.009,5,3);cyl(GO,0,s*.085-.008,0,.024,.024,.016,7,3)}box(0x3f6f9a,0,.02,-.022,.012,.012,.02,0,3)},
 arrow:()=>{tube(0xb89a6a,[[0,0,.0],[0,0,-.72]],.0065,.0065,5,2);tube(0xc3cad0,[[0,0,-.7],[0,0,-.79]],.017,.001,4,3);for(let i=0;i<3;i++){const a=i*2.094+1.57;box(i?0xe8e0d0:0xb8402a,Math.cos(a)*.016,Math.sin(a)*.016-.012,.05,.004+.026*Math.abs(Math.cos(a)),.024*Math.abs(Math.sin(a))+.006,.1,0,3)}},
 bolt:()=>{tube(0x8a6a44,[[0,0,.0],[0,0,-.34]],.008,.008,5,2);tube(0xc3cad0,[[0,0,-.33],[0,0,-.41]],.016,.001,4,3);for(const s of[-1,1])box(0xe8e0d0,s*.012,0,-.03,.022,.004,.07,0,3)},
 cover:()=>{for(const s of[-1,1]){box(0x5a2430,s*.128,-.012,0,.26,.014,.345,0,3);box(0xefe6d0,s*.122,.002,0,.235,.016,.315,0,3);for(const z of[-.15,.15])box(GO,s*.235,-.014,z,.035,.02,.035,0,3)}box(0x431a24,0,-.02,0,.03,.02,.35,0,3);box(0xb8402a,.02,.02,.17,.02,.004,.12,0,3)},
 fist:()=>{blob(SK,0,0,0,.047,1,3,3,.12)},
 palm:()=>{box(SK,0,-.05,0,.088,.1,.03,0,3,.95,1);for(let i=0;i<4;i++){const x=-.033+i*.022;tube(SK,[[x,.045,0],[x*1.18,.085+(i==1||i==2?.012:0),-.004],[x*1.28,.122+(i==1||i==2?.018:i?0:.005),.008]],.0115,.009,5,3)}tube(SK,[[-.04,-.02,0],[-.07,.012,-.012],[-.08,.05,-.02]],.013,.01,5,3)},
 arm:()=>{tube(SL,[[0,.05,0],[0,1,0]],.036,.06,6,3)}};
// ---- poses. t: when, h: grip, d: where the blade points, e: where its edge goes
const Mx=new T.Matrix4(),A=V(0,0,0),B=V(0,0,0),C=V(0,0,0);
const quat=(d,e)=>{A.set(...d).normalize();B.set(...e);B.addScaledVector(A,-B.dot(A)).normalize();C.crossVectors(B,A);return new T.Quaternion().setFromRotationMatrix(Mx.makeBasis(B,A,C))};
const k=(t,h,d,e)=>({t,p:V(...h),q:quat(d,e)});
const at=(L,t,p,q)=>{let i=0;while(i<L.length-2&&t>L[i+1].t)i++;const a=L[i],b=L[i+1],u=ss(t,a.t,b.t);p.lerpVectors(a.p,b.p,u);q.slerpQuaternions(a.q,b.q,u)};
const IDLE={sword:k(0,[.31,-.33,-.62],[-.24,.84,-.46],[-.25,.4,-1]),great:k(0,[.46,-.52,-.66],[.5,.8,-.42],[-.5,.1,-1])};
// T: how long, h: moments that hit, w: when the air is cut, arc (degrees to each side), r: reach, dm, n: how many bodies
const ATK={
 sword:{c:[
  {T:.36,h:[.15],w:[.08,.25],arc:52,r:3.35,dm:62,n:4,K:[k(0,[.42,-.16,-.5],[.8,.52,.16],[-1,.1,-.3]),k(.08,[.42,-.13,-.52],[.88,.4,.05],[-1,0,-.3]),k(.155,[.1,-.2,-.78],[.05,.12,-1],[-1,-.12,0]),k(.25,[-.3,-.27,-.56],[-.95,-.06,-.25],[-.4,-.1,.9]),k(.36,[-.26,-.3,-.54],[-.9,.05,-.2],[-.4,0,.9])]},
  {T:.36,h:[.15],w:[.08,.25],arc:52,r:3.35,dm:62,n:4,K:[k(0,[-.3,-.24,-.52],[-.9,.25,.1],[1,0,-.3]),k(.08,[-.31,-.2,-.52],[-.93,.34,.12],[1,0,-.3]),k(.155,[.0,-.2,-.78],[-.02,.1,-1],[1,-.1,0]),k(.25,[.42,-.28,-.56],[.95,-.08,-.3],[.4,-.1,.9]),k(.36,[.42,-.28,-.55],[.88,.2,-.2],[.4,0,.9])]},
  {T:.5,h:[.21],w:[.13,.32],arc:46,r:3.55,dm:96,n:4,K:[k(0,[.38,.0,-.48],[.5,.82,.2],[-.5,-.6,-.6]),k(.12,[.4,.1,-.46],[.55,.76,.36],[-.5,-.6,-.6]),k(.21,[.08,-.08,-.8],[-.02,.2,-1],[-.65,-.75,0]),k(.32,[-.3,-.46,-.56],[-.72,-.6,-.4],[-.5,-.6,.6]),k(.5,[-.2,-.42,-.56],[-.6,-.2,-.5],[-.5,-.5,.6])]}],
  poke:{T:.46,h:[.17],arc:9,r:4.05,dm:128,n:1,K:[k(0,[.32,-.26,-.44],[-.06,.06,-1],[0,-1,0]),k(.09,[.33,-.25,-.32],[-.05,.05,-1],[0,-1,0]),k(.17,[.1,-.17,-1.04],[-.02,.03,-1],[0,-1,0]),k(.26,[.11,-.18,-.98],[-.02,.03,-1],[0,-1,0]),k(.46,[.28,-.28,-.6],[-.12,.4,-.9],[-.1,-.9,-.3])]},
  heavy:{T:.86,h:[.42],two:1,arc:10,r:5.45,dm:230,n:2,go:[.34,7],K:[k(0,[.28,-.24,-.42],[-.05,.05,-1],[-1,0,0]),k(.28,[.3,-.2,-.2],[-.06,.04,-1],[-1,0,0]),k(.34,[.29,-.2,-.2],[-.06,.04,-1],[-1,0,0]),k(.42,[.03,-.13,-1.22],[0,.02,-1],[-1,0,0]),k(.58,[.04,-.14,-1.15],[0,.02,-1],[-1,0,0]),k(.86,[.24,-.3,-.62],[-.15,.5,-.85],[-.6,.1,-.6])]}},
 great:{c:[
  {T:.78,h:[.36],w:[.25,.5],arc:62,r:5.2,dm:135,n:8,K:[k(0,[.3,-.34,-.5],[.7,.7,.1],[-1,0,-.3]),k(.24,[.42,-.2,-.4],[.93,.3,.24],[-1,0,-.2]),k(.36,[.08,-.24,-.82],[.05,.06,-1],[-1,-.08,0]),k(.5,[-.34,-.3,-.52],[-.97,-.05,-.1],[-.2,0,1]),k(.78,[-.3,-.34,-.5],[-.8,.4,-.1],[-.2,0,1])]},
  {T:.78,h:[.36],w:[.25,.5],arc:62,r:5.2,dm:135,n:8,K:[k(0,[-.3,-.3,-.5],[-.9,.3,.1],[1,0,-.3]),k(.24,[-.36,-.2,-.42],[-.94,.28,.24],[1,0,-.2]),k(.36,[-.02,-.24,-.82],[0,.05,-1],[1,-.08,0]),k(.5,[.4,-.3,-.52],[.97,-.08,-.1],[.2,0,1]),k(.78,[.34,-.36,-.5],[.7,.6,0],[.2,0,1])]},
  {T:1.04,h:[.5],w:[.38,.54],arc:26,r:5.4,dm:235,n:6,down:1,K:[k(0,[.2,-.2,-.5],[.2,.95,.1],[0,.2,-1]),k(.36,[.1,.2,-.6],[.05,.7,.7],[0,.7,-.7]),k(.5,[.06,-.42,-.84],[0,-.2,-1],[0,-1,.2]),k(.76,[.06,-.44,-.82],[0,-.2,-1],[0,-1,.2]),k(1.04,[.16,-.44,-.64],[-.2,.7,-.6],[-.2,-.5,-.6])]}],
  poke:{T:.84,h:[.36],arc:10,r:6.1,dm:190,n:2,K:[k(0,[.26,-.3,-.44],[-.05,.08,-1],[-1,0,0]),k(.25,[.28,-.24,-.16],[-.05,.04,-1],[-1,0,0]),k(.36,[.06,-.18,-1.02],[0,.02,-1],[-1,0,0]),k(.52,[.07,-.2,-.96],[0,.02,-1],[-1,0,0]),k(.84,[.2,-.4,-.62],[-.2,.6,-.7],[-.6,.2,-.6])]},
  heavy:{T:1.6,h:[.92],w:[.76,.95],arc:30,r:6.2,dm:520,n:6,down:2,go:[.5,9.5],K:[k(0,[.18,-.3,-.5],[.1,.9,.1],[0,.2,-1]),k(.4,[.08,.24,-.62],[.02,.86,.5],[0,.5,-.86]),k(.76,[.06,.3,-.62],[.02,.78,.62],[0,.6,-.78]),k(.92,[.04,-.46,-.88],[0,-.24,-1],[0,-1,.24]),k(1.28,[.04,-.48,-.86],[0,-.24,-1],[0,-1,.24]),k(1.6,[.16,-.46,-.64],[-.2,.7,-.6],[-.2,-.5,-.6])]},
  spin:{T:2.3,wind:.5,turns:3,turn:.44,arc:180,r:5.5,dm:165,n:20}}};
const TWO={sword:-.085,great:-.27};
export function steel(cam,X){const root=new T.Group();rig(cam).add(root);root.visible=false;root.scale.setScalar(.78);
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.2,side:T.DoubleSide,emissive:0x2a2622}),me=g=>{const m=new T.Mesh(g,mat);m.frustumCulled=false;return m},G={},gg=n=>G[n]??=geo(MOD[n]);
 const arms=[me(gg('arm')),me(gg('arm'))],fist=[me(gg('fist')),me(gg('fist'))],palm=me(gg('palm')),EL=[V(.46,-.72,.02),V(-.46,-.72,.02)],H=[V(.4,-.8,-.3),V(-.4,-.8,-.3)];root.add(...arms,...fist,palm);
 const W={};const mk=(n,...L)=>{const g=new T.Group();g.add(...L);g.visible=false;root.add(g);return W[n]=g};mk('sword',me(gg('sword')));mk('great',me(gg('great')));
 const limbs=me(gg('bowl')),bolt=me(gg('bolt')),arrow=me(gg('arrow')),SG=new T.CylinderGeometry(.0028,.0028,1,4).translate(0,.5,0),SM=new T.MeshBasicMaterial({color:0xe8e0cc}),str=[0,1,2,3].map(()=>{const m=new T.Mesh(SG,SM);m.frustumCulled=false;return m});
 mk('xbow',me(gg('xbow')),limbs,bolt,str[0],str[1]);mk('bow',me(gg('bow')),arrow,str[2],str[3]);const cord=(m,a,b)=>{A.subVectors(b,a);const l=A.length()||1e-4;m.position.copy(a);m.quaternion.setFromUnitVectors(UP,A.divideScalar(l));m.scale.set(1,l,1)};
 // the pages are drawn once, with ink
 const TX={},ink=key=>{if(TX[key])return TX[key];const c=document.createElement('canvas');c.width=192;c.height=256;const g=c.getContext('2d');g.fillStyle='#f0e6cc';g.fillRect(0,0,192,256);g.strokeStyle='#b49a68';g.lineWidth=3;g.strokeRect(12,12,168,232);const q=PAGE[key];if(q){g.save();g.translate(96,128);g.strokeStyle=q.h;g.globalAlpha=.5;g.lineWidth=3;g.beginPath();g.arc(0,0,80,0,7);g.stroke();g.beginPath();g.arc(0,0,72,0,7);g.stroke();for(let i=0;i<12;i++){g.rotate(.5236);g.fillStyle=q.h;g.fillRect(-2,-80,4,8)}g.globalAlpha=1;g.scale(2.75,2.75);g.translate(-24,-24);g.fillStyle=q.h;g.fill(new Path2D(SIGN[key]),'evenodd');g.restore()}else{g.fillStyle='#8a7650';for(let i=0;i<11;i++)g.fillRect(28,34+i*18,[136,120,130,98][i%4],4)}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return TX[key]=t};
 const PG=new T.PlaneGeometry(.225,.3).rotateX(-Math.PI/2).translate(.1225,.0205,0),pg=()=>{const m=new T.Mesh(PG,new T.MeshBasicMaterial({color:0xe8e2d4}));m.frustumCulled=false;return m},pR=pg(),pL=pg(),leaf=new T.Group(),lA=pg(),lB=pg();pL.scale.x=-1;pL.material.side=pR.material.side=T.DoubleSide;lB.scale.x=1;lB.material.side=T.BackSide;lA.material.side=T.FrontSide;leaf.add(lA,lB);
 mk('book',me(gg('cover')),pR,pL,leaf);const orbM=new T.Mesh(new T.IcosahedronGeometry(1,1),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.85,depthWrite:false,blending:T.AdditiveBlending}));orbM.frustumCulled=false;root.add(orbM);
 // the air behind a blade
 const TN=18,TP=new Float32Array(TN*6),TC=new Float32Array(TN*6),TG=new T.BufferGeometry(),TI=[];for(let i=0;i<TN-1;i++)TI.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);TG.setAttribute('position',new T.BufferAttribute(TP,3));TG.setAttribute('color',new T.BufferAttribute(TC,3));TG.setIndex(TI);const trail=new T.Mesh(TG,new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.5,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending}));trail.frustumCulled=false;trail.visible=false;root.add(trail);const TR=[];
 const cp=V(.31,-.8,-.6),cq=new T.Quaternion(),tp=V(0,0,0),tq=new T.Quaternion(),LH=V(0,0,0),E1=new T.Euler();let t=0,sw=0,bob=0;
 const g={root,id:null,a:null,ci:-1,end:-9,q:null,l:0,r:0,load:1,rel:0,ch:0,ad:0,zoom:1,pg:0,fl:1,cds:{fire:0,ice:0,lift:0,charm:0},cast:0,cam:{p:0,y:0,r:0},kick:0,shots:0,lag:[0,0],
  has:id=>STEEL.includes(id),page:()=>PAGES[g.pg],
  set(id){if(g.id==id)return;g.id=id;g.a=g.q=null;g.ci=-1;g.ch=0;g.rel=0;g.load=1;g.ad=0;g.zoom=1;g.cast=0;g.l=g.r=0;trail.visible=false;for(const n in W)W[n].visible=n==id;root.visible=!!id;sw=1;cp.set(.34,-1,-.5);if(id)play(id=='book'?'slap':id=='xbow'||id=='bow'?'clack':'rack',.5)},
  flip(){if(g.id!='book'||g.fl<.7)return false;g.old=g.pg;g.pg=(g.pg+1)%PAGES.length;g.fl=0;play('spin',.35);play('slap',.3);return true},
  // the buttons
  press(b){if(!g.id)return;if(g.id=='sword'||g.id=='great'){if(b=='l'){g.l=1;want(g.r?'heavy':'c')}else{g.r=1;want(g.l&&g.id=='great'?'spin':'poke')}}else if(b=='l'){g.l=1;g.edge=1}else g.r=1},
  lift(b){if(b=='l'){g.l=0}else g.r=0},off(){g.l=g.r=0;g.edge=0},
  busy:()=>!!g.a||g.ch>0,
  tick,third,PR:null};
 const SETS=()=>ATK[g.id];
 function want(w){const a=g.a;// a second button within the first moments turns the blow into the other one
  if(a&&a.t<.17&&a.w!=w&&(w=='heavy'||w=='spin')&&!a.hi)return start(w);if(a){g.q=w;g.qt=t;return}start(w)}
 function start(w){let d=SETS()[w];if(w=='c'){g.ci=t-g.end<.42?(g.ci+1)%3:0;d=d[g.ci]}else g.ci=-1;g.a={d,w,t:0,hi:0};g.q=null;TR.length=0;if(w=='heavy'||w=='spin')play('rack',.4)}
 function shake(p,y,r){g.cam.p+=p;g.cam.y+=y;g.cam.r+=r}
 function melee(d,mv,idle){const great=g.id=='great',a=g.a;let two=great?1:0,fast=11;if(!a){tp.copy(idle.p);tq.copy(idle.q);const b=mv?Math.min(1.3,mv/8):0;tp.x+=Math.sin(bob)*.018*b-g.lag[0]*.03;tp.y+=-Math.abs(Math.cos(bob))*.02*b+Math.sin(t*1.7)*.004+g.lag[1]*.02;if(mv>9&&!g.l){tp.x-=.02;tp.y-=.05}}
  else{const D=a.d,p0=a.t;a.t+=d;fast=34;two=great||D.two?1:0;
   if(D.turns){// wound up over the right shoulder, then three times round
    const u=a.t-D.wind;if(u<0){tp.set(.42,-.2,-.42+.1*ss(a.t,0,D.wind));tq.copy(quat([.9,.16,.5*ss(a.t,0,D.wind)],[-1,0,-.3]))}else{const n=u/D.turn,f=n%1;if(n<D.turns){const h=f*6.283,c=Math.cos(h),s=Math.sin(h);fast=60;tp.set(.3*c,-.26,-.5-.24*s);tq.copy(quat([c,-.02,-s],[-s,0,-c]));shake(0,0,.05*d*Math.sin(h));if(Math.floor(n)!=a.sp){a.sp=Math.floor(n);TR.length=0;play('swing',1);X.swing(D,1);shake(-.012,0,.02*(a.sp%2?1:-1))}}else{tp.copy(idle.p);tq.copy(idle.q);fast=9}}
   }else{at(D.K,a.t,tp,tq);if(D.go&&p0<D.go[0]&&a.t>=D.go[0])X.lunge(D.go[1]);const w0=D.w?D.w[0]:D.h[0]-.07;if(p0<w0&&a.t>=w0){play('swing',great?1:.75);if(great)play('cata',.12)}
    if(a.hi<D.h.length&&a.t>=D.h[a.hi]){a.hi++;const s=a.w=='c'?[1,-1,.6][g.ci]:0;shake(D.down?-.03*D.down:a.w=='c'?-.006:.01,.012*s,.014*s*(great?1.7:1));X.swing(D,0);if(D.down)X.slam(D.down)}}
   if(a.t>=D.T){g.end=t;g.a=null;if(g.q&&t-g.qt<.55){const w=g.q;start(w=='heavy'&&!g.r&&!g.l?'c':w)}else g.q=null}}
  const kf=1-Math.exp(-d*fast);cp.lerp(tp,kf);cq.slerp(tq,kf);const w=W[g.id];w.position.copy(cp);w.quaternion.copy(cq);H[0].copy(cp);if(two)H[1].set(0,TWO[g.id],0).applyQuaternion(cq).add(cp);else H[1].lerp(LH.set(-.42,-.62+(a?.06:0),-.42),1-Math.exp(-d*14));
  // the trail: tip and middle of the blade over the last moments
  const D=a?.d,cut=D&&(D.turns?a.t>D.wind&&a.t<D.wind+D.turns*D.turn:D.w&&a.t>D.w[0]&&a.t<D.w[1]);if(cut){const L=great?1.88:1.2;TR.unshift([V(0,L,0).applyQuaternion(cq).add(cp),V(0,L*.45,0).applyQuaternion(cq).add(cp)]);if(TR.length>TN)TR.pop()}else if(TR.length)TR.length=Math.max(0,TR.length-2);
  trail.visible=TR.length>1;if(trail.visible){for(let i=0;i<TN;i++){const q=TR[Math.min(i,TR.length-1)],f=Math.max(0,1-i/TR.length)**1.6;q[0].toArray(TP,i*6);q[1].toArray(TP,i*6+3);TC[i*6]=TC[i*6+1]=f*.85;TC[i*6+2]=f;TC[i*6+3]=TC[i*6+4]=TC[i*6+5]=f*.12}TG.attributes.position.needsUpdate=TG.attributes.color.needsUpdate=true}}
 const REL=.62;
 function cross(d,mv){const w=W.xbow;if(g.rel>0){g.rel-=d;if(g.rel<=0){g.rel=0;g.load=1;play('clack',.7)}}const u=g.rel>0?1-g.rel/REL:1;if((g.l||g.edge)&&g.load&&!sw){g.edge=0;g.load=0;g.rel=REL;g.kick=1;g.shots++;play('bolt',.9);shake(.012,0,0);X.shoot('bolt',1)}g.edge=0;
  g.ad+=((g.r&&g.rel<REL*.7?1:0)-g.ad)*(1-Math.exp(-d*13));const e=ss(g.ad);g.zoom=1-.3*e;const h=1-e,b=(mv?Math.min(1.3,mv/8):0)*h,r=Math.sin(Math.min(1,u)*Math.PI)*(g.rel>0?1:0);
  w.position.set(.2*h+Math.sin(bob)*.014*b-g.lag[0]*.03*h,-.2*h-.064*e-Math.abs(Math.cos(bob))*.014*b+g.lag[1]*.02*h-.06*r,-.56-.04*h+g.kick*.07+.02*r);w.rotation.set(g.kick*.12+.22*r-g.lag[1]*.04*h,.05*h+g.lag[0]*.06*h,-.3*r);if(sw)w.position.y-=.5*sw*sw;
  // the string: drawn to the nut, or forward against the prod
  const z=g.load?.03:g.rel>0?-.3+.33*ss(u,.25,.7):-.3,m=V(0,.004,z);limbs.scale.z=1;cord(str[0],V(-.355,.004,-.27),m);cord(str[1],V(.355,.004,-.27),m);bolt.visible=!!g.load||u>.72;bolt.position.set(0,.012,.02);
  H[0].set(.005,-.1,.07).applyEuler(w.rotation).add(w.position);if(g.rel>0&&u<.78)LH.set(.0,.02,z);else LH.set(-.01,-.06,-.26);LH.applyEuler(w.rotation).add(w.position);H[1].lerp(LH,1-Math.exp(-d*30))}
 const FULL=1.15;
 function bend(d,mv){const w=W.bow;if(g.rel>0){g.rel-=d;if(g.rel<0)g.rel=0}const ok=g.rel<=0&&!sw;if(g.l&&ok){if(!g.ch)play('chg0',.12);g.ch=Math.min(1,g.ch+d/FULL)}else if(g.ch>0){const c=g.ch;g.ch=0;if(c>.1){g.rel=.42;g.kick=.5+c*.6;g.shots++;play('bolt',.45+.55*c);shake(.008+.012*c,0,0);X.shoot('arrow',c)}}g.edge=0;
  g.ad+=((g.r?1:0)-g.ad)*(1-Math.exp(-d*12));const e=ss(g.ad),h=1-e;g.zoom=1-.32*e-.04*g.ch;const c=ss(g.ch),b=(mv?Math.min(1.3,mv/8):0)*(1-.7*c)*h,tr=c*(.0012+(g.ch>=1?.0032:0)),jx=(R()-.5)*tr*2,jy=(R()-.5)*tr*2;
  w.position.set((-.06-.3*(1-c))*h-.04*e+Math.sin(bob)*.016*b-g.lag[0]*.03*h+jx+.04*(1-c)*h,-.14*h-.05*e-Math.abs(Math.cos(bob))*.016*b+g.lag[1]*.02*h+jy-.12*(1-c)*h,-.86+.04*(1-c)+g.kick*.05);w.rotation.set(.03*c-.05*(1-c)*h,.03,-(.55*h+.12*e)+(.12*c+.95*(1-c))*h);if(sw)w.position.y-=.5*sw*sw;
  const nz=.13+.42*c-.05*g.kick,n=V(.012,0,nz);cord(str[2],V(0,.64,.13-.02*c),n);cord(str[3],V(0,-.64,.13-.02*c),n);arrow.visible=ok||g.rel<.16;arrow.position.set(.024,.012,nz);
  H[1].set(0,0,.012).applyEuler(w.rotation).add(w.position);if(g.rel>.2)LH.set(.42,-.66,-.3);else LH.copy(n).add(V(.012,-.012,.03)).applyEuler(w.rotation).add(w.position);H[0].lerp(LH,1-Math.exp(-d*(g.rel>0?16:40)))}
 const col=new T.Color();function book(d,mv){const w=W.book,s=PAGES[g.pg],q=PAGE[s];g.fl=Math.min(1,g.fl+d/.42);if(g.edge||g.l&&g.cast<=0){if(g.cast<=0&&!sw&&g.fl>.8){if(g.cds[s]<=0){g.cast=.44;g.cs=s;g.done=0}else if(g.edge)play('empty',.5)}g.edge=0}if(g.cast>0){g.cast-=d;const u=1-g.cast/.44;if(!g.done&&u>.42){g.done=1;g.cds[g.cs]=PAGE[g.cs].cd;g.shots++;shake(.01,0,0);X.spell(g.cs)}}
  const b=mv?Math.min(1.3,mv/8):0,u=g.cast>0?1-g.cast/.44:0,push=g.cast>0?ss(u,.18,.42)*(1-ss(u,.6,1)):0,pull=g.cast>0?ss(u,0,.2)*(1-ss(u,.2,.4)):0;
  w.position.set(-.27+Math.sin(bob)*.012*b-g.lag[0]*.02,-.27-Math.abs(Math.cos(bob))*.014*b+Math.sin(t*1.6)*.004+g.lag[1]*.02-.03*push,-.62);w.rotation.set(.86,.2,.05,'YXZ');if(sw)w.position.y-=.5*sw*sw;
  // old leaf goes over from right to left: its front still shows the old sign, its back is writing
  const f=g.fl<1?ss(g.fl):1,old=PAGES[g.old??g.pg];const mp=(m,x)=>{if(m.material.map!==x){m.material.map=x;m.material.needsUpdate=true}};mp(pR,ink(s));mp(pL,ink('_'));mp(lA,ink(old));mp(lB,ink('_'));leaf.visible=g.fl<1;leaf.rotation.z=f*3.1;leaf.position.y=.004;
  H[1].set(-.02,-.06,.1).applyEuler(w.rotation).add(w.position);const rd=g.cds[s]<=0?1:0;H[0].lerp(LH.set(.3-.12*push+.05*pull+Math.sin(bob)*.012*b,-.26+.1*push+.02*pull-Math.abs(Math.cos(bob))*.012*b+Math.sin(t*1.6+1)*.005-(sw?.5*sw*sw:0),-.6-.3*push+.12*pull),1-Math.exp(-d*26));
  palm.position.copy(H[0]);palm.rotation.set(-.5+.45*push,-.12,.1);g.gl=(g.gl||0)+((rd&&g.fl>.8?1:.12)-(g.gl||0))*(1-Math.exp(-d*8));col.set(q.c);orbM.material.color.copy(col);const z=(.026+.02*pull+.03*push)*g.gl*(1+.12*Math.sin(t*9));orbM.position.set(H[0].x-.012,H[0].y+.05+.012*Math.sin(t*3),H[0].z-.07);orbM.scale.setScalar(z);orbM.rotation.set(t*2,t*3,0)}
 function tick(d,mo){t+=d;sw=Math.max(0,sw-d/.24);for(const q in g.cds)g.cds[q]=Math.max(0,g.cds[q]-d);const e=Math.exp(-d*9);g.cam.p*=e;g.cam.y*=e;g.cam.r*=e;g.kick*=Math.exp(-d*9);if(!g.id)return;const mv=mo.v||0;bob+=d*(mv>.6?5.5+Math.min(16,mv)*.62:1.6);const q=1-Math.exp(-d*11);g.lag[0]+=(cl((mo.yr||0)*.16,-1)-g.lag[0])*q;g.lag[1]+=(cl((mo.pr||0)*.16,-1)-g.lag[1])*q;
  if(g.id=='sword'||g.id=='great')melee(d,mv,IDLE[g.id]);else{trail.visible=false;g.id=='xbow'?cross(d,mv):g.id=='bow'?bend(d,mv):book(d,mv)}
  const bk=g.id=='book';palm.visible=orbM.visible=bk;fist[0].visible=!bk;for(const i of[0,1]){fist[i].position.copy(H[i]);A.subVectors(EL[i],H[i]);const l=A.length();arms[i].position.copy(H[i]);if(bk&&!i)arms[i].position.y-=.05;arms[i].quaternion.setFromUnitVectors(UP,A.divideScalar(l));arms[i].scale.set(1,l,1)}}
 // the same things in the hands of others. Origin at the shoulders, forward is -z
 function third(id){const q=new T.Group(),w=new T.Group();const add=(n,p=[0,0,0],r=[0,0,0])=>{const m=new T.Mesh(gg(n),mat);m.position.set(...p);m.rotation.set(...r);w.add(m);return m};q.add(w);let gr;
  if(id=='sword'){add('sword',[.26,-.36,-.42],[-.5,0,.1]);gr=[[.26,-.38,-.41],[-.3,-.5,-.04]]}else if(id=='great'){add('great',[.14,-.4,-.44],[-.42,0,.24]);gr=[[.14,-.4,-.44],[.2,-.62,-.34]]}
  else if(id=='xbow'){add('xbow',[.1,-.14,-.42]);add('bowl',[.1,-.14,-.42]);add('bolt',[.1,-.128,-.4]);gr=[[.1,-.24,-.34],[.08,-.2,-.66]]}else if(id=='bow'){add('bow',[-.06,-.1,-.6],[0,0,-.2]);add('arrow',[-.04,-.09,-.44]);gr=[[.0,-.09,-.42],[-.06,-.1,-.59]]}
  else{add('cover',[-.18,-.22,-.44],[.6,0,0]);gr=[[.28,-.08,-.5],[-.18,-.27,-.4]]}q.position.set(0,1.38,0);q.userData.grip=gr;q.userData.st=id;return q}
 return g}
