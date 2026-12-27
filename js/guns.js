// What you hold and how it kicks. Who gets hit is decided by whoever owns the targets (hunt.js, zombie.js).
import * as T from 'three';
import {Buf,into,soft,box,cyl,blob,tube} from './core.js';
import {play} from './sfx.js';
const ME=0x5b6166,MD=0x34383c,WO=0x7a4a28,WD=0x5a341c,BR=0xb8923c,H1=0xd9ae86;
const parts=(...F)=>F.map(f=>into(new Buf(600),()=>soft(f)).geo());
// each model points down -z. [body, sliding part, magazine]
const MODEL={
 shotgun:()=>parts(()=>{cyl2(MD,0,.022,-.62,.017,.62);cyl2(ME,0,-.014,-.52,.014,.5);box(ME,0,-.045,-.02,.05,.085,.26,0,3);box(MD,.027,-.012,-.03,.004,.03,.1,0,3);tubeZ(WO,[[0,-.03,.1],[0,-.07,.22],[0,-.1,.4]],.028,.045);box(WD,0,-.15,.38,.05,.12,.035,0,3);tubeZ(MD,[[0,-.045,.02],[0,-.09,.03],[0,-.05,.08]],.005,.005);box(BR,0,.04,-.6,.006,.012,.008,0,3);hand(.0,-.1,.13)},()=>{box(WO,0,-.04,-.36,.052,.052,.2,0,3);for(let i=0;i<5;i++)box(WD,0,-.042,-.43+i*.035,.055,.056,.008,0,3);hand(-.02,-.07,-.36,1)}),
 ak:()=>parts(()=>{cyl2(MD,0,.012,-.72,.011,.36);cyl2(ME,0,.045,-.52,.012,.22);box(ME,0,-.03,-.03,.048,.08,.32,0,3);box(MD,0,.045,-.03,.042,.022,.3,0,3);box(WO,0,-.012,-.3,.05,.055,.2,0,3);box(WD,0,.03,-.3,.04,.03,.18,0,3);tubeZ(WO,[[0,-.02,.13],[0,-.05,.26],[0,-.08,.44]],.026,.042);box(WD,0,-.135,.42,.045,.115,.03,0,3);box(WD,0,-.12,.09,.035,.1,.045,0,3);box(MD,0,.05,-.68,.008,.045,.012,0,3);box(MD,0,.06,-.13,.02,.018,.03,0,3);hand(0,-.1,.09);hand(-.01,-.05,-.31,1)},()=>{box(MD,.032,.022,-.06,.025,.012,.035,0,3)},()=>{for(let i=0;i<5;i++)box(i%2?0x6a3d22:0x74452a,0,-.075-i*.032,-.1-i*i*.0045,.032,.036,.062,0,3)}),
 gl:()=>parts(()=>{cyl2(0x3f4a3c,0,0,-.5,.036,.36);cyl2(MD,0,0,-.52,.04,.05);box(ME,0,-.05,-.03,.055,.09,.2,0,3);tubeZ(WO,[[0,-.03,.08],[0,-.07,.2],[0,-.1,.38]],.028,.045);box(WD,0,-.15,.36,.05,.12,.035,0,3);box(MD,0,.045,-.3,.01,.05,.012,0,3);hand(0,-.1,.09);hand(-.01,-.06,-.34,1)},()=>{},()=>{cyl2(0x59633f,0,-.005,-.12,.05,.11);for(let i=0;i<6;i++)cyl2(BR,Math.cos(i*1.047)*.03,-.005+Math.sin(i*1.047)*.03,-.005,.011,.012)})};
const cyl2=(c,x,y,z,r,l)=>tube(c,[[x,y,z],[x,y,z+l]],r,r,8,3),tubeZ=(c,P,a,b)=>tube(c,P,a,b,6,3),hand=(x,y,z,l)=>{blob(H1,x,y,z,.045,1,3,3,.12);tube(0x4a5f6a,l?[[x-.02,y-.02,z+.02],[x-.16,y-.14,z+.3]]:[[x+.01,y-.03,z+.03],[x+.09,y-.2,z+.34]],.045,.07,6,3)};
export const SPEC={
 deep:{m:'shotgun',n:'霰彈槍',rate:.86,pel:11,spread:.062,dmg:24,kick:.085,snd:'shotgun',pump:1,range:46,shake:1},
 ak:{m:'ak',n:'AK-47',rate:.1,auto:1,pel:1,spread:.009,dmg:34,kick:.0125,snd:'ak',mag:30,rel:2.1,range:420,shake:.32},
 pump:{m:'shotgun',n:'霰彈槍',rate:.82,pel:11,spread:.056,dmg:30,kick:.08,snd:'shotgun',pump:1,mag:8,rel:2.5,range:70,shake:1},
 mega:{m:'gl',n:'榴彈發射器．改',rate:.5,pel:0,nade:1,big:1,vel:105,dmg:270,kick:.05,snd:'gl',mag:8,rel:2.3,range:500,shake:.9},
 gl:{m:'gl',n:'榴彈發射器',rate:.55,pel:0,nade:1,dmg:170,kick:.07,snd:'gl',mag:6,rel:2.9,range:300,shake:.8}};
