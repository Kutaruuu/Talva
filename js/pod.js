// 返航艙: the way home from the bottom of 深度七. Step in and it goes up with everyone who is down there; only then does the mine fill again.
import * as T from 'three';
import {Buf,intoHard,into,soft,box,cyl,tube,blob,lamps} from './core.js';
import {MINE,RM,sdf,caveFloor} from './mine.js';
import {play} from './sfx.js';
export const RIDE=4.6;const R=Math.random;
// the flattest open patch in the last chamber
export function site(){const q=RM[26],B=MINE.base+q[4];let b=null,bs=-1e9;for(let r=0;r<q[2]*.8;r+=2.5)for(let a=0;a<Math.max(1,r*2);a++){const t=a/Math.max(1,r*2)*6.283,x=MINE.x+q[0]+Math.cos(t)*r,z=MINE.z+q[1]+Math.sin(t)*r;if(sdf(x,B+6,z)>-3)continue;const y=caveFloor(x,B+6,z);let lo=y,hi=y,ok=true,open=0;for(let i=0;i<12&&ok;i++){const c=Math.cos(i*.5236),s=Math.sin(i*.5236);if(sdf(x+c*4.4,y+2.2,z+s*4.4)>-.6){ok=false;break}const f=caveFloor(x+c*3.2,y+3,z+s*3.2);lo=Math.min(lo,f);hi=Math.max(hi,f);open+=Math.min(6,-sdf(x+c*8,y+3,z+s*8))}if(!ok||sdf(x,y+11,z)>-1)continue;const v=open*.12-(hi-lo)*9-r*.05;if(v>bs){bs=v;b=[x,hi+.02,z,Math.atan2(MINE.z+q[1]-z,MINE.x+q[0]-x)]}}return b||[MINE.x+q[0],B,MINE.z+q[1],0]}
export function makePod(S,at,X){const[x,y,z,a0]=at,IR=0x4a4642,DK=0x2c2a2a,CO=0xb06a3c,BR=0xc49a48,TQ=0x59d8c8,WM=0xffc870,A=a0,p=(a,r)=>[x+Math.cos(A+a)*r,z+Math.sin(A+a)*r],
 // eight sides; the first one, facing the open cave, is the doorway
 seg=(c,i,r,t,w,h,d,m=0,tx=1)=>{const a=i*.7854,q=p(a,r);box(c,q[0],y+t,q[1],w,h,d,-(A+a)+1.5708,m,tx,1)};
 const g=intoHard(new Buf(6000),()=>{cyl(DK,x,y-.9,z,3.5,3.5,1.18,16,0);for(let i=0;i<8;i++){if(i)seg(IR,i,3.1,.28,2.62,3.5,.42);seg(CO,i,3.12,3.78,2.75,.5,.5);seg(IR,i,2.75,4.28,2.4,1.5,.4,0)}
  soft(()=>{for(let i=0;i<8;i++){const a=i*.7854+.3927,q=p(a,3.42);tube(BR,[[q[0],y+.1,q[1]],[q[0],y+4.3,q[1]]],.17,.15,6,3);const k=p(a,2.7);tube(BR,[[q[0],y+4.3,q[1]],[k[0],y+5.9,k[1]]],.15,.12,6,3);if(i){seg(BR,i,3.33,.55,2.2,.14,.06,3);seg(BR,i,3.33,3.3,2.2,.14,.06,3);for(const s of[-.75,.75]){const b=p(i*.7854,3.36);blob(BR,b[0]-Math.sin(A+i*.7854)*s,y+2.95,b[1]+Math.cos(A+i*.7854)*s,.09,1,1,3)}}}
   // roof like a miner's lamp, a wide screw on top to bore through whatever is above
   cyl(CO,x,y+5.7,z,2.75,1.7,1,16,3);cyl(DK,x,y+6.7,z,1.75,1.6,.5,14,3);cyl(0x8d9698,x,y+7.2,z,1.55,.1,3.6,9,3);for(let i=0;i<26;i++){const t=i/26,a=i*.62,r=1.5*(1-t)+.12;tube(0xc8d0d2,[[x+Math.cos(a)*r,y+7.2+t*3.6,z+Math.sin(a)*r],[x+Math.cos(a+.62)*(r-.05),y+7.34+t*3.6,z+Math.sin(a+.62)*(r-.05)]],.16*(1-t)+.04,.16*(1-t)+.03,4,3)}
   // four boilers with their pipes, and splayed feet
   for(let i=0;i<4;i++){const a=i*1.5708+.7854,q=p(a,4.02);cyl(CO,q[0],y+.7,q[1],.62,.62,2.5,10,3);blob(CO,q[0],y+3.2,q[1],.62,.8,2,3);for(const t of[1,2.7])cyl(DK,q[0],y+t,q[1],.67,.67,.14,10,3);cyl(DK,q[0],y+.1,q[1],.62,.34,.62,10,3);const k=p(a,2.6),m=p(a,3.9);tube(BR,[[q[0],y+3.6,q[1]],[m[0],y+4.6,m[1]],[k[0],y+5,k[1]]],.12,.12,6,3);for(const s of[-.28,.28]){const f=p(a+s,3.3),e=p(a+s*1.25,5.1);tube(DK,[[f[0],y+1.4,f[1]],[e[0],y+.5,e[1]],[e[0],y-.9,e[1]]],.17,.13,5,3)}}
   // inside: rails to hold on to, a lever, benches
   for(const i of[2,3,4,5,6]){const q=p(i*.7854-.3,2.62),k=p(i*.7854+.3,2.62);tube(BR,[[q[0],y+1.5,q[1]],[k[0],y+1.5,k[1]]],.05,.05,5,3)}const l=p(3.1416,2.4);tube(DK,[[l[0],y+.3,l[1]],[l[0],y+1.3,l[1]]],.14,.1,6,3);tube(BR,[[l[0],y+1.3,l[1]],[l[0]+Math.cos(A)*.3,y+1.75,l[1]+Math.sin(A)*.3]],.05,.05,5,3);for(const s of[-1,1])for(const t of[0,1]){const q=p(0,3.7+t*.8);box(BR,q[0]-Math.sin(A)*s*1.25,y-.1-t*.35,q[1]+Math.cos(A)*s*1.25,.16,.5,.8,-A+1.5708,3)}})});
 // a short ramp, so that nobody has to jump
 const rm=intoHard(new Buf(200),()=>{for(let i=0;i<3;i++){const q=p(0,3.75+i*.62);box(DK,q[0],y-.8,q[1],2.4,1.08-i*.3+(i?-.02:0),.7,-A+1.5708,0)}});
 const std=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.6,metalness:.2,emissive:0x5a4028,emissiveIntensity:.55}),glo=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false}),gr=new T.Group();gr.name='cave';S.add(gr);
 const body=new T.Mesh(g.geo(),std),steps=new T.Mesh(rm.geo(),std),lights=new T.Mesh(into(new Buf(900),()=>soft(()=>{for(let i=1;i<8;i++){const a=i*.7854;for(const r of[3.34,2.86]){const q=p(a,r);box(WM,q[0],y+1.75,q[1],1.1,.95,.05,-(A+a)+1.5708,3);}for(const s of[-1,0,1]){const q=p(a,3.36);box(DK,q[0]-Math.sin(A+a)*s*.36,y+1.7,q[1]+Math.cos(A+a)*s*.36,.07,1.05,.05,-(A+a)+1.5708,3)}const k=p(a,2.97);box(TQ,k[0],y+4.85,k[1],.55,.55,.06,-(A+a)+1.5708,3)}const d=p(0,3.4);box(TQ,d[0],y+3.92,d[1],1.7,.2,.06,-A+1.5708,3);cyl(WM,x,y+4.1,z,.35,.35,.12,10,3)})).geo(),glo),
 door=new T.Mesh(into(new Buf(300),()=>soft(()=>{const q=p(0,3.1);box(IR,q[0],y+.28,q[1],2.5,3.5,.3,-A+1.5708,3);const k=p(0,3.28);for(const t of[.7,1.9,3.1])box(CO,k[0],y+t,k[1],2.4,.2,.08,-A+1.5708,3)})).geo(),std),
 beam=new T.Mesh(new T.CylinderGeometry(.5,1.3,46,12,1,true).translate(0,23,0),new T.MeshBasicMaterial({color:0x59d8c8,transparent:true,opacity:.16,blending:T.AdditiveBlending,depthWrite:false,side:2,fog:false})),fire=new T.PointLight(0xffb060,0,34,1.2);
 beam.position.set(x,y+10.5,z);fire.position.set(x,y+2.4,z);gr.add(body,lights,door,beam,steps,fire);for(const m of[body,lights,door])m.frustumCulled=false;door.visible=false;const mv=[body,lights,door];
 const s={at,done:null,riding:false,t:0,start:null,h:0,run:()=>s.done||0};
 const inside=q=>Math.hypot(q.x-x,q.z-z)<2.55&&q.y>y-1&&q.y<y+4;s.inside=inside;
 const wait=()=>{const[v,ts]=X.net.world.d,run=Math.floor(v/10);return ts&&run>s.done?{run,T:(Date.now()-ts)/1000,D:v%10?30:6,code:v%10}:null};s.wait=wait;
 // height of the pod t seconds after it lets go
 const climb=t=>t<0?0:.4*t+5.6*t*t;let said=0,k0=0;
 s.tick=(d,P,cam)=>{const V=X.net.world.d;if(s.done===null)s.done=V[1]?Math.floor(V[0]/10)-((Date.now()-V[1])/1000<(V[0]%10?30:6)+RIDE?1:0):0;
  const cave=P.cave&&!P.ug,D=Math.hypot(cam.x-x,cam.y-y,cam.z-z);gr.visible=cave&&D<230||s.riding;if(cave&&s.start===null){s.start=Date.now();k0=X.kills();s.o0=X.ore()}
  let w=wait();if(!w){if(cave&&!P.fly&&!X.busy()&&inside(P)&&!s.riding){X.net.change('d',(s.done+1)*10+(X.mates().length?1:0));play('slap',1)}}
  w=wait();const u=w?w.T-w.D:-1e9;beam.visible=!w;beam.material.opacity=.13+.05*Math.sin(performance.now()/500);
  if(w&&u<0){if(cave){X.count(Math.ceil(-u));if(said!=w.run*10+w.code){said=w.run*10+w.code;X.toast(w.code?'返航艙已啟動，30 秒後帶所有人離開礦坑':'艙門即將關閉，準備返航');play('charge',.7)}
     // nobody has to wait once everyone is in
     if(w.code&&u<-6&&inside(P)){const M=X.mates();if(M.every(inside)&&M.every(q=>q.id>X.net.me.id))X.net.change('d',w.run*10)}
     if(R()<d*(8-Math.min(6,-u))*5){const a=R()*6.28;X.gore.puff(x+Math.cos(a)*4.4,y+.2,z+Math.sin(a)*4.4,0xb8a890,.8,1,1.3,.6,1.2)}if(D<40)X.shake(.12+Math.max(0,.5-(-u)*.08));if((s.h-=d)<0){s.h=.9;play('step',D<40?.25:.08)}}
   door.visible=u>-1.4}
  if(w&&u>=0&&!s.riding&&u<RIDE&&cave&&!X.busy()){s.riding=true;s.ox=inside(P)?P.x-x:(R()-.5)*2;s.oz=inside(P)?P.z-z:(R()-.5)*2;s.oy=y+.3;play('boom',.8);play('whoosh',1);X.shake(1.6)}
  const up=w&&u>=0||s.riding?climb(s.riding?s.t:u):0;for(const m of mv)m.position.y=up;fire.position.y=y+2.4+up;fire.intensity=gr.visible?9+(up?R()*3:0):0;door.visible=w?u>-1.4:s.riding;
  if(w&&u>=0&&cave&&up<60)for(let i=0;i<3;i++){const a=R()*6.28,r=4*R();X.gore.jet(x+Math.cos(a)*r,y+up-.4,z+Math.sin(a)*r,(R()-.5)*6,-16-R()*10,(R()-.5)*6,0xffa030,.8+R()*.7,.4+R()*.3)}
  // it is gone, and with it the last witness: the nests fill again
  if(w&&u>=RIDE&&!s.riding)s.over(w.run);if(!w&&!cave&&!s.riding&&s.cn){}
  if(s.cn&&!(w&&u<0&&cave)){X.count(null);s.cn=false}if(w&&u<0&&cave)s.cn=true};
 s.over=run=>{if(s.done===run)return;s.done=run;X.refill()};
 s.carry=(d,P)=>{s.t+=d;const h=climb(s.t);P.x=x+s.ox;P.z=z+s.oz;P.y=s.oy+h;P.vy=0;P.air=P.fly=false;P.cave=true;X.shake(.5+Math.min(1,s.t*.25));if((s.h-=d)<0){s.h=.32;play('crash',.22+R()*.12)}if(R()<d*14)X.gore.part('rock',x+(R()-.5)*3,y+h+9,z+(R()-.5)*3,(R()-.5)*4,-2,(R()-.5)*4,0x6a6058,.3+R()*.4);X.fade(Math.max(0,(s.t-RIDE+1.1)/1));
  if(s.t<RIDE)return;s.riding=false;s.t=0;const w=wait();const st={k:X.kills()-k0,o:X.ore()-s.o0,t:Math.max(1,Math.round((Date.now()-s.start)/60000))};s.start=null;s.over(w?w.run:s.done);X.arrive(st)};
 return s}
