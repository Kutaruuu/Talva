// What happens in 潘朵拉監獄: who is let in and who is thrown out, who wakes up in a cell and for how long, and what is said there.
// {c}: how the city calls the visitor. Nobody explains a rule in here; they only tell you what they think of you.
import {DIM} from './glow.js';
import * as T from 'three';
import {known} from './lore.js';
import {CELLS,PAN,doors} from './pandora.js';
import {openAt} from './rooms.js';
import {thing} from './acts.js';
import {Z} from './mode.js';
const R=Math.random,H=Math.hypot,LAST=new Map(),pick=L=>{let s,i=0;do s=L[R()*L.length|0];while(i++<6&&LAST.get(L)==s);LAST.set(L,s);return s};
const G={
 warn1:['站住。這裡是潘朵拉，不是觀光的地方。','閒雜人等不得入內，請回。','走錯路了吧？往外走，門在你後面。','有通行令嗎？沒有？那就請出去。','今天不開放探監。……其實哪天都不開放。','喂，那邊的。這裡只有兩種人，你看起來哪一種都不是。','外面風景比較好，真的，請出去。','我沒看過你。沒看過的人不能在這裡。'],
 warn2:['我再說一次，出去。','你還站在這裡？我的耐心不多。','再不走，我就幫你找一間空的。','這是第二次警告。我們通常不講第三次。','你是聽不懂，還是想住下來？','手離牆上的鑰匙遠一點，然後離開。'],
 warn3:['夠了。把他趕出去！','好，是你自己選的。','拔劍！','那就別怪我們了。'],
 fight:['滾出去！','門在那邊！往那邊跑！','不要讓他靠近牢房！','潘朵拉不歡迎你！','把他打出去！','再不走就真的把你關起來！'],
 left:['總算走了。把門看好。','下次別再讓我看到你。','走得好。別回頭。','跑得倒是挺快的。'],
 thrown:['你被扔出了潘朵拉的大門','守衛把你拖到門外，拍了拍手上的灰塵'],
 jail:['新來的醒了。','醒了？歡迎來到潘朵拉。','別吵，你吵也不會比較快。','把你抬上這座山，我的腰快斷了。','你的東西都還在身上？算你運氣好，今天登記的人請假。','安靜坐著，時間到了自然會放你走。','外面的人都說你很兇。看起來也還好。','那張床剛換過稻草，別嫌了。'],
 deep:['下面這層很久沒有人來了。','再大聲一點，上面還是聽不到的。','你做的事，夠你在這裡看很久的天花板。','這裡沒有白天。你會習慣的。','全王都的人今晚都睡得著了，因為你在這裡。','別敲了，那面牆後面是山。','上一個住這間的人，最後跟牆壁變成了好朋友。'],
 mind:['還在數牆上的線？那是前一個人刻的。','再等一下。','別盯著我看，鑰匙不在我身上。……好吧，在我身上。','你踢門，門不會痛。','下次想清楚再動手。','外面在下雨嗎？……算了，你也不知道。'],
 free:['時間到了。出來吧，別再讓我看到你。','你可以走了。往上，出大門，不要東張西望。','刑期滿了。要簽名嗎？……不用，快走。','門開了。別說我們對你不好。','走吧。山路很長，慢慢想。','好了，出去好好做人。'],
 go:['出口在那邊，別逛了。','你都出來了，還留著做什麼？','捨不得走？床還是溫的。','不要跟其他犯人講話，直接出去。'],
 out:['有人逃獄了！！','牢門開了！抓住他！','敲鐘！犯人跑了！','封住樓梯！別讓他上去！','他把門弄開了！怎麼可能！'],
 loose:['你在做什麼？！那是犯人！','他在放人！抓住他！','鑰匙！他撬開了牢門！','放下那扇門！……來不及了，抓住他們兩個！'],
 hit:['你敢在潘朵拉動手？！','襲擊守衛！敲鐘！','很好，你不用走了！','他瘋了！在監獄裡打守衛！'],
 idle:['最近關進來的人越來越多了。新的弩砲還沒到，人倒是先到了。','上面風大，下面沒有風。我寧願站上面。','那條長階梯是故意修得那麼直的。走上來的時候，你什麼都不能想，只能看著門。','半夜會聽到鐵鍊聲。我們數過，每一條都有人看著，就是不知道是哪一條在響。','吊籠？那是以前留下來的，現在不用了。……大部分時候不用了。','這裡的牆比城牆還厚。不是怕人進來。','換班的時候要點三次名。少一個，全隊都不准睡。','最底下那層的燈，隔天早上總是自己熄掉。','那座孤塔沒有人住。橋還是要巡，規定就是規定。','苦他政要來看過圖紙，只說了一句：樓梯再直一點。','我媽以為我在王都看大門。也不算說謊。','有人問過為什麼叫潘朵拉。因為打開了，就很難再關上。'],
 vip:['{c}，請進。樓梯有點滑，小心腳步。','是{c}！全員立正！','{c}親自來視察？裡面有點味道，請見諒。','{c}，今天的名冊都在桌上，隨時可以看。','讓開讓開，{c}來了！','{c}好！一切正常，沒有人逃走。……今天沒有。','不知道{c}要來，我們應該先掃一下的。','{c}請放心走，每一扇門我都親自檢查過。'],
 vipidle:['{c}，需要派人陪您下去嗎？下面比較暗。','{c}，不要離欄杆太近，他們會伸手。','{c}還要待多久？……沒有，我只是問問，不敢催。','{c}，如果有人跟您喊冤，每個人都是這樣喊的。','{c}，這邊走。那邊的地磚鬆了。','有{c}在，今天犯人特別安靜。'],
 jz:['子元？你怎麼還有臉走進來？','名單上寫著，看到你要特別小心。','是他！別讓他碰到任何一扇門！','你的房間我們一直替你留著。','三秒鐘。我數到三，你就出去。']};