export function armory(cam){const root=new T.Group();cam.add(root);root.visible=false;root.scale.setScalar(.78);const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:.15,side:T.DoubleSide,emissive:0x2a2622}),MG={},fl=new T.Mesh(into(new Buf(120),()=>soft(()=>{for(let i=0;i<6;i++){const a=i*1.047;tube(0xfff0b0,[[0,0,0],[Math.cos(a)*.1,Math.sin(a)*.1,-.05-(i%2)*.06]],.03,.002,4,3)}tube(0xffffff,[[0,0,0],[0,0,-.26]],.045,.004,5,3)})).geo(),new T.MeshBasicMaterial({vertexColors:true,color:0xffc060,side:2,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));fl.visible=false;root.add(fl);const li=new T.PointLight(0xffc070,0,26,1.4);
 const g={root,li,id:null,cd:0,ammo:{},rel:0,kick:0,back:0,pump:9,flash:0,shake:0,down:false,edge:false,bob:0,swap:0,climb:0,big:false,
  mag:id=>SPEC[id].mag&&Math.round(SPEC[id].mag*(g.big&&id=='ak'?2:1)),
  set(id){if(g.id==id)return;g.id=id;for(const k in MG)MG[k].visible=false;root.visible=!!id;g.rel=0;g.down=g.edge=false;g.pump=9;if(!id)return;const s=SPEC[id];if(!MG[s.m]){const q=new T.Group();for(const b of MODEL[s.m]())q.add(new T.Mesh(b,mat));q.traverse(o=>{o.frustumCulled=false});MG[s.m]=q;root.add(q)}g.q=MG[s.m];g.q.visible=true;g.swap=.35;g.cd=.35;if(s.mag&&g.ammo[id]===undefined)g.ammo[id]=g.mag(id)},
  // the same guns in the hands of the other players
  third(id){const s=SPEC[id],G=g.TG??={},q=new T.Group();for(const b of G[s.m]??=MODEL[s.m]())q.add(new T.Mesh(b,mat));q.position.set(.2,1.22,-.34);q.scale.setScalar(.9);return q},
  reload(){const s=SPEC[g.id];if(!s?.mag||g.rel>0||g.ammo[g.id]>=g.mag(g.id))return false;g.rel=s.rel;play('mag',.8);return true},
  // returns the weapon that just went off, if any
  tick(d,mv){g.fired=null;if(!g.id)return null;const s=SPEC[g.id];g.cd-=d;g.swap=Math.max(0,g.swap-d);g.flash-=d;g.pump+=d;if(g.rel>0){const o=g.rel;g.rel-=d;if(o>s.rel*.45&&g.rel<=s.rel*.45)play('mag',.8);if(o>.28&&g.rel<=.28)play('rack',.8);if(g.rel<=0)g.ammo[g.id]=g.mag(g.id)}
   const want=s.auto?g.down:g.edge;if(want&&g.cd<=0&&g.rel<=0){if(s.mag&&g.ammo[g.id]<=0){if(g.edge)play('empty',.8);g.reload()}else{if(s.mag)g.ammo[g.id]--;g.cd=Math.max(g.cd,-.04)+s.rate;g.fired=s;g.kick=Math.min(1.5,g.kick+(s.auto?.42:1));g.back=1;g.flash=.055;g.shake=Math.min(1.4,g.shake+s.shake);g.climb+=s.kick;play(s.snd,1);if(s.pump){g.pump=-.22;setTimeout(()=>play('pump',.8),230)}}}if(!s.auto||!g.down)g.edge=false;if(s.auto)g.edge=false;
   g.kick*=Math.exp(-d*(s.auto?13:6.5));g.back*=Math.exp(-d*9);g.shake*=Math.exp(-d*8);g.bob+=d*(mv?9:1.6);
   const q=g.q,k=g.kick,r=g.rel>0?Math.sin(Math.min(1,(s.rel-g.rel)/s.rel)*Math.PI):0,w=g.swap/.35,pp=s.pump?Math.max(0,Math.sin(Math.max(0,Math.min(1,g.pump/.34))*Math.PI)):0;
   q.position.set(.2+Math.sin(g.bob)*(mv?.012:.003)-r*.04,-.2-Math.abs(Math.cos(g.bob))*(mv?.012:.003)-r*.16-w*.3+k*.012,-.5+g.back*(s.auto?.045:.13)+pp*.015);q.rotation.set(k*(s.auto?.05:.26)-r*.5-w*.7+pp*.05,.045+r*.35,(k*.04)*(s.auto?1:2)+r*.5+pp*.07);
   q.children[1].position.z=s.pump?pp*.13:s.auto?g.back*.06:0;if(q.children[2])q.children[2].position.y=-Math.max(0,Math.sin(Math.min(1,Math.max(0,(s.rel-g.rel)/s.rel*1.6))*Math.PI))*(g.rel>0?.35:0);
   fl.visible=g.flash>0;if(fl.visible){fl.position.copy(q.position);fl.position.y+=s.m=='gl'?0:.025;fl.position.z-=s.m=='gl'?.54:s.m=='ak'?.76:.66;fl.rotation.z=Math.random()*6;fl.scale.setScalar((s.pel>1?1.5:.9)*(.8+Math.random()*.5))}li.intensity=g.flash>0?8:0;return g.fired}};return g}
