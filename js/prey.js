// Animals and stone people can be hurt like anyone else. One place for where they are hit and how they come apart.
import {raySeg} from './hunt.js';
import {play} from './sfx.js';
import {hy} from './core.js';
const R=Math.random,RED=0x8e1016;
export function prey(SP,gore,floor){const kinds=()=>Object.values(SP).filter(s=>!s.bug),Y=p=>p.y??hy(p.x,p.z),mid=(p,s)=>Y(p)+(s.golem?1.15:(s.H+s.b0)/2)*p.s,rad=(p,s)=>s.golem?.95*p.s:Math.max(.13,(s.H-s.b0)*.62,(s.W||.2)*.6)*p.s,len=(p,s)=>s.golem?0:Math.max(.1,s.L*.55)*p.s;
 const api={each(x,z,r,f){for(const s of kinds())for(const p of s.list){if(p.dead>0||p.ct!==undefined||Math.abs(p.x-x)>r||Math.abs(p.z-z)>r)continue;const D=Math.hypot(p.x-x,p.z-z);if(D<r)f(p,s,D)}},
  near(x,z,r){const L=[];api.each(x,z,r,(p,s)=>L.push([p,s]));return L},
  hit(L,o,u,max){let b=null,bd=max;for(const[p,s]of L){if(p.dead>0)continue;const l=len(p,s),y=mid(p,s),c=Math.cos(p.a)*l,q=Math.sin(p.a)*l,h=s.golem?raySeg(o,u,[p.x,Y(p)+.5*p.s,p.z],[p.x,Y(p)+2.1*p.s,p.z]):raySeg(o,u,[p.x-c,y,p.z-q],[p.x+c*1.35,y+(s.H-s.b0)*.3*p.s,p.z+q*1.35]);if(h[0]<rad(p,s)&&h[1]<bd){bd=h[1];b=[p,s]}}return b&&[bd,...b]},
  hurt(p,s,dmg,u,pt){p.hp??=s.golem?620*p.s:18+s.L*70*p.s;p.hp-=dmg;p.sc=3;p.a=Math.atan2(u[2],u[0])+(R()-.5);if(s.golem){p.mad=9;gore.puff(...pt,0x9a948a,.4,3,1,.8,.6);for(let i=0;i<2;i++)gore.part('rock',...pt,-u[0]*3+(R()-.5)*4,2+R()*2,-u[2]*3+(R()-.5)*4,0x8a8478,.12+R()*.12)}else{const k=Math.min(1,.25+s.L*.6);gore.splash(...pt,u[0]*.6,.5,u[2]*.6,RED,6+14*k,4);gore.stain(p.x,Y(p),p.z,RED,.3+.5*k)}if(p.hp<=0){api.kill(p,s,u,dmg>150?1.7:1);return true}play('squish',.35);return false},
  kill(p,s,u,f=1){p.dead=1e9;const y=mid(p,s),w=s.golem?1.5:Math.max(.16,s.L*.62)*p.s,g=()=>[(u[0]*(2+R()*4)+(R()-.5)*5)*f,(2+R()*5)*f,(u[2]*(2+R()*4)+(R()-.5)*5)*f];
   if(s.golem){for(let i=0;i<16;i++)gore.part(i%3?'slab':'rock',p.x+(R()-.5)*1.6,y+(R()-.5)*1.8,p.z+(R()-.5)*1.6,...g(),i%4?0x8a8478:0x6d685f,(.3+R()*.55)*p.s,0,1);gore.puff(p.x,y,p.z,0x9a948a,1.6,7,1.4,.9,1.4);play('crash',.4);return}
   const n=Math.min(16,3+w*9|0),k=Math.min(1.6,.35+w*1.1);for(let i=0;i<n;i++)gore.part('chunk',p.x+(R()-.5)*w,y,p.z+(R()-.5)*w,...g(),i%3?RED:p.c,Math.min(2.6,(.5+R()*1.3)*k*1.2),RED);if(s.L>.25)for(let i=0;i<4;i++)gore.part('limb',p.x+(R()-.5)*w,Y(p)+.3*p.s,p.z+(R()-.5)*w,...g(),p.c,k*(.6+(s.b0||.3)*.7),RED);if(s.L>.35)for(let i=0;i<3;i++)gore.part('bone',p.x,y,p.z,...g(),0xffffff,k*.9,RED);gore.part('chunk',p.x+Math.cos(p.a)*w*.7,y,p.z+Math.sin(p.a)*w*.7,...g(),p.c,k*1.6,RED);
   gore.splash(p.x,y,p.z,u[0],.7,u[2],RED,14+34*Math.min(1,w),6);gore.stain(p.x,Y(p),p.z,RED,.5+w*1.2,1);for(let i=0;i<2+w*2;i++)gore.stain(p.x+(R()-.5)*w*4+u[0],Y(p),p.z+(R()-.5)*w*4+u[2],RED,.2+R()*.6*k);play('squish',.8)}};return api}