const VIP={
 kuta:['苦他政要！監獄都照您的圖紙蓋好了，您看看還缺什麼？','指揮官，您說階梯要直，我們真的一階都沒有歪。','苦他政要，關人的事交給我們，您專心寫史記就好。','政要，護衛軍重新編列之後，這裡終於不缺人手了。','苦他政要，有犯人要求看史記最新一篇。……我們該給嗎？','政要，樓下那幾個一聽到您的名字就不吵了。'],
 alex:['你媽……艾力克斯政要好！裡面的人剛剛也在喊你媽，不是在叫您。','艾力克斯政要，這裡的牆您可別用鑽頭試。','政要，這裡挖得比礦坑淺一點，但一樣沒有太陽。'],
 xing:['領主大人！這種地方怎麼好讓您親自來……','恭迎領主！全監獄，立正！連犯人都站起來了！','領主，從塔頂可以看到星月城。守夜的人都看著那盞燈。'],
 henry:['亨利六世到！……陛下，這裡沒有您認識的人吧？','亨利陛下，炸您城堡的那幾個，還有兩個住在三樓。'],
 sieg:['監察官大人，帳冊、名冊、鑰匙，都在桌上，請您過目。'],jesh:['JESH監察官！例行檢查嗎？我們什麼都沒藏。'],capu:['卡布奇諾監察官，有熱的可以喝，不過是麥粥。'],
 flame:['神焰大人！火盆都替您點著了。','神焰大人，請不要在牢裡點火，稻草很乾。'],meteor:['流星帝皇……犯人全都跪下來了，我們什麼都沒說。'],nico:['女皇陛下，地上髒，請讓我們先鋪條毯子。'],
 stone:['石竹魚將軍……您、您請便。','將軍，這裡的石頭都是死的，請不要叫醒它們。'],perry:['老師好！……我們沒有在打瞌睡。'],vic:['維克巫女，咒語請在外面念，上次整排鎖都開了。'],red:['紅髮巫女大人，這裡沒有魔法，只有鐵。'],yizhen:['翊禎大人，您管帳的規矩，我們這裡也照用。'],justin:['獵龍人！這裡沒有龍，只有比龍還難纏的人。'],piano:['PIANO爵士，底層有架壞掉的風琴，您要看看嗎？'],shane:['Shane騎士，歡迎。佩劍不用交，我們信得過您。'],ash:['Rekindled-Ashes，火盆那邊比較暖，請過去坐。'],cleo:['瓢蟲王……您的弟兄有三個在二樓，都有好好吃飯。'],zodd:['佐德大人，請彎腰，門是照一般人的身高做的。']};
