// 殭屍末日. Each player runs their own horde; the match itself (stage, kills, the giant's health, scores) is shared over the relay.
import * as T from 'three';
import {Buf,into,soft,blob,hy,sea,blocked,push,rayHit,G,small,still} from './core.js';
import {Z} from './mode.js';
import {raySeg} from './hunt.js';
import {titan,CX,CZ} from './titan.js';
import {over} from './mine.js';
import * as WR from './wreck.js';
import {play,at} from './sfx.js';
import {SPEC} from './guns.js';
const R=Math.random,TAU=6.28319,TOTAL=400,MARK=100,NZ=0x4f6a1c,NH=0x8e1a16;
export const UNLOCK=[[600,'pump','霰彈槍'],[2000,'gl','榴彈發射器'],[4500,'big','AK 雙倍彈匣'],[8000,'dmg','子彈威力加倍']];
export const GOAL=TOTAL,LAST=MARK;
export function zombie(S,X){                                    // X: everything it needs from the page {P,cam,folk,gore,net,floor,toast,hud,guns}
 const P=X.P,L=Z.list,LY=Z.lying,gore=X.gore,near=()=>X.folk().near(),A=()=>X.folk().A;
 const s={on:false,phase:0,match:0,t0:0,hp:100,dead:false,k:0,d:0,p:0,last:-99,shots:0,players:1,spec:-1,bossMax:1,ledger:new Map(),seenT:[0,0],un:new Set(),w:'ak',blast:null,nukeAt:0};
 const T1=titan(S),now=()=>X.net.clock()/1000,since=()=>Math.max(0,now()-s.t0);
 // ---- shared numbers: everyone's own tally, added up. Tallies of people who left are kept
 function totals(){for(const p of X.net.peers.values()){const g=p.g;if(g&&g[0]==s.match){const o=s.ledger.get(p.id)||{k:0,d:0,p:0};s.ledger.set(p.id,{k:Math.max(o.k,g[1]),d:Math.max(o.d,g[2]),p:Math.max(o.p,g[3]),n:p.name,h:p.hue});s.seenT[0]=Math.max(s.seenT[0],g[4]);s.seenT[1]=Math.max(s.seenT[1],g[5])}}let k=s.k,d=s.d;for(const o of s.ledger.values()){k+=o.k;d+=o.d}s.seenT[0]=Math.max(s.seenT[0],k);s.seenT[1]=Math.max(s.seenT[1],d);return s.seenT}
 s.wire=()=>s.on?[s.match,s.k,Math.round(s.d),s.p,s.seenT[0],Math.round(s.seenT[1]),s.dead?0:1,s.w=='gl'?2:s.w=='pump'?1:0,s.shots%1000]:null;
 const quota=()=>Math.min(TOTAL,Math.floor(14+since()*1.7)),left=()=>s.phase==1?Math.max(0,quota()-totals()[0]):0;s.left=left;s.spreading=()=>s.phase==1&&quota()<TOTAL;s.quota=quota;
 s.boss=()=>s.phase==2?Math.max(0,s.bossMax-totals()[1]):0;
 s.board=()=>[{n:X.net.me.name||'你',p:s.p,k:s.k,me:1,dead:s.dead},...[...s.ledger].map(([id,o])=>({n:o.n,p:o.p,k:o.k,h:o.h,gone:!X.net.peers.has(id)}))].sort((a,b)=>b.p-a.p);
 // ---- bodies
 const TY=[{sp:[3.2,5],hp:100},{sp:[7.4,9],hp:80},{sp:[3.6,4.4],hp:620,s:1.55}];
 function make(o){const r=R(),k=r<.045?2:r<.26+Math.min(.22,since()/900)?1:0,t=TY[k];return{x:0,y:0,z:0,a:R()*TAU,h:R(),hat:o.hat??35,dress:0,c:o.c??0x5a4a3c,s:(o.s||1)*(t.s||1),wide:o.wide,sp:k==1?1.5:.85+R()*.3,act:22,zed:1,mask:0,hp:t.hp,k,v:t.sp[0]+R()*(t.sp[1]-t.sp[0]),w:R(),st:0,sx:0,sz:0,sw:1.5+R()*2,cool:0,role:'z',lh:{},...o,kid:0,cap:undefined}}
 const ground=(x,z,y)=>Math.max(-1.35,X.floor(x,z,y));
 // somewhere close to a target that can be stood on, out of sight if possible
 function spot(tx,ty,tz,r0=14,r1=34){const vx=-Math.sin(P.yaw),vz=-Math.cos(P.yaw);for(let i=0;i<26;i++){const a=R()*TAU,r=r0+(r1-r0)*R(),x=tx+Math.cos(a)*r,z=tz+Math.sin(a)*r;if(i<17&&Math.hypot(x-P.x,z-P.z)<60&&((x-P.x)*vx+(z-P.z)*vz)>r*.25)continue;if(sea(x,z)<2||over(x,z))continue;const y=X.floor(x,z,ty+1.2);if(Math.abs(y-ty)>(i<20?3.4:30))continue;if(push({x,z},.5,y+.05))continue;return[x,y,z]}return null}
 s.spot=spot;
 function turn(p){const z=make({hat:p.hat,c:p.c,s:p.s,wide:p.wide});z.x=p.x;z.z=p.z;z.y=p.y??hy(p.x,p.z);z.a=p.a;p.gone2=1;L.push(z);return z}
 function lie(p,dx,dz,o={}){const b={...p,zed:o.zed??p.zed,lie:.01,age:0,act:25,back:(Math.cos(p.a)*dx+Math.sin(p.a)*dz)>0?-1:1,turnIn:o.turn};LY.push(b);if(LY.length>(small?20:70))LY.shift();return b}
 const wp=(p,x,y,z)=>{const c=Math.cos(p.a),q=Math.sin(p.a),k=p.s;return[p.x+(x*c-z*q)*k,(p.Y??p.y??0)+y*k,p.z+(x*q+z*c)*k]};
 function burst(p,d,f,col){const c=wp(p,0,1.05,0),J=col;for(let i=0;i<4;i++)if(!(p.mask&[1,2,4,8][i])){gore.part('limb',...wp(p,0,[.7,.7,1.3,1.3][i],[.12,-.12,.29,-.29][i]),d[0]*f*(2+R()*3)+(R()-.5)*6,2+R()*5,d[2]*f*(2+R()*3)+(R()-.5)*6,i<2?0x3a3028:p.c,p.s,J)}if(!(p.mask&16))gore.part('head',...wp(p,0,1.6,0),d[0]*f*3+(R()-.5)*5,4+R()*4,d[2]*f*3+(R()-.5)*5,p.zed?0x5f7440:0xc99a78,p.s,J);gore.part('torso',...c,d[0]*f*3+(R()-.5)*3,3+R()*3,d[2]*f*3+(R()-.5)*3,p.c,p.s,J);for(let i=0;i<8;i++)gore.part('chunk',...c,d[0]*f*4+(R()-.5)*7,2+R()*5,d[2]*f*4+(R()-.5)*7,i%2?J:0x9a4a3c,.7+R()*.7,J);gore.splash(...c,d[0],.5,d[2],J,34,6.5);gore.stain(c[0],p.Y??p.y,c[2],J,1.1*p.s);for(let i=0;i<3;i++)gore.stain(c[0]+(R()-.5)*2.6+d[0],p.Y??p.y,c[2]+(R()-.5)*2.6+d[2],J,.3+R()*.5);play('squish',.8)}
 const gain=(n,x)=>{s.p+=n;X.hud.points(n);for(const[q,id,name]of UNLOCK)if(s.p>=q&&!s.un.has(id)){s.un.add(id);play('unlock',1);X.toast(`解鎖：${name}`+(id=='pump'?'（按 2）':id=='gl'?'（按 3）':''));if(id=='big')X.guns.big=true}};
 function kill(z,d,head,boom){const i=L.indexOf(z);if(i<0)return;L.splice(i,1);s.k++;gain(head?100:boom?70:60);const J=NZ;if(boom||z.k==2)burst(z,d,boom?1.5:.8,J);else{lie(z,d[0],d[2]);gore.stain(z.x,z.y,z.z,J,.55+R()*.4);gore.splash(z.x,z.y+1.1*z.s,z.z,d[0],.3,d[2],J,12,4)}}
 function killNpc(p,d,boom){p.gone2=1;p.Y=p.Y??p.y??hy(p.x,p.z);if(boom)burst(p,d,1.4,NH);else{lie({...p,y:p.Y,mask:p.mask||0,zed:0},d[0],d[2]);gore.stain(p.x,p.Y,p.z,NH,.6+R()*.4);gore.splash(p.x,p.Y+1.1,p.z,d[0],.3,d[2],NH,12,4)}play('scream',.4)}
 // a shot against one upright body: [distance, part]
 function hitBody(p,o,u,max){const dx=p.x-o[0],dz=p.z-o[2],al=dx*u[0]+dz*u[2],k=p.s;if(al<-1||Math.hypot(dx,dz)>max+2)return null;const px=dx-u[0]*al,pz=dz-u[2]*al;if(px*px+pz*pz>(2.2*k)**2&&Math.abs(u[1])<.9)return null;const t=(a,b,r)=>{const h=raySeg(o,u,wp(p,...a),wp(p,...b));return h[0]<r*k?h[1]:1e9},M=p.mask||0;let b=null,bd=max;const go=(d,n)=>{if(d<bd-.02){bd=d;b=n}};
  if(p.act==23){if(!(M&16))go(t([.72,.42,0],[.6,.42,0],.24),'h');go(t([.5,.32,0],[-.5,.28,0],.3),'b');return b&&[bd,b]}
  if(!(M&16))go(t([.02,1.6,0],[.02,1.5,0],.215),'h');go(t([0,1.3,0],[0,.8,0],.275),'b');if(!(M&4))go(t([.1,1.3,.29],[.45,1.15,.29],.12),4);if(!(M&8))go(t([.1,1.3,-.29],[.45,1.15,-.29],.12),8);if(!(M&1))go(t([0,.68,.12],[0,.08,.12],.13),1);if(!(M&2))go(t([0,.68,-.12],[0,.08,-.12],.13),2);return b&&[bd,b]}
 function wound(p,part,dmg,u,pt){const J=p.zed?NZ:NH;gore.splash(...pt,-u[0]*.4,.4,-u[2]*.4,J,5,3);if(p.zed){p.kx=(p.kx||0)+u[0]*dmg*.012/p.s;p.kz=(p.kz||0)+u[2]*dmg*.012/p.s;p.w=Math.min(p.w,0)}
  if(part=='h'){p.hp-=dmg*3.2;if(p.hp<=0){p.mask=(p.mask||0)|16;gore.part('head',...pt,u[0]*4+(R()-.5)*3,3+R()*3,u[2]*4+(R()-.5)*3,p.zed?0x5f7440:0xc99a78,p.s,J);gore.splash(...pt,u[0],.6,u[2],J,20,5);play('head',.8)}}
  else if(typeof part=='number'){p.lh??={};p.lh[part]=(p.lh[part]||0)+dmg/p.s**1.5;p.hp-=dmg*.42;if(p.lh[part]>58&&!((p.mask||0)&part)){p.mask=(p.mask||0)|part;gore.part('limb',...pt,u[0]*3+(R()-.5)*4,2.5+R()*2,u[2]*3+(R()-.5)*4,part<3?0x3a3028:p.c,p.s,J);gore.splash(...pt,u[0],.5,u[2],J,14,4);play('squish',.5);if(p.zed&&part<3){p.act=23;p.v=Math.min(p.v,(p.mask&3)==3?1.5:2.3)}}}
  else p.hp-=dmg}
 // ---- your own shots
 s.fire=(o,dir,sp)=>{s.shots++;const dm=sp.dmg*(s.un.has('dmg')?2:1);if(sp.nade){s.nades.push({x:o[0]+dir[0]*.8,y:o[1]+dir[1]*.8-.1,z:o[2]+dir[2]*.8,vx:dir[0]*46,vy:dir[1]*46+3,vz:dir[2]*46,t:0,dm});return}
  let tag=0;const hitS=new Map(),N=near().filter(p=>p.shown&&!p.lie&&!p.zed);for(let i=0;i<sp.pel;i++){const a=R()*TAU,q=Math.sqrt(R())*sp.spread,u=[dir[0]+Math.cos(a)*q,dir[1]+Math.sin(a)*q,dir[2]+(R()-.5)*q*2],l=Math.hypot(...u);u[0]/=l;u[1]/=l;u[2]/=l;let max=rayHit(o[0],o[1],o[2],u[0],u[1],u[2],sp.range),b=null,bd=max;const giant=T1.on&&T1.ray(o,u,900);
   for(const p of L){const h=hitBody(p,o,u,bd);if(h&&h[0]<bd){bd=h[0];b=[p,h[1]]}}for(const p of N){const h=hitBody(p,o,u,bd);if(h&&h[0]<bd){bd=h[0];b=[p,h[1]]}}
   // it is so big that low walls between you hardly matter
   if(giant&&(!b||giant.d<bd)&&(giant.d<max+260)){const D=giant.d;s.hurtBoss(dm*giant.m*(sp.pel>1?.8:1),[o[0]+u[0]*D,o[1]+u[1]*D,o[2]+u[2]*D],giant.m);tag=Math.max(tag,giant.m>1?2:1);if(i<2)gore.trail(o[0]+u[0]*1.2,o[1]+u[1]*1.2-.1,o[2]+u[2]*1.2,...u,Math.min(120,D));continue}
   if(i<3&&R()<.75)gore.trail(o[0]+u[0]*1.2,o[1]+u[1]*1.2-.08,o[2]+u[2]*1.2,...u,Math.min(90,bd-1));const pt=[o[0]+u[0]*bd,o[1]+u[1]*bd,o[2]+u[2]*bd];if(!b){if(bd<sp.range)gore.puff(...pt,0x9a9084,.2,2,1,.8,.5);continue}const p=b[0],fall=sp.pel>1&&bd>16?Math.max(.3,1-(bd-16)/40):1;if(!p.zed&&p.hp===undefined)p.hp=70;wound(p,b[1],dm*fall,u,pt);const e=hitS.get(p)||[0,0];e[0]++;if(b[1]=='h')e[1]=1;hitS.set(p,e);tag=Math.max(tag,b[1]=='h'?2:1)}
  for(const[p,[n,h]]of hitS)if(p.hp<=0){tag=3;if(p.zed)kill(p,dir,h,n>6);else killNpc(p,dir,n>6)}if(tag){X.hud.hit(tag);play(tag>1?'head':'hit',.8)}};
 s.nades=[];const nm=new T.Mesh(new T.SphereGeometry(.09,8,6),new T.MeshStandardMaterial({color:0x4a5a34})),NM=[0,1,2,3,4,5].map(()=>{const m=nm.clone();m.visible=false;S.add(m);return m});
 function boom(x,y,z,dm){gore.blast(x,y+.4,z,3.4);at('boom',Math.hypot(x-P.x,z-P.z),170);X.shake(Math.max(0,1.5-Math.hypot(x-P.x,z-P.z)/26));let tag=0;const F=(p,f)=>{const dx=p.x-x,dz=p.z-z,D=Math.hypot(dx,(p.Y??p.y??0)+1-y,dz);if(D<7.5)f(p,Math.max(.25,1-D/8.5),[dx/(D||1),.4,dz/(D||1)])};for(const p of[...L])F(p,(p,k,u)=>{p.hp-=dm*k*(p.k==2?2.2:1);p.kx=(p.kx||0)+u[0]*k*2;p.kz=(p.kz||0)+u[2]*k*2;tag=1;if(p.hp<=0){tag=3;kill(p,u,false,true)}});for(const p of near())if(p.shown&&!p.zed&&!p.lie)F(p,(p,k,u)=>{if(k>.35)killNpc(p,u,true)});if(T1.on)for(const[a,b,r]of T1.caps){const h=raySeg([x,y,z],[0,1,0],[a.x,a.y,a.z],[b.x,b.y,b.z]);if(h[1]<.5&&h[0]<r+3){s.hurtBoss(dm*7,[x,y,z],1);tag=2;break}}if(tag)X.hud.hit(tag);WR.smash(x,z,3.6,y-1.5,y+4,{ball:y+.6})}
 s.hurtBoss=(n,pt,m)=>{if(s.phase!=2)return;s.d+=n;s.bp=(s.bp||0)+n/90;if(s.bp>=10){const g=Math.floor(s.bp/10)*10;s.bp-=g;gain(g)}T1.flinch=Math.min(1,T1.flinch+.1);gore.splash(...pt,0,.3,0,m>1?0xb8d83a:NZ,m>1?9:5,9);if(R()<.18)gore.part('chunk',...pt,(R()-.5)*8,2,(R()-.5)*8,NZ,2.5+R()*3,NZ)};
 // ---- you
 s.damage=(n,dx=0,dz=0)=>{if(s.dead||!s.on)return;s.hp-=n;s.last=performance.now();X.hud.hurt();play('hurt',Math.min(1,n/30));X.knock(dx,dz,n);if(s.hp<=0){s.hp=0;s.dead=true;s.spec=-1;s.body=[P.x,P.y,P.z];gore.splash(P.x,P.y+1.2,P.z,0,.6,0,NH,40,6);gore.stain(P.x,P.y,P.z,NH,1.3);for(let i=0;i<5;i++)gore.part('chunk',P.x,P.y+1.2,P.z,(R()-.5)*6,3,(R()-.5)*6,NH,1,NH);play('down',1);X.guns.set(null);document.exitPointerLock?.();X.hud.dead(true)}};
 s.rejoin=id=>{s.dead=false;s.hp=100;s.last=0;const p=id&&X.net.peers.get(id),t=p?[p.tx,p.ty,p.tz]:safeTown(),q=(t&&spot(...t,2,14))||t;P.x=q[0];P.y=q[1]+.1;P.z=q[2];P.vy=0;P.air=false;P.fly=P.swim=P.cave=false;for(const z of[...L])if(Math.hypot(z.x-P.x,z.z-P.z)<16){const g=spot(P.x,P.y,P.z,30,55);if(g){z.x=g[0];z.y=g[1];z.z=g[2]}}X.guns.set(s.w);X.hud.dead(false)};
 // an open patch of the capital, or just outside it when the middle is a hole
 function safeTown(){for(let i=0;i<60;i++){const a=R()*TAU,r=(WR.nuked()||s.phase>1?330:120)+R()*150,x=CX+Math.cos(a)*r,z=CZ+Math.sin(a)*r,y=hy(x,z);if(sea(x,z)>6&&!blocked(x,z,1)&&Math.abs(hy(x+2,z)-hy(x-2,z))<2.4&&!over(x,z))return[x,y,z]}return[CX,hy(CX,CZ),CZ]}
 s.safeTown=safeTown;
 s.weapon=n=>{const id=['ak','pump','gl'][n-1];if(!id||s.dead||!s.on)return;if(id!='ak'&&!s.un.has(id)){play('empty',.6);const u=UNLOCK.find(u=>u[1]==id);X.toast(`${u[2]}：${u[0]} 分解鎖`);return}s.w=id;X.guns.set(id)};
 // ---- stages
 function clearAll(){L.length=0;LY.length=0;Z.grid.clear();s.nades.length=0;NM.forEach(m=>m.visible=false);T1.show(false);ring.visible=false;boomEnd()}
 s.set=(v,ts)=>{const m=Math.floor(v/10),ph=Math.floor(v%10+1e-6),ex=Math.round((v%1)*100);if(!v||!ph){if(s.on){s.on=Z.on=false;s.phase=0;clearAll();X.end()}return}
  if(!s.on||m!=s.match){s.match=m;s.k=s.d=s.p=0;s.bp=0;s.ledger.clear();s.seenT=[0,0];s.un.clear();s.hp=100;s.dead=false;s.w='ak';s.shots=0;X.guns.big=false;X.guns.ammo={};clearAll();s.on=Z.on=true;X.begin();if(ph<4)X.guns.set('ak')}
  if(ph==s.phase&&s.t0==ts/1000)return;const old=s.phase;s.phase=ph;s.t0=ts/1000;s.asked=0;
  if(ph==1)X.banner('殭屍末日','它們從人群裡開始蔓延。撐下去，把它們全部清掉。');
  if(ph==2){s.players=Math.max(1,ex);s.bossMax=36000+22000*(s.players-1);L.length=0;T1.show(true);X.banner('巨屍甦醒','王都中央的地面正在裂開');play('roar',1)}
  if(ph==3){T1.show(since()<9);X.banner('核彈來襲','二十秒後落在王都中央，跑！');s.fell=0}
  if(ph==4){T1.show(false);if(!WR.nuked()){WR.nuke(CX,CZ);empty()}if(old&&old<4)X.results()}};
 const ask=(ph,ex=0)=>{if(s.asked==ph)return;s.asked=ph;X.net.change('z',s.match*10+ph+ex*.01)};
 s.start=()=>X.net.change('z',(1+Math.floor(R()*880))*10+1);s.stop=()=>X.net.change('z',0);
 const empty=()=>{for(const p of A())if(Math.hypot(p.x-CX,p.z-CZ)<640&&p.ct===undefined)p.gone2=1};
 // ---- the bomb
 const flash=document.getElementById('flash'),ball=new T.Mesh(new T.SphereGeometry(1,28,18),new T.MeshBasicMaterial({color:0xfff2c8,transparent:true,fog:false})),wave=new T.Mesh(new T.TorusGeometry(1,.05,8,64).rotateX(Math.PI/2),new T.MeshBasicMaterial({color:0xe8dcc8,transparent:true,opacity:.6,fog:false})),cap=new T.Mesh(into(new Buf(2400),()=>soft(()=>{blob(0xffffff,0,.1,0,.72,.9,3,3,.12);for(let i=0;i<34;i++){const a=i*2.4,r=i<13?.78:i<25?.5:.22,y=i<13?-.12:i<25?.36:.62;blob([0xb8b0a8,0xe6ddd2,0xfff6ea][i<13?i%2:i%3],Math.cos(a)*r,y+(i%3)*.06,Math.sin(a)*r,.3+(i%4)*.045,.95,i,3,.16)}})).geo(),new T.MeshBasicMaterial({color:0xd88a4a,vertexColors:true,transparent:true,fog:false})),stem=new T.Mesh(into(new Buf(9000),()=>soft(()=>{for(let i=0;i<44;i++){const y=i/44,a=i*2.4,r=.34+.5*(1-y)**5;blob([0xb8b0a8,0xd6cdc2,0xf4eadd][i%3],Math.cos(a)*r*.7,y,Math.sin(a)*r*.7,.3+.34*(1-y)**6,.2,i,3,.14)}})).geo(),new T.MeshBasicMaterial({color:0x9a7258,vertexColors:true,transparent:true,fog:false})),bombM=new T.Mesh(new T.CapsuleGeometry(2.4,9,4,10),new T.MeshStandardMaterial({color:0x33383c,metalness:.5,roughness:.4}));for(const m of[ball,wave,cap,stem,bombM]){m.visible=false;m.frustumCulled=false;S.add(m)}
 const boomEnd=()=>{for(const m of[ball,wave,cap,stem,bombM])m.visible=false;flash.style.opacity=0;s.blast=null};
 const ring=new T.Mesh(new T.RingGeometry(.86,1,48).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xff3a20,transparent:true,opacity:.8,depthTest:false,side:2}));ring.visible=false;ring.renderOrder=8;S.add(ring);let ringT=0;
 function bomb(d){const t=since(),y0=hy(CX,CZ);if(t<9){T1.tick(s.deadT??60,d,()=>{},()=>[CX,CZ],Math.min(1,(t/3.4)**2));if(t>2.4&&!s.fell){s.fell=1;play('step',1);X.shake(2);for(let i=0;i<26;i++)gore.puff(T1.x+(R()-.5)*120,hy(T1.x,T1.z)+4,T1.z+(R()-.5)*120,0x8d8272,14+R()*12,1,1,.5,3.4);WR.smash(T1.x,T1.z,54,-99,400)}}else if(T1.on)T1.show(false);
  X.hud.count(t<20?Math.ceil(20-t):null);if(t<20&&Math.floor(t/4.6)!=s.sir){s.sir=Math.floor(t/4.6);play('siren',1)}if(t>16.4&&t<20){if(!s.whi){s.whi=1;play('fall',1)}bombM.visible=true;bombM.position.set(CX,y0+ (20-t)/3.6*900,CZ);bombM.rotation.set(0,t,0)}else bombM.visible=false;
  if(t>=20&&!s.blast){s.blast=1;s.sir=s.whi=undefined;const D=Math.hypot(P.x-CX,P.z-CZ);flash.style.opacity=t<24?1:0;WR.nuke(CX,CZ);empty();if(t<30){play('nuke',1);if(D<560&&!P.ug)s.damage(999);X.shake(4)}for(const p of LY)p.age=99}
  if(t>=20&&t<46){const u=t-20,k=Math.max(0,1-u/22);flash.style.opacity=Math.max(0,1-Math.max(0,u-.5)/2.6);ball.visible=u<7;ball.position.set(CX,y0+30+u*18,CZ);ball.scale.setScalar(60+130*(1-Math.exp(-u*1.6)));ball.material.opacity=Math.max(0,1-u/7);wave.visible=u<7;wave.position.set(CX,y0+18,CZ);wave.scale.set(80+u*330,90,80+u*330);wave.material.opacity=.6*Math.max(0,1-u/7);cap.visible=stem.visible=true;const h=150+330*(1-Math.exp(-u*.22));cap.position.set(CX,y0+h,CZ);cap.rotation.y=u*.03;cap.scale.set(150+70*(1-Math.exp(-u*.3)),118,150+70*(1-Math.exp(-u*.3)));stem.position.set(CX,y0-10,CZ);stem.scale.set(74,h,74);cap.material.color.setHSL(.06,.5*k+.08,.16+.42*k);stem.material.color.setHSL(.06,.35*k+.06,.14+.3*k);cap.material.opacity=stem.material.opacity=Math.min(1,u*2)*Math.min(1,(26-u)/9);if(u<9)X.shake(.5*(1-u/9))}
  if(t>46){boomEnd();ask(4)}}
 // ---- every frame
 let scan=0,step=0;s.tick=(d,rd)=>{gore.tick(d);if(!s.on)return;const t=since();totals();
  // breath comes back when nothing has hit you for a while
  if(!s.dead&&s.hp<100&&performance.now()-s.last>4200)s.hp=Math.min(100,s.hp+rd*30);if(!s.dead&&s.hp<38&&(s.hb=(s.hb||0)-rd)<0){s.hb=.95;play('heart',.8)}
  for(let i=LY.length;i--;){const b=LY[i];b.age+=d;b.lie+=d;if(b.turnIn&&b.age>b.turnIn){LY.splice(i,1);if(s.phase==1&&left()>L.length){const z=make({hat:b.hat,c:b.c,s:b.s/(b.kid?1:1),mask:b.mask});z.x=b.x;z.y=b.y;z.z=b.z;z.a=b.a;L.push(z);at('groan',Math.sqrt(b.D||1e4),40)}continue}if(b.age>30)LY.splice(i,1)}
  for(let i=s.nades.length;i--;){const g=s.nades[i],n=4;let hit=false;for(let j=0;j<n&&!hit;j++){g.vy-=20*d/n;const ox=g.x,oy=g.y,oz=g.z;g.x+=g.vx*d/n;g.y+=g.vy*d/n;g.z+=g.vz*d/n;g.t+=d/n;if(rayHit(ox,oy,oz,(g.x-ox)/(46*d/n+1e-6),(g.y-oy)/(46*d/n+1e-6),(g.z-oz)/(46*d/n+1e-6),.31)<.31||g.y<hy(g.x,g.z)+.1||push({x:g.x,z:g.z},.12,g.y-.65,.8)||L.some(p=>Math.hypot(p.x-g.x,p.z-g.z)<.7*p.s&&g.y>p.y&&g.y<p.y+1.9*p.s)||T1.on&&T1.caps.some(([a,b,r])=>raySeg([g.x,g.y,g.z],[0,1,0],[a.x,a.y,a.z],[b.x,b.y,b.z]).every((v,q)=>q?v<.6:v<r)))hit=true}if(R()<.7)gore.puff(g.x,g.y,g.z,0xb0a898,.16,1,1,.4,.6);if(hit||g.t>6){boom(g.x,g.y,g.z,g.dm);s.nades.splice(i,1)}}NM.forEach((m,i)=>{const g=s.nades[i];m.visible=!!g;if(g)m.position.set(g.x,g.y,g.z)});
  if(ringT>0){ringT-=d;ring.visible=ringT>0&&(ringT*5%1>.3);}else ring.visible=false;
  if(s.phase==1){horde(d,t);if(quota()>=TOTAL&&totals()[0]>=TOTAL)ask(2,Math.min(20,1+X.net.peers.size))}
  else if(s.phase==2){T1.tick(t,d,(k,x,z)=>{const D=Math.hypot(x-P.x,z-P.z);if(k=='warn'){ring.position.set(x,hy(x,z)+.6,z);ring.scale.setScalar(27);ringT=2.8;at('roar',D,520,.8);return}const sl=k=='slam';at('step',D,560,1);X.shake(Math.max(0,(sl?2.6:1.5)*(1-D/240)));for(let i=0;i<(small?6:16);i++){const a=R()*TAU,r=(sl?26:21)*(.5+R()*.8);gore.puff(x+Math.cos(a)*r,hy(x,z)+2,z+Math.sin(a)*r,0x9a8e7a,6+R()*7,1,.6,.7,2.2)}const h=WR.smash(x,z,sl?28:22,-99,sl?84:116);for(let i=0;i<Math.min(16,4+h);i++)gore.part(R()<.75?'rock':'beam',x+(R()-.5)*24,hy(x,z)+6+R()*22,z+(R()-.5)*24,(R()-.5)*34,8+R()*20,(R()-.5)*34,[0x8d877b,0x75716a,0x9d978a][i%3],1+R()*1.7,0,1);if(D<(sl?28:20)&&P.y<hy(P.x,P.z)+30)s.damage(sl?88:70,(P.x-x)/(D||1),(P.z-z)/(D||1));else if(D<56)s.damage(16,(P.x-x)/D,(P.z-z)/D);for(const p of near())if(p.shown&&!p.lie&&!p.zed&&Math.hypot(p.x-x,p.z-z)<22)killNpc(p,[0,1,0],true)},(x,z)=>{let b=null,bd=1e9;for(const q of[...(s.dead?[]:[[P.x,P.z]]),...[...X.net.peers.values()].filter(p=>p.g?.[6]).map(p=>[p.x,p.z])]){const D=Math.hypot(q[0]-x,q[1]-z);if(D<bd){bd=D;b=q}}return b||[x+40,z]});
   // towers it wades through lose their upper floors
   if((step-=d)<0&&t>7){step=.7;const h=WR.smash(T1.x,T1.z,38,T1.y-34,T1.y+172);if(h>0){at('boom',Math.hypot(T1.x-P.x,T1.z-P.z),420,.8);for(let i=0;i<9;i++)gore.part('rock',T1.x+(R()-.5)*50,T1.y+R()*50,T1.z+(R()-.5)*50,(R()-.5)*26,R()*10,(R()-.5)*26,0x8d877b,1.5+R()*2.4,0,1)}}
   if(t<7){X.shake(.7);if(R()<d*16)gore.puff(CX+(R()-.5)*90,hy(CX,CZ)+3,CZ+(R()-.5)*90,0x8d8272,9+R()*9,1,1,1,2.6);if(!s.rose&&t>1){s.rose=1;WR.smash(...pathStart(),34,-99,130)}}else s.rose=0;
   if(s.boss()<=0&&t>4){s.deadT=t;ask(3)}}
  else if(s.phase==3)bomb(d)};
 const pathStart=()=>[T1.x||CX,T1.z||CZ];
 function horde(d,t){const lf=left(),N=near();Z.grid.clear();for(const z of L){const k=Math.floor(z.x/16)*8192+Math.floor(z.z/16),q=Z.grid.get(k);q?q.push(z):Z.grid.set(k,[z])}
  // others are thinning them out too: let the farthest go
  if(L.length>lf&&!s.spreading()){let b=null,bd=0;for(const z of L){const D=z.D??1e9;if(D>bd){bd=D;b=z}}if(b&&(bd>3600||s.phase!=1))L.splice(L.indexOf(b),1);else if(b&&L.length>lf+3)kill2(b)}
  // the first of them, and anyone missing from the count, come out of the crowd; when the crowd runs dry, out of the ground
  if((scan-=d)<0){scan=.5;const turning=LY.reduce((a,b)=>a+(b.turnIn?1:0),0);let need=lf-L.length-turning,cnt=Math.min(need,t<3?14:s.spreading()?3:8);if(cnt>0){const C=N.filter(p=>p.shown&&!p.zed&&!p.lie&&!p.inn&&p.D>900&&p.D<44000&&p.ct===undefined);const F=C.length<cnt?A().filter(p=>!p.gone2&&p.ct===undefined&&(p.x-P.x)**2+(p.z-P.z)**2<9e5&&(p.x-P.x)**2+(p.z-P.z)**2>2500):[];while(cnt-->0){const from=C.length?C:F;if(from.length&&(s.spreading()||R()<.6)){const i=R()*from.length|0,p=from.splice(i,1)[0];if(p.y===null||p.y===undefined)p.y=hy(p.x,p.z);const z=turn(p);if(p.D<6400){at('groan',Math.sqrt(p.D),70);gore.splash(z.x,z.y+1.4,z.z,0,.4,0,NH,8,3)}}else{const q=spot(P.x,P.y,P.z,45,130);if(!q)continue;const z=make({hat:[35,36,30,31][R()*4|0],c:[0x5a4a3c,0x4a5058,0x6a3f38,0x54603f][R()*4|0]});[z.x,z.y,z.z]=q;L.push(z);if(Math.hypot(z.x-P.x,z.z-P.z)<90)gore.puff(z.x,z.y+.3,z.z,0x6a5a44,1.2,4,1,.6,1)}}}}
  const alive=!s.dead,PL=[...X.net.peers.values()].filter(p=>p.g?.[6]&&p.x!==undefined&&p.x<15000);let bites=0;
  for(const z of L){z.cool-=d;const dx0=z.x-P.x,dz0=z.z-P.z,DP=Math.hypot(dx0,dz0);z.D=dx0*dx0+dz0*dz0;const close=DP<130;
   if((z.w-=d)<0){z.w=.35+R()*.4;let b=null,bd=1e9;if(close||DP<220){for(const p of N){if(!p.shown||p.zed||p.lie||p.gone2)continue;const D=Math.hypot(p.x-z.x,p.z-z.z)+Math.abs((p.Y??z.y)-z.y)*3;if(D<34&&D<bd){bd=D;b=p}}}
     // the living nearby come first, but someone standing right in front of them will do
     if(alive&&DP<Math.min(bd*.8,9)&&Math.abs(P.y-z.y)<3)b=null;z.tg=b;if(!b){let q=alive?[P.x,P.y,P.z,DP]:null;for(const p of PL){const D=Math.hypot(p.x-z.x,p.z-z.z);if(!q||D<q[3]-6)q=[p.x,p.y,p.z,D,1]}z.q=q}}
   const g=z.tg&&!z.tg.gone2?[z.tg.x,z.tg.Y??z.y,z.tg.z]:z.q&&!z.q[4]&&alive?[P.x,P.y,P.z]:z.q;if(!g){z.act=z.mask&3?23:22;continue}const dx=g[0]-z.x,dz=g[2]-z.z,D=Math.hypot(dx,dz)||1,crawl=!!(z.mask&3),reach=.95+.25*z.s;let v=z.v*(close?1:2.4);if(DP>320)v=16;
   if(D<reach&&Math.abs(g[1]-z.y)<1.9){v=0;z.act=crawl?23:26;z.a=Math.atan2(dz,dx);if(z.cool<=0){z.cool=z.k==2?1.4:.95;if(z.tg){const p=z.tg;at('bite',DP,45);p.pn=1;p.hp=(p.hp??70)-(z.k==2?70:36);gore.splash(p.x,(p.Y??0)+1.3,p.z,0,.4,0,NH,7,3);if(p.hp<=0){p.gone2=1;p.Y=p.Y??z.y;const tn=LY.reduce((a,b)=>a+(b.turnIn?1:0),0);lie({...p,y:p.Y,mask:0,zed:0},dx/D,dz/D,{zed:0,turn:left()>L.length+tn?2.2+R()*2:0});gore.stain(p.x,p.Y,p.z,NH,.8);at('scream',DP,60);z.tg=null}}else if(!z.q[4]){play('bite',.9);s.damage(z.k==2?38:z.k==1?16:20,dx/D*.5,dz/D*.5)}}}
   else z.act=crawl?23:22;
   if(v&&!still){let a=Math.atan2(dz,dx);if(z.det>0){z.det-=d;a+=z.dir*1.25}let e=a-z.a;e=Math.atan2(Math.sin(e),Math.cos(e));z.a+=e*Math.min(1,d*7);let nx=z.x+Math.cos(z.a)*v*d,nz=z.z+Math.sin(z.a)*v*d;
     if(close){const c=Z.grid.get(Math.floor(z.x/16)*8192+Math.floor(z.z/16));if(c)for(let i=0;i<Math.min(c.length,14);i++){const o=c[(i+(z.h*50|0))%c.length];if(o==z)continue;const ox=nx-o.x,oz=nz-o.z,q=ox*ox+oz*oz,m=.42*(z.s+o.s);if(q<m*m&&q>1e-5){const l=Math.sqrt(q),f=(m-l)*.4;nx+=ox/l*f;nz+=oz/l*f}}const q={x:nx+(z.kx||0)*d*6,z:nz+(z.kz||0)*d*6};push(q,.34*z.s,z.y,1.6*z.s);z.x=q.x;z.z=q.z;const y=ground(z.x,z.z,z.y+.3);z.y=y<z.y-.1?Math.max(y,z.y-d*Math.min(16,4+(z.y-y)*3)):y}
     else if(!over(nx,nz)){z.x=nx;z.z=nz;z.y=Math.max(-1.35,hy(nx,nz))}
     z.kx=(z.kx||0)*Math.exp(-d*6);z.kz=(z.kz||0)*Math.exp(-d*6);
     // no headway: try round the side, then turn up somewhere nearer
     if((z.sw-=d)<0){z.sw=2;const go=Math.hypot(z.x-z.sx,z.z-z.sz);z.sx=z.x;z.sz=z.z;const lvl=D<6&&Math.abs(g[1]-z.y)>2.2;if((go<v*.55||lvl)&&D>reach){z.st++;z.det=1+R()*.8;z.dir=R()<.5?-1:1;if(z.st>(lvl?1:2)){const q=spot(g[0],g[1],g[2],lvl?5:12,lvl?16:30);if(q){[z.x,z.y,z.z]=q;z.st=0;z.det=0;z.tele=(z.tele||0)+1}}}else z.st=Math.max(0,z.st-1);if(DP>420&&!z.tg&&R()<.5){const q=spot(P.x,P.y,P.z,90,190);if(q&&alive)[z.x,z.y,z.z]=q}}}
   if(close&&R()<d*.05)at('groan',DP,50,.9)}}
 const kill2=z=>{const i=L.indexOf(z);if(i>=0){L.splice(i,1);lie(z,1,0)}};
 s.T1=T1;s.L=L;s.kill=kill;return s}
