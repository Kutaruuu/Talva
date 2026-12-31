// What the players in the same world tell each other beyond where they stand: the 凱門 they fight together, their shots, and who hit whom.
// Every creature belongs to whoever stands closest to it: that player's page moves it and is the one it goes for; the others watch it move.
// Wounds are kept as each player's own running total, so nobody has to be in charge and a lost message does no harm.
import {MINE,caveFloor,sdf,under} from './mine.js';
import {glob} from './brood.js';
import {raySeg} from './hunt.js';
const now=()=>performance.now();
export function coop(net,P,LISTS,X){const L=LISTS.flat();L.forEach((p,i)=>{p.i=i;p.life=0});
 const c={L,shots:0,pitch:()=>P.pitch,ko:[0,0,''],by:''},deep=q=>q.x!==undefined&&q.x<15000&&q.y<MINE.y-9&&under(q.x,q.y,q.z),here=()=>[...net.peers.values()].filter(deep),dirty=new Map(),epoch=()=>(net.world.r[0]+net.world.n[0]*7+X.run()*13)%9973;let mates=[],mt=0,rot=0,out=[],hs=0,fxs=[],fs9=0;
 c.mates=()=>mates;
 // ---- creatures
 const dist=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y,p.z-q.z);
 c.mine=p=>{if(!mates.length)return true;const me=P.fly||!P.cave?1e6:dist(p,P);for(const q of mates){if(q.s==2)continue;if(me>=dist(p,q)+(net.me.id<q.id?3:-3))return false}return true};
 // true when somebody else moves this one
 c.puppet=(p,d,s)=>{const n=p.net;if(!n||now()-n.at>1500||c.mine(p)){p.rem=0;return false}p.rem=1;const k=Math.min(1,d*7),dx=n.x-p.x,dz=n.z-p.z,D=Math.hypot(dx,dz);if(D>14){p.x=n.x;p.z=n.z;p.y=n.y}else{p.x+=dx*k;p.z+=dz*k}const e=Math.atan2(Math.sin(n.a-p.a),Math.cos(n.a-p.a));p.a+=e*k;p.y+=(caveFloor(p.x,p.y+3,p.z)-p.y)*Math.min(1,d*10);p.lift=(p.lift||0)+(n.l-(p.lift||0))*k;p.act=D>.12||s.fly?1:0;p.v=Math.min(7,D*7)/(p.s>2?2.6:1);p.Y=p.y;p.sink=-(p.lift||0);p.hunt=n.h;return true};
 c.touch=p=>{if(p.i!==undefined)dirty.set(p.i,now())};
 c.shot2=(p,h,arc)=>{p.ev=((p.ev||0)+1)%10;p.ek=arc?2:1};
 function hear(q,o){if(o.v!==epoch())return;
  for(const[i,x,y,z,a,l,mask,ev]of o.m||[]){const p=L[i];if(!p||p.dead>0)continue;p.net={x:MINE.x+x/10,y:MINE.y+y/2,z:MINE.z+z/10,a:a/10,l:l/10,h:ev>=100?1:0,at:now()};if(p.rem)p.mask|=mask&63;const e=ev%100;if(p.le===undefined)p.le=e;if(e!=p.le){p.le=e;if(p.rem&&e%10)glob(p,e%10==2?2.2*p.s:.5,q,e%10==2?13:19,e%10==2,.4)}}
  for(const[i,life,n]of o.i||[]){const p=L[i];if(!p||life<p.life)continue;if(life>p.life){X.revive(p);p.life=life}if(p.dead>0)continue;if(n<0){X.fall(p,dist(p,P)>70);continue}const was=p.pd?.[q.id]||0;if(n>was){(p.pd??={})[q.id]=n;X.wound(p,n-was)}}}
 // ---- the wire: everything is checked before use
 const num=(v,m)=>typeof v=='number'&&isFinite(v)&&Math.abs(v)<m,arr=(a,n,k,m)=>Array.isArray(a)&&a.length<=n&&a.every(q=>Array.isArray(q)&&q.length==k&&q.every(v=>num(v,m)));
 net.me.hear=(q,o)=>{if(arr(o.m||[],16,8,1e5)&&arr(o.i||[],14,3,1e7)&&num(o.v,1e4))hear(q,o);if(Array.isArray(o.o)&&o.o.length==2&&num(o.o[0],1e4)&&num(o.o[1],2)){q.o=o.o}
  if(Array.isArray(o.e)&&o.e.length<=6)for(const h of o.e){if(!Array.isArray(h)||h.length!=5||!num(h[1],1e9)||!num(h[2],1e3)||!num(h[3],2)||!num(h[4],2))continue;const old=q.hs??h[1]-1;if(h[1]<=old)continue;q.hs=h[1];if(h[0]===net.me.id&&net.world.f[0]>0)X.hit(Math.max(0,Math.min(880,h[2])),h[3],h[4],q)}
  // what magic does to somebody besides hurting: 1 held up, 2 let go, 3 thrown, 4 confused, 5 chilled
  if(Array.isArray(o.k)&&o.k.length<=6)for(const h of o.k){if(!Array.isArray(h)||h.length!=6||!num(h[1],1e9)||!num(h[2],9)||!num(h[3],60)||!num(h[4],40)||!num(h[5],40))continue;const old=q.ks??h[1]-1;if(h[1]<=old)continue;q.ks=h[1];if(h[0]===net.me.id&&net.world.f[0]>0)X.magic(h[2],h[3],h[4],h[5],q)}
  // words: repeated for a moment so that none gets lost, shown once, and never more than a handful at a time from one person
  if(Array.isArray(o.t)&&o.t.length==2&&num(o.t[0],1e14)&&typeof o.t[1]=='string'&&o.t[0]>(q.ts||0)){q.ts=o.t[0];const s=net.clean(o.t[1],100),t=now();q.tw=(q.tw||[]).filter(a=>t-a<8000);if(s&&q.tw.length<6){q.tw.push(t);X.chat(q,s)}}
  if(Array.isArray(o.u)&&o.u.length==3&&num(o.u[0],1e4)&&num(o.u[1],4)){if(q.ko===undefined)q.ko=o.u[0]<2?0:o.u[0];if(o.u[0]!=q.ko){q.ko=o.u[0];X.down(q,o.u[1],o.u[2]===net.me.id?net.me.name:net.peers.get(o.u[2])?.name||'')}}};
 net.me.ex=()=>{const o={},t=now();if(c.word&&t<c.word[2])o.t=c.word.slice(0,2);if(c.shots)o.o=[c.shots%1000,+P.pitch.toFixed(2)];if(c.ko[0])o.u=c.ko;out=out.filter(h=>t-h[5]<1600);if(out.length)o.e=out.slice(-5).map(h=>h.slice(0,5));fxs=fxs.filter(h=>t-h[6]<900);if(fxs.length)o.k=fxs.slice(-6).map(h=>h.slice(0,6));
  if(P.cave&&mates.length){o.v=epoch();const C=L.filter(p=>!(p.dead>0)&&!p.rem&&dist(p,P)<62&&c.mine(p)).sort((a,b)=>(b.hunt||0)-(a.hunt||0)||a.i-b.i),N=11,S0=C.length>N?rot%C.length:0,M=[];for(let k=0;k<Math.min(N,C.length);k++){const p=k<5?C[k]:C[(S0+k)%C.length];if(!M.includes(p))M.push(p)}rot+=6;if(M.length)o.m=M.map(p=>[p.i,Math.round((p.x-MINE.x)*10),Math.round((p.y-MINE.y)*2),Math.round((p.z-MINE.z)*10),Math.round(Math.atan2(Math.sin(p.a),Math.cos(p.a))*10),Math.round((p.lift||0)*10),p.mask||0,(p.hunt?100:0)+(p.ev||0)*10+(p.ek||0)]);
   // wounds and deaths: the fresh ones first, then everything that is not as it was, in turns
   const F=[...dirty].filter(([,a])=>t-a<2500).map(q=>q[0]),old=[...dirty.keys()].filter(i=>!F.includes(i)),I=F.slice(-7);for(let k=0;k<Math.min(6,old.length);k++)I.push(old[(rot+k)%old.length]);if(I.length)o.i=[...new Set(I)].map(i=>{const p=L[i];return[i,p.life,p.dead>0?-1:Math.ceil(p.dm||0)]})}
  return o};
 c.talk=s=>{c.word=[Date.now(),s,now()+2200];c.busy=now()+2200};
 c.revived=p=>{p.life++;p.dm=0;p.pd=null;p.net=null;dirty.delete(p.i)};
 c.reset=()=>{for(const p of L){p.life=0;p.dm=0;p.pd=p.net=null;p.rem=0}dirty.clear()};
 c.tick=()=>{if(now()-mt<250)return;mt=now();mates=here()};
 net.me.hot2=()=>P.cave&&mates.length>0||out.length>0&&now()-out.at(-1)[5]<700||fxs.length>0&&now()-fxs.at(-1)[6]<700||c.busy>now();
 // ---- teammates in the line of fire
 const alive=p=>p.x!==undefined&&(p.x>15000)==!!P.ug&&!(p.g&&!p.g[6]),free=(o,d,l)=>{if(P.cave){for(let t=.6;t<l-.5;t+=.6)if(sdf(o[0]+d[0]*t,o[1]+d[1]*t,o[2]+d[2]*t)>0)return false;return true}return X.ray(o,d,l)>=l-.7};
 // how much room someone takes up: a person, the jet, or the whole machine
 const vol=p=>p.s==4?[[p.x,p.y-26,p.z],[p.x,p.y+15,p.z],9]:p.s==3?[[p.x,p.y,p.z],[p.x,p.y,p.z],4.6]:[[p.x,p.y+.3,p.z],[p.x,p.y+(p.s==0&&(p.ac?.[0]&3)?1.05:1.65),p.z],.38],off=(p,x,y,z)=>{const[a,b,r]=vol(p);return Math.max(0,Math.hypot(p.x-x,Math.max(a[1],Math.min(b[1],y))-y,p.z-z)-(p.s>2?r:0))};
 const give=(p,n,dx,dz)=>{const top=p.s>2?880:240;n=Math.round(n);if(n<1)return;{const l=Math.hypot(dx,dz);if(l>1){dx/=l;dz/=l}}const q=out.find(h=>h[0]==p.id&&now()-h[5]<150);if(q){q[2]=Math.min(top,q[2]+n);return}out.push([p.id,(hs=Math.max(hs+1,Date.now()%1e9)),Math.min(top,n),+dx.toFixed(2),+dz.toFixed(2),now()]);X.mark()};
 c.ray=(o,d,s)=>{if(!net.world.f[0])return;for(const p of net.peers.values()){if(!alive(p))continue;const[A1,B1,R1]=vol(p),big=p.s>2,[a,l]=raySeg(o,d,A1,B1),w=(big?R1:0)+(s.flame?.5+l*.12:(big?0:.38)+(s.pel>1?s.spread*l:0));if(a>w||l>s.range||l<.2||!free(o,d,Math.max(.3,l-(big?R1:0))))continue;const h=Math.hypot(d[0],d[2])||1;give(p,(big?s.al==1?.5:s.al==2?.3:1:1)*(s.dmg*(s.pel>1?s.pel*Math.min(1,.4/(.2+s.spread*l)):1))*.5*Math.max(.3,1-l/s.range*.6),d[0]/h,d[2]/h)}};
 c.blast=(x,y,z,r,n,raw)=>{if(!net.world.f[0])return;for(const p of net.peers.values()){if(!alive(p))continue;const D=off(p,x,y+(p.s>2?0:-1),z);if(D<r)give(p,(p.s>2?raw?raw*.1:n*.9:n*.45)*(1-D/(r*1.1)),(p.x-x)/(D+1),(p.z-z)/(D+1))}};
 // everyone in front within a blade's reach, and everyone on foot within a circle
 c.fan=(o,d,r,cs,n,f)=>{if(!net.world.f[0])return 0;let hit=0;const h=Math.hypot(d[0],d[2])||1;for(const p of net.peers.values()){if(!alive(p))continue;const dx=p.x-o[0],dz=p.z-o[2],l=Math.hypot(dx,dz)||.01,big=p.s>2,D=off(p,o[0],o[1]+1,o[2]);if(D>r+.3||l>.9&&!big&&(dx*d[0]+dz*d[2])/l/h<cs-.25/l)continue;const e=[o[0],o[1]+1.5,o[2]],v=[dx,p.y+1.1-e[1],dz],L3=Math.hypot(...v)||1;if(!big&&L3>1&&!free(e,v.map(q=>q/L3),L3))continue;hit=1;give(p,n*(f?1-.8*Math.min(1,D/r):1),dx/l,dz/l);f?.(p)}return hit};
 c.within=(x,y,z,r)=>net.world.f[0]?[...net.peers.values()].filter(p=>alive(p)&&!(p.s>1)&&Math.hypot(p.x-x,p.z-z)<r+.35&&p.y>y-4&&p.y<y+9):[];
 c.fx=(p,k,v,dx=0,dz=0)=>{fxs.push([p.id,(fs9=Math.max(fs9+1,Date.now()%1e9)),k,+v.toFixed(2),+dx.toFixed(2),+dz.toFixed(2),now()]);X.mark()};
 // who stands in the way of something thick that flies: [how far, who]
 c.mate=(o,d,l,w,not)=>{let b=null;for(const p of net.peers.values()){if(p.id===not||!alive(p)||p.s==2||p.s==5)continue;const[a,e,r]=vol(p),h=raySeg(o,d,a,e);if(h[0]<r+w&&h[1]<=l+.2&&(!b||h[1]<b[0]))b=[Math.max(0,h[1]-(p.s>2?r*.5:0)),p]}return b};
 c.wound=(p,n,u)=>{if(net.world.f[0])give(p,n,u[0],u[2])};c.ff=()=>net.world.f[0]>0;
 c.beam=(o,d,l,w,n)=>{for(const p of net.peers.values()){if(!alive(p))continue;const[a,e,r]=vol(p),h=raySeg(o,d,a,e);if(h[0]<r+w&&h[1]<=l)give(p,n,d[0],d[2])}};
 c.at=(x,y,z,w)=>{for(const p of net.peers.values())if(alive(p)&&p.s!=2&&off(p,x,y,z)<w+.45)return true;return false};
 return c}