const IN={
 any:['喂，新來的守衛？……不是？那你怎麼進來的？','我是冤枉的。真的。這次是真的。','我只是把神殿的蠟燭借回家用，借了六年而已。','你知道外面今天星期幾嗎？……算了，知道也沒有用。','別踩到那塊地磚，會響。響了他們就會來。','我在這裡唯一的朋友是一隻老鼠，牠昨天搬走了。','能不能幫我跟我家的狗說一聲，我會晚一點回去。','我數過了，從門口到這裡三百七十一步。回去的話，大概要三年。','他們說這裡風景很好。說的是屋頂。','我賭輸了一座塔。後來才發現那座塔不是我的。','飯其實不難吃。你只要不去想它是什麼。','隔壁那個會半夜唱歌。唱得很好，所以更難受。','我在牆上刻了一百多條線，後來發現有一半是別人刻的。','那條長階梯我只走過一次。下去的那次還沒輪到我。','不要相信對面那個。他說他也不要相信我。','你有麵包嗎？……沒有。大家都沒有。'],
 low:['小聲一點……下面還有東西醒著。','上面還有天空嗎？','你聽，水滴的聲音。每一滴都一樣，聽久了就不一樣了。','我以前是大人物。現在我是這裡最老的那一個。','他們說這底下挖到一扇門，後來就不挖了。','不用找出口。出口是往上的，而且很多階。','我把名字忘在上面了，你有看到嗎？','火盆亮的時候，牆上的影子比我們多一個。','我不冷。我只是停不下來。','新來的都會先喊。然後就不喊了。'],
 plead:['嘿，鑰匙就在門上那個孔旁邊……開玩笑的。……要不要試試看？','幫我打開，我把埋在橋下的東西分你一半！','拜託，只要一下下就好，我發誓我會自己回來！','那扇門其實沒有很緊。我只是說說。','守衛走過去了。現在。快。'],
 vip:['是{c}……！大人，我是冤枉的！','{c}！救救我！我以前還替您搬過椅子！','別吵，{c}在走廊上。','{c}，您本人比畫像矮一點。……啊，這句不要記下來。','{c}，我錯了，我真的錯了，可以只錯一半嗎？'],
 kuta:['苦他政要！這座監獄是您蓋的對吧？床可以再軟一點嗎？','政要！我在王都都更的時候搬過磚！算我抵過好不好！','苦他政要，史記裡……會寫到我嗎？把我寫得帥一點。','政要，樓梯真的沒必要那麼直。我的膝蓋還記得。'],
 jz:['子元！是子元！大家醒醒，他終於也來了！','給他一間好一點的，離我遠一點就行。'],
 mate:['新鄰居！你是因為什麼進來的？','醒啦？你剛才睡著的樣子像死了一樣。……你是真的死了？','外面剛才吵了好久，原來是在抓你。','第一次都比較難睡。','三十秒？九十秒？你這哪叫坐牢，你這叫排隊。','聽說你打倒了一整隊護衛軍？……可以離我的牆遠一點嗎。','你的門好像比較鬆。我只是說說。'],
 bye:['他被放走了？！我在這裡六年了耶！','出去以後幫我買一份烤魚！記得灑鹽！','好好做人啊！……我也是這樣答應的。','走吧走吧，床我先預定了。'],
 run:['跑啊！不要停！','左邊！樓梯在左邊！……還是右邊？','他真的跑出來了！大家看！','哈哈哈！潘朵拉打開了！','順便把我的也打開！喂！'],
 saved:['開了……真的開了！','謝謝你，陌生人！我們沒有見過面！','我發誓我這次會……再見！','自由了！……出口在哪裡？','大家保重！我先走一步！'],
 brawl:['打起來了！打起來了！','加油！打那個高的！','小心後面！','我賭守衛贏。……我賭什麼？我什麼都沒有。']};
export function warden(S,X){const{P,ARMY,toast,Net}=X,bar=document.getElementById('jt'),D=doors(S),men=[],ST={t:0,tin:0,step:0,out:9,seen:false,J:null,done:0,say:4,mut:8,mood:0,was:false,puff:0};let t=0;const M=PAN.main,Q=PAN.pit;
 const me=()=>known(X.name()),vip=()=>{const c=me();return c&&c.id!='jz'?c:null},W=(u,v)=>[PAN.x+u*PAN.C+v*PAN.S,PAN.z-u*PAN.S+v*PAN.C],loc=(x,z)=>{const a=x-PAN.x,b=z-PAN.z;return[a*PAN.C-b*PAN.S,a*PAN.S+b*PAN.C]};
 const inside=(x=P.x,y=P.y,z=P.z)=>{const[u,v]=loc(x,z),k=PAN.hw-1.3;return Math.abs(u)<k&&Math.abs(v)<k&&y>PAN.deep-3&&y<PAN.y+PAN.h-1.2},open9=()=>X.walking()&&!P.fly&&!P.ug&&!P.cave&&!Z.on;
 const say=(L,sec=3.4,far=1300)=>{const s=pick(L).replaceAll('{c}',me()?.c||'大人'),q=men.filter(p=>!p.gone2&&!p.mil.out&&!(p.mil.dn>0)&&p.D<far&&Math.abs((p.Y??p.y)-P.y)<6).sort((a,b)=>a.D-b.D)[0];if(q)X.folk.speak(q,s,sec);return!!q&&s};
 const mates=()=>X.folk.near().filter(p=>p.cell&&!p.gone2&&!p.lie&&p.D<420&&Math.abs((p.Y??p.y)-P.y)<4),moan=(L,sec=3.4)=>{const N=mates();if(!N.length)return;X.folk.speak(N[R()*Math.min(3,N.length)|0],pick(L).replaceAll('{c}',me()?.c||'大人'),sec)};
 // ---- being locked up
 const busy=()=>{const o=new Set();for(const p of Net.peers.values())if(p.jc&&performance.now()-p.jc[1]<4000)o.add(p.jc[0]);return o};
 const TIME=[30,45,60,75,90];
 function jail(l){const deep=l>=4,b=busy(),L=CELLS.filter(c=>c.own&&c.deep==deep&&!b.has(c.i)),c=L[R()*L.length|0]||CELLS.find(c=>c.own&&c.deep==deep);openAt(S,deep?Q:M,c.K);ST.J={l,c,end:performance.now()+TIME[l-1]*1000,pry:0,deep};c.want=c.open=0;D.tick(0);c.po.y0=c.y;c.po.y1=c.y+3.1;ST.done=0;ST.tin=ST.step=0;ARMY.tres=false;
  X.put(c.x,c.y+.06,c.z,Math.atan2(-(c.ox-c.x),-(c.oz-c.z)));say9=t+3.2;hud(1)}
 let say9=0;
 const throwOut=()=>{const p=W(PAN.hw+15,0);ARMY.tres=false;ST.tin=ST.step=0;X.put(p[0],PAN.y+.1,p[1],Math.atan2(-PAN.C,PAN.S));toast(pick(G.thrown))};
 // out before the time is up: one star less than before, but never none
 function escape(){const J=ST.J;if(!J)return;ST.J=null;hud(0);J.c.want=1;ARMY.want(Math.max(1,J.l-1),PAN);say(G.out,3,4000);moan(IN.run,3)}
 function hud(on){if(!bar)return;bar.hidden=!on}
 const nameIn=c=>{for(const p of Net.peers.values())if(p.jc&&p.jc[0]==c.i&&performance.now()-p.jc[1]<4000)return p};
 for(const c of CELLS)if(c.own||c.used){const x=(c.h[0]+c.e[0])/2,z=(c.h[1]+c.e[1])/2;thing({x,y:c.y,z,r:2.3,ground:false,ev:1,at:[[x,c.y+1.2,z]],
  say(){if(Z.on||c.want>0)return'';if(ST.J?.c==c)return['撬牢門','再撬一次','用力撞開'][ST.J.pry];const p=nameIn(c);if(p)return'撬開牢門，放'+(p.name||'他')+'出來';return c.used&&!c.free&&!ST.J?'撬開牢門，放他出來':''},
  go(){X.sfx('clang',0,1,.7);if(ST.J?.c==c){if(++ST.J.pry>2)escape();else toast(pick(['門鎖鬆了一點','外面的腳步聲停了一下','鐵門動了']));return}const p=nameIn(c);c.want=1;c.free=1;c.t9=t;if(p)ARMY.free9=p.id;else{const q=X.folk.near().filter(p=>p.cell&&H(p.x-c.x,p.z-c.z)<3.4&&Math.abs((p.Y??p.y)-c.y)<2)[0];if(q){X.folk.speak(q,pick(IN.saved),3);setTimeout(()=>{q.pn=9},900)}}ARMY.want(1,PAN);say(G.loose,3)}})}
 // ---- the guards: each one a squad of his own, so that a fight on one gallery stays there
 function post(enlist,squad,join){const y=PAN.y+.3,g=k=>PAN.y+k*M.H,e=k=>PAN.deep+.25+k*Q.H,A=(u,v)=>-Math.atan2(PAN.C*v-PAN.S*u,0)*0+Math.atan2(-PAN.S*u+PAN.C*v,PAN.C*u+PAN.S*v);
  for(const[k,u,v,Y,fu,fv]of[['cap',11,4.6,y,1,0],['sword',8.8,-3.9,y,1,0],['tow',3.4,9.4,y,1,0],['spear',4.4,-9,y,1,0],['sword',-8,2,y,1,0],['spear',4,14.3,g(1),0,1],['bow',14.4,-5,g(1),-1,0],['sword',2,-14.3,g(1),0,-1],['bow',14.4,5,g(2),-1,0],['sword',4,-14.3,g(2),0,-1],['spear',2,14.3,g(3),0,1],['bow',14.4,0,g(3),-1,0],['sword',2,-14.3,g(4),0,-1],['spear',14.4,4,g(5),-1,0],['bow',3,17.4,PAN.y+PAN.h+.06,0,1],['bow',18.4,14,PAN.y+PAN.h+.06,1,0],['sword',3,9.2,e(5),0,-1],['spear',-9.2,4,e(4),1,0],['tow',9.2,3,e(2),-1,0],['gre',-3,9.4,e(0),0,-1],['spear',9.4,8,e(0),-1,-1]]){const p=W(u,v),s=squad('post',{x:p[0],z:p[1],jail:1});men.push(join(s,enlist(k,p[0],p[1],Y,A(fu,fv))))}}
 post(...X.make);
 // others come up or down the stairs to where the trouble is
 function rush(){if(!(ARMY.tres||ARMY.level)||!inside())return;const o=P.y<PAN.y-1?Q:M,b=o==Q?PAN.deep+.25:PAN.y,K=Math.max(0,Math.min(o.n-1,Math.round((P.y-b)/o.H))),near=men.filter(p=>!p.gone2&&!p.mil.out&&Math.abs((p.Y??p.y)-P.y)<4&&p.D<1600).length,max=ARMY.level?3+ARMY.level*2:3;if(near>=max)return;
  const q=men.filter(p=>!p.gone2&&!p.mil.out&&!(p.mil.dn>0)&&Math.abs((p.Y??p.y)-P.y)>=4&&p.mil.k!='bow').sort((a,b)=>Math.abs(a.y-P.y)-Math.abs(b.y-P.y))[0],leg=K<o.legs.length?o.legs[K][0]:null,l2=K?o.legs[K-1][3]:null,at=[leg,l2].filter(Boolean).sort((a,b)=>H(b[0]-P.x,b[1]-P.z)-H(a[0]-P.x,a[1]-P.z))[0];if(!q||!at||H(at[0]-P.x,at[1]-P.z)<5)return;q.x=at[0];q.z=at[1];q.y=q.Y=(K||o==Q?b+K*o.H:b+.3)+.05;const s=q.mil.sq;s.fx=P.x;s.fz=P.z;s.lose=0;s.st='hunt';s.resp=ARMY.level?1:0;s.w=0}
 ARMY.inJail=inside;ARMY.jailed=()=>!!ST.J;let half=0,rt=0;
 function tick(d,cam){t+=d;const dx=P.x-PAN.x,dz=P.z-PAN.z,D9=H(dx,dz),inn=open9()&&inside(),c=vip();D.M.visible=D9<150&&!P.ug;D.tick(d);mood(d,D9,inn);
  const J=ST.J;ARMY.jb=J?[J.c.i,1]:t<(ST.gone??0)?[ST.gi,0]:0;
  if(J){if(Z.on){ST.J=null;hud(0);J.c.want=1}else{const left=(J.end-performance.now())/1000,off=H(P.x-J.c.x,P.z-J.c.z)>3.5||Math.abs(P.y-J.c.y)>3;
    if(ARMY.freed){ARMY.freed=0;toast('有人撬開了你的牢門');escape();return}
    if(off){escape();return}if(left<=0){J.c.want=1;ST.J=null;ST.done=t+150;ST.gone=t+6;ST.gi=J.c.i;hud(0);X.sfx('clang',0,1,.6);const s=pick(G.free);if(!say([s],4.4,2600))toast(s);setTimeout(()=>moan(IN.bye),3200);return}
    const s=Math.ceil(left);if(bar&&bar.lastChild.textContent!=s+' 秒')bar.lastChild.textContent=s+' 秒';
    if(say9&&t>say9){say9=0;const L=J.deep?G.deep:me()?.id=='jz'?G.jz:G.jail;if(!say(L,4.4,2600))toast(pick(L));ST.mut=6}}}
  ARMY.freed=0;if((half-=d)<0){half=1.6;rush()}
  for(const c of CELLS)if(c.want>0&&c.free&&t-c.t9>120&&D9>200){c.want=c.free=0}else if(c.want>0&&c.own&&!c.free&&ST.J?.c!=c&&D9>90)c.want=0;
  if(!inn){if(ST.seen){ST.out+=d;if(ST.out>1.2){ST.seen=false;if(ARMY.tres){ARMY.tres=false;if(!ARMY.level)say(G.left,3,2600)}ST.done=Math.min(ST.done,0)}}ST.tin=Math.max(0,ST.tin-d*.8);if(ST.tin==0)ST.step=0;return}
  if(!ST.seen){ST.seen=true;if(!J&&!ARMY.level&&t>ST.done)rt=t+1.3}ST.out=0;
  if(ARMY.level){ARMY.tres=false;ST.tin=0;if((ST.mut-=d)<0){ST.mut=6+R()*6;moan(ST.J?IN.mate:IN.brawl,2.6)}return}
  // one of the names everybody knows is welcome; so is whoever has just served his time
  if(c&&!J){if(rt&&t>rt){rt=0;const L=VIP[c.id];say(L&&R()<.75?L:G.vip,4.4)}if((ST.say-=d)<0){ST.say=15+R()*14;say(VIP[c.id]&&R()<.3?VIP[c.id]:R()<.6?G.vipidle:G.idle,4.2,300)}}
  else if(J){if((ST.say-=d)<0){ST.say=13+R()*9;say(J.deep&&R()<.6?G.deep:G.mind,4,420)}}
  else if(t<ST.done){if((ST.say-=d)<0){ST.say=9+R()*6;say(G.go,3.4)}}
  else{ST.tin+=d;const jz=me()?.id=='jz',k=jz?.45:1,n=ST.tin>22*k?3:ST.tin>11*k?2:ST.tin>1.4?1:0;if(n>ST.step){ST.step=n;const L=jz&&n<3?G.jz:[0,G.warn1,G.warn2,G.warn3][n],s=say(L,4.4);if(!s)toast(pick(L));if(n==3){ARMY.tres=true;X.sfx('hornm',0,1,.35)}}
   if(ARMY.tres&&(ST.say-=d)<0){ST.say=3.4+R()*3;say(G.fight,2.6)}}
  if((ST.mut-=d)<0){ST.mut=8+R()*9;const L=[IN.any];if(P.y<PAN.y-2)L.push(IN.low,IN.low);if(J)L.push(IN.mate,IN.mate);if(c){L.push(IN.vip,IN.vip);if(c.id=='kuta')L.push(IN.kuta,IN.kuta,IN.kuta)}else if(me()?.id=='jz')L.push(IN.jz,IN.jz);else if(!J)L.push(IN.plead);if(ARMY.tres)L.splice(0,9,IN.brawl);moan(L[R()*L.length|0],4)}}
 // what one answers when spoken to
 const reply=p=>{const c=vip(),j=me()?.id=='jz';if(p.cell)return pick(ST.J&&R()<.6?IN.mate:c&&R()<.6?(c.id=='kuta'?IN.kuta:IN.vip):j&&R()<.5?IN.jz:P.y<PAN.y-2&&R()<.6?IN.low:R()<.3?IN.plead:IN.any).replaceAll('{c}',c?.c||'');if(ARMY.level)return pick(G.hit);if(ST.J)return pick(ST.J.deep?G.deep:G.mind);if(t<ST.done)return pick(G.go);if(c)return pick(R()<.45?G.idle:VIP[c.id]&&R()<.6?VIP[c.id]:G.vipidle).replaceAll('{c}',c.c);return pick(j?G.jz:ST.step>1?G.warn2:G.warn1)};
 ARMY.struck=()=>say(G.hit,3);
 // ---- the air: mist round the rock, and little light inside
 const FC=new T.Color(0x5b6a78),FI=new T.Color(0x20282e);
 function mood(d,D9,inn){const q=X.scene,low=P.y<PAN.y-1.5,out=P.y>PAN.y-60&&P.y<PAN.y+190?Math.max(0,1-Math.max(0,D9-34)/170):0,want=Z.on||P.ug||P.cave||!X.walking()&&!P.fly?0:inside()?low?1:.8:out*.5;ST.mood+=(want-ST.mood)*Math.min(1,d*1.6);const k=ST.mood;
  if(k>.012){X.fog();const f=q.fog,i=inside()?1:0;ST.in=(ST.in??0)+(i-(ST.in??0))*Math.min(1,d*2);f.near=f.near*(1-k)+(18+30*(1-ST.in))*k;f.far=Math.pow(f.far,1-k)*Math.pow(320-140*ST.in,k);f.color.copy(X.fogC).lerp(FC,k*.9*X.day()).lerp(FI,ST.in*k*.85);DIM.value=1-Math.min(1,ST.in*1.25);X.dim(1-.4*k*ST.in-.1*k);X.sync();ST.was=true;}
  else if(ST.was){ST.was=false;ST.mood=0;ST.in=0;DIM.value=1;X.fog();q.fog.color.copy(X.fogC);X.dim(1)}}
 return{front:()=>{const p=W(PAN.hw+15,0);return[p[0],PAN.y+.1,p[1],Math.atan2(PAN.C,-PAN.S)]},tick,jail,throwOut,reply,inside,ST,men,escape,cells:CELLS,get on(){return ST.J}}}
