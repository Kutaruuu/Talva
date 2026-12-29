// What happens when somebody presses E on the things of the world (acts.js keeps where they are)
import * as T from 'three';
import {MODE,whole} from './acts.js';
import {hy,sea,wx,wz,G} from './core.js';
import {DOORS} from './world.js';
import {idOf,rankOf} from './talk.js';
import {rooms} from './rooms.js';
const DIR=['東','東南','南','西南','西','西北','北','東北'];
const BOOK=['「千年前，留存者在極北的海岸登陸，穿過艾夏特長廊，一路往南走。」','「芒苦石之戰以後，達姆山谷只剩下今天這些地方。」','「魔法消失了幾千年。把它帶回來的，是巫女。」','「魔法分為六階。王都城內，三階以上一律禁止。」','「奈瑪是第三次拓荒時開墾的，當年的水渠到今天還有水。」','「議會曾經連續開會五十三天。會議紀錄的最後一頁，只寫了『散會』。」','「泰爾瓦人掃地都用魔法。如今連他們的掃把也沒有留下來。」','「CK軍校從前叫作DZ城，舊地圖還掛在教室後面。」','「亨地利戰爭的時候，整座王都被一個透明的罩子蓋住，連鳥也飛不進來。」','「石頭灣的人不說再見，他們說：看得見就回來。」','「仙人掌只開一個晚上的花，看到的人那一年都不會迷路。」','《王都豆漿考》：「論及豆漿，苦他城第一，其餘不必爭論。」','《如何與鄰居相處》：整本書只有一頁，寫著「門關好」。','《礦工歌集》：每一首的歌詞都一樣，只有音量不同。'];
const NEWS=['【公告】城內禁止施放三階以上的魔法，煙火請到城外放。','【尋物】一隻左腳的鞋。據說是大老鼠拿走的。','【都更】空置城堡開放登記認領，請自備掃把。','【議會】明日開會討論上次會議的會議時間。','【懸賞】抓到偷摘觀景台花的人，賞麵包三條。','【招募】達姆山谷護衛軍招募新兵，供三餐，早餐請自行斟酌。','【神殿】流星廳整修完成，請勿站在隕石正下方。','【通知】地下水管第六次修理，完工日期：很快。','【轉讓】九成新掃帚一支，只摔過兩次。','【尋貓】白貓，左耳有一塊黑的，叫牠牠不會理你。','【戲台】今晚加演，忘詞的演員已經把詞寫在手上。','【徵人】燈塔守夜人，需要白天睡得著、晚上睡不著。','【失物招領】一頂巫師帽，帽子裡面還有一隻鴿子。','【提醒】貓不是守衛，請不要向貓問路。'];
const PLAQUE=['「獻給守住西牆的人。他們的名字刻在背面，雨洗不掉。」','「石頭人。曾經是敵人，也曾經是守門的人。」','「把魔法帶回來的巫女們。城內請勿施法，雕像除外。」','「星月照著的地方，就是回家的路。」'];
const FORT=['大吉：今天遇到的每一扇門都會開。','中吉：會撿到一枚麵包金幣，然後把它吃掉。','小吉：適合散步，不適合跟議員聊天。','吉：你等的人已經在路上了，只是走得很慢。','末吉：帽子拿好，今天有風。','平：什麼都不會發生，這樣也很好。','凶：小心鵝。','大凶：……再抽一次吧，剛才那張不算。'];
const KNOCK=[['誰呀？','門沒鎖，可是我不想起來！','不買！……啊，是你喔。那也不買。','等一下，我在洗頭！','我們家的貓說牠不在。','來了來了……咦，人呢？','送信的嗎？放門口就好！','今天不收會費！','你敲錯了，隔壁才是吵架的那家。','小聲一點，孩子剛睡著。','進來的話要幫忙洗碗喔。'],['都幾點了！','明天再說……呼……','有事天亮再講！','（裡面傳來打呼聲）','誰啊……是夢嗎……']];
const CRATE=[['翻了翻，裡面全是蘿蔔',0],['裡面睡著一隻貓，你又把蓋子蓋回去了',0],['找到一顆芒果',0,0],['找到一塊麵包',0,8],['裡面還有一個小一點的箱子。再裡面還有一個',0],['空的，只有一張紙條：「我先拿走了，謝謝。」',0],['找到一盞燈籠',0,5],['都是稻草，還有一隻左腳的鞋',0],['找到一束有點乾掉的花',0,14],['找到一個木陀螺',0,20],['裡面是議會的會議紀錄，難怪沒人要',0]];
const FISH=[['鯖魚',22,48],['鯛魚',25,70],['比目魚',20,60],['石斑',30,95],['墨魚',12,40],['鰻魚',40,110],['河豚',10,28],['鮪魚',70,240],['旗魚',120,310]],JUNK=['一隻左腳的鞋','一頂濕透的巫師帽','一塊寫著「大概」的木板','一個空瓶子，裡面的紙條寫著「別回信」','一把生鏽的鑰匙','別人的魚鉤'];
const LOT=['一支會自己回家的掃帚','半張藏寶圖（右半邊）','一罐去年的月光','會打噴嚏的帽子','泰爾瓦人的湯匙','一根很有自信的羽毛'];
const MAIL=['「信收到了。你的字比上次好看。」','「貓頭鷹說你人不錯。隨信附上一片葉子。」','「關於那件事，答案是可以，但是不要告訴別人。」','「你是不是寄錯人了？不過寫得很好，我留著了。」','「下次請寫短一點，貓頭鷹說很重。」'];
const TUNE=[4,7,9,7,4,2,0,2,4,4,2,2,4,7,9,12,9,7,4,7,2,4,0,0,5,7,9,10,9,7,5,4,2,0,2,4],SCALE={0:0,2:1,4:2,5:2,7:3,9:4,10:4,12:5};
export function uses(U){const{P,BUF,SFX,toast,any}=U,say=(s)=>toast(s,1),sfx=(n,v=.7)=>SFX.play(n,v),later=(s,f)=>setTimeout(f,s*1000),day=()=>Math.floor(Date.now()/6e5),seeded=(n,s)=>Math.abs(Math.sin(n*12.9898+s*78.233)*43758.5453)%1;
 const wait=(o,s,f)=>{const n=performance.now();if(o.cd>n)return false;o.cd=n+s*1000;f();return true};
 const spray=(x,y,z,c,n,v=3,s=.12,l=.7)=>{for(let i=0;i<n;i++){const a=Math.random()*6.283;U.Gore.jet(x,y,z,Math.cos(a)*v*Math.random(),v*(.6+Math.random()),Math.sin(a)*v*Math.random(),Array.isArray(c)?c[i%c.length]:c,s*(.6+Math.random()*.8),l*(.6+Math.random()*.7),2)}};
 // the people close by turn round, and one of them says something
 const crowd=(x,y,z,r,act,lines,t=3)=>{const L=(U.folk?.near()||[]).filter(p=>p.shown&&!p.zed&&!p.lie&&p.role!='cast'&&Math.hypot(p.x-x,p.z-z)<r&&Math.abs((p.Y??p.y??0)-y)<4);for(const p of L){if(act&&p.act!=4&&p.act!=16){p.talk=t;p.greet=act}}if(lines&&L.length){const p=L[Math.random()*L.length|0];U.folk.speak(p,any(lines),3.6)}return L.length};
 const voice=(x,y,z,s,t=3.6)=>U.folk?.speak({x,y,z,Y:y,s:1,hi:1.9},s,t),rest=(o,eye=-.5,k={})=>{P.x=o.x;P.y=o.y;P.z=o.z;P.sit={x:o.x,y:o.y,z:o.z,eye,...k};if(o.a!==undefined)P.yaw=Math.atan2(-Math.cos(o.a),-Math.sin(o.a))};
 const where=q=>{const L=U.PLACES.filter(p=>p.k=='place').map(p=>{const x=wx(p.px),z=wz(p.py),d=Math.hypot(x-q.x,z-q.z);return{n:p.n,d,a:Math.atan2(z-q.z,x-q.x)}}).filter(p=>p.d>60).sort((a,b)=>a.d-b.d).slice(0,3);return L.map(p=>DIR[(Math.round(p.a/.7854)+8)%8]+'　'+p.n+'　'+Math.max(10,Math.round(p.d/10)*10)+' 步').join('　｜　')};
 const night=()=>{const h=U.hour();return h>22||h<5.5};
 const K=MODE.K,def=(n,s,go,x={})=>{K[n]={say:typeof s=='function'?s:()=>s,go,...x}};
 // ---- outside
 def('well','打水喝',o=>wait(o,1.5,()=>{sfx('splash',.6);BUF.run=Math.max(BUF.run,20);say(any(['井水很冰，整個人醒了過來','打上來一桶水，桶底有一枚別人許願的硬幣','喝了一口井水，腳步變輕了','水面上照出你的臉，和一片雲']))}));
 def('sign','看路標',o=>{sfx('page',.4);say(where(P))});
 def('board','看公告欄',o=>{sfx('page',.5);o.i=((o.i??Math.floor(seeded(o.x,o.z)*NEWS.length))+1)%NEWS.length;say(NEWS[o.i])});
 def('bench','坐下',o=>rest(o,-.58));
 def('tub','聞一聞花',o=>wait(o,1,()=>say(any(['有一點甜，有一點土的味道','一隻蜜蜂從花裡飛出來，看了你一眼','這盆花上面插著一塊小牌子：「請勿餵食」','你打了一個噴嚏']))));
 def('trough','洗手',o=>wait(o,1,()=>{sfx('splash',.4);spray(o.x,o.y+.9,o.z,[0xbfe4ee,0x8fd0e0],8,1.6,.07,.4);say(any(['水是從山上接下來的，很乾淨','洗好了，旁邊的馬也想洗','水面上漂著一片花瓣']))}));
 def('chess',o=>o.n%2?'再走一步棋':'下一步棋',o=>wait(o,1,()=>{sfx('tink',.35);o.n=(o.n||0)+1;if(!crowd(o.x,o.y,o.z,6,0,['你確定要走那裡？','這步我三年前走過，後來輸了。','嗯……有意思。','將軍！……啊，看錯了。','我看不懂，可是我覺得你會贏。']))say(any(['你走了一步，對面的位子還是空的','騎士跳到了奇怪的地方，不過規則允許','這盤棋好像已經下了三年']))}));
 def('statue','讀底座上的字',o=>{sfx('page',.3);say(PLAQUE[o.k9||0])});
 def('cart','拿一顆水果',o=>wait(o,4,()=>{U.folk.give(U.cam,0);say(any(['推車的主人說：「拿吧，掉在地上也是浪費。」','你拿了一顆芒果，在車上放了一枚硬幣','挑了最上面那顆']))}));
 def('drum','打鼓',o=>{sfx('drum',.9);const n=performance.now();o.n=n-(o.t9||0)<900?(o.n||0)+1:1;o.t9=n;if(o.n==6){crowd(o.x,o.y,o.z,16,5,['這個節奏好！','再快一點！','大家來跳啊！'],7);o.n=0}});
 def('birds','撒一把穀子',o=>wait(o,4,()=>{sfx('chirp',.8);spray(o.x,o.y+1.2,o.z,[0xe8c878],10,1.4,.05,.5);say(any(['小鳥一下子全部飛過來了','有一隻停在你的手上，然後覺得不太對，又飛走了','最胖的那隻吃了一半']))}));
 def('bell','敲鐘',o=>wait(o,2.5,()=>{sfx('bell',1);crowd(o.x,o.y,o.z,34,20,['吃飯了？','失火了嗎？……沒有喔。','誰在敲鐘？','現在是整點嗎？'],3.5)}));
 def('shrine','抽一支籤',o=>wait(o,3,()=>{sfx('tink',.5);say(any(FORT))}));
 def('camp','坐下來烤火',o=>{sfx('fire',.6);spray(o.x,o.y+1,o.z,[0xffb04a,0xff7a2a,0xffe0a0],14,3.4,.09,1);const d=Math.hypot(P.x-o.x,P.z-o.z)||1;rest({x:P.x,y:P.y,z:P.z},-.8);P.yaw=Math.atan2(-(o.x-P.x)/d,-(o.z-P.z)/d);crowd(o.x,o.y,o.z,9,0,['再加一根柴吧。','坐過來一點，那邊有煙。','你要不要聽一個很長的故事？','火大的時候，話就會變多。'])});
 def('hay','翻一翻乾草',o=>wait(o,2,()=>{sfx('page',.6);spray(o.x,o.y+1.4,o.z,[0xd9b84a,0xc9ab5e],16,3,.08,.8);if(Math.random()<.16){U.folk.give(U.cam,8);say('找到一塊用布包著的麵包')}else say(any(['找到一根針。真的有','一隻母雞瞪著你','乾草跑進衣服裡了','什麼都沒有，但是聞起來像夏天']))}));
 def('crate','打開看看',o=>{if(o.n>1){say('已經翻過了');return}wait(o,1.2,()=>{o.n=(o.n||0)+1;sfx('knock',.4);const q=any(CRATE);if(q[2]!==undefined)U.folk.give(U.cam,q[2]);say(q[0])})});
 def('tower','爬上瞭望塔',o=>U.step9(o.tx,o.ty,o.tz),{ev:1});
 def('light','登上燈塔',o=>U.step9(o.tx,o.ty,o.tz),{ev:1});
 def('down',()=>'爬下去',o=>U.step9(o.gx,hy(o.gx,o.gz)+.05,o.gz),{ev:1});
 def('anvil','敲幾下鐵',o=>wait(o,.35,()=>{sfx('clang',.8);spray(o.x,o.y+1,o.z,[0xffc25a,0xff8a3a,0xfff0c0],12,4,.05,.35);o.n=(o.n||0)+1;if(o.n%6==0)crowd(o.x,o.y,o.z,7,0,['不錯，再敲下去就變成湯匙了。','輕一點！那是要給騎士的！','你有天分，明天要不要來上班？','手腕，用手腕。'])}));
 def('dummy','打木人',o=>wait(o,.3,()=>{sfx('thud',.8);P.punch=performance.now();spray(o.x,o.y+1.3,o.z,[0xd9c9a0],6,2,.07,.4);o.n=(o.n||0)+1;if(o.n%8==0)crowd(o.x,o.y,o.z,14,0,['腳站穩！','不錯！木人說他會痛！','再來！還有九十下！','你的敵人不會站著不動，不過這個會。'])}));
 def('stage','走上戲台',o=>U.step9(o.tx,o.ty+.05,o.tz,Math.atan2(-Math.cos(o.ta),-Math.sin(o.ta))));
 def('perform','表演',o=>wait(o,4,()=>{sfx('cheer',.7);crowd(o.x,o.y,o.z,34,6,['再來一個！','這個比剛才那齣好看！','他忘詞了對不對？好真實！','哇——！','請問這是劇情的一部分嗎？'],4);say(any(['你鞠了一個躬','你唸了一句台詞，全場安靜了一秒，然後爆出掌聲','你翻了一個跟斗。大概算是']))}));
 // ---- where people meet
 const day9=()=>{const h=U.hour();return h>6&&h<19},turn9=(o,cx,cz,r,s,v)=>{P.spin9={x:cx,z:cz,r,t:s,v,a:Math.atan2(P.z-cz,P.x-cx)}};
 def('coin','丟一枚硬幣許願',o=>wait(o,1.6,()=>{sfx('coin',.5);const y=o.y+1;for(let i=0;i<5;i++)later(i*.05,()=>U.Gore.jet(P.x+(o.cx-P.x)*i*.14,y+1+Math.sin(i*.6)*1.1,P.z+(o.cz-P.z)*i*.14,0,0,0,0xe8c050,.09,.2,2));later(.45,()=>{sfx('plip',.8);spray(P.x+(o.cx-P.x)*.6,y,P.z+(o.cz-P.z)*.6,[0xdff4fa,0x9fd8e8],10,2.4,.08,.5)});say(any(['許了一個願。池底有好多別人的願望','硬幣沉下去之前轉了三圈，聽說這樣比較準','水面上晃出你的臉，看起來挺有希望的','旁邊的小孩說：「你丟歪了。」','池底有一枚硬幣上刻著「還我」']))}));
 def('swing',()=>'盪鞦韆',o=>{rest(o,-.55);P.swing9=6;sfx('whir2',.25);say(any(['腳往前一踢，風就來了','鞦韆吱吱叫，像在跟你說話','再高一點就看得到屋頂了']))});
 def('maypole','拉起彩帶轉圈',o=>wait(o,7,()=>{sfx('drum',.6);for(let i=1;i<6;i++)later(i*.7,()=>sfx('drum',.5));turn9(o,o.cx,o.cz,3.2,6.2,1.7);crowd(o.x,o.y,o.z,20,5,['拉好！不要放手！','往左！往左啦！','今年的彩帶比去年漂亮。','轉太快了啦！'],6.5)}));
 def('puppets',()=>'看木偶戲',o=>wait(o,6,()=>{const S9=any([['「大膽巨龍！把公主還來！」','「公主說她不想回去。」','「……那我可以進來坐嗎？」'],['「國王，外面有人找你。」','「說我不在。」','「他說他聽到了。」'],['「我是全大陸最強的騎士！」','「那你怕什麼？」','「……鵝。」'],['「從前從前，有一座沒有門的城堡。」','「那要怎麼進去？」','「所以這個故事很短。」']]);S9.forEach((s,i)=>later(i*2.2,()=>voice(o.x-Math.cos(o.a||0)*1.6,o.y+.6,o.z-Math.sin(o.a||0)*1.6,s,2.2)));later(6.4,()=>{sfx('cheer',.5);crowd(o.x,o.y,o.z,12,6,['再演一次！','那隻鵝是真的！','哈哈哈哈！'])})}));
 def('wish','掛上一張願望',o=>wait(o,2.4,()=>{sfx('page',.6);say('你掛上一張紙條。旁邊那張寫著：'+any(['「希望明天不要下雨。」','「希望他有看到我的信。」','「希望貓回家。」','「希望出海的人平安。」','「希望我們家的蘿蔔比隔壁大。」','「希望今年不要再打仗了。」','「希望我可以長高。」','「都好，隨便一個成真就好。」']))}));
 def('sundial','看日晷',o=>{const h=U.hour();say(day9()?'影子指著'+(h<11?'上午':h<13?'正午':'下午')+(h<11||h>=13?' '+(Math.floor(h)%12||12)+' 點':'')+'左右':'太陽下山了，日晷也下班了')});
 def('hop','跳格子',o=>wait(o,3,()=>{for(let i=0;i<7;i++)later(i*.33,()=>{sfx('land',.35)});const x=P.x,z=P.z,a=o.a||0;P.hop9={t:0,x:o.x,z:o.z,a};crowd(o.x,o.y,o.z,10,6,['踩到線了！','換我換我！','大人也會跳耶！'],3)}));
 def('laundry','幫忙收衣服',o=>wait(o,3,()=>{sfx('page',.5);say(any(['摺好了三件，有一件是斗篷，摺不起來','衣服上有太陽的味道','口袋裡掉出一枚鈕扣，你把它放回去了','有一隻襪子找不到另一隻，很常見']));crowd(o.x,o.y,o.z,10,21,['哎呀，謝謝你！','那件還沒乾喔。','你摺得比我兒子好。'])}));
 def('hive','採一點蜂蜜',o=>wait(o,5,()=>{sfx('whir2',.2);if(Math.random()<.3){BUF.run=Math.max(BUF.run,12);say('被追了！快跑！')}else{BUF.jump=Math.max(BUF.jump||0,14);say(any(['蜂蜜很甜，身體變輕了一點','蜜蜂看了你一眼，決定今天放過你']))}}));
 def('pick','摘一顆果子',o=>wait(o,3,()=>{sfx('page',.4);U.folk.give(U.cam,0);say(any(['摘到一顆還帶著露水的','樹上有一隻松鼠，牠覺得那顆是牠的','搖了一下，掉下來三顆，接到一顆']))}));
 def('garden','拔一根蘿蔔',o=>wait(o,3,()=>{sfx('thud',.4);say(any(['拔出來了！比你想的小','拔不動……拔不動……啵！','拔出一根長得像人的蘿蔔，你把它種回去了','土裡有一隻蚯蚓，向你道了早安']));crowd(o.x,o.y,o.z,9,0,['那是要拿去比賽的！','好啦，送你一根。','葉子留下來，兔子要吃。'])}));
 def('stones','把手放在石頭上',o=>wait(o,3,()=>{sfx('gem',.5);spray(o.x,o.y+1.2,o.z,[0x8fd8e0,0xc0f0e0],12,1.4,.06,1.1);say(any(['石頭是溫的','你聽見很低很低的聲音，像有人在地底下翻身','苔蘚的下面刻著一隻手，剛好跟你的一樣大','什麼也沒有發生。鳥停了一下，又開始叫']))}));
 def('saw','鋸一段木頭',o=>wait(o,1.4,()=>{sfx('knock',.5);later(.4,()=>sfx('knock',.5));spray(o.x,o.y+1,o.z,[0xd8b878,0xc09a60],9,1.8,.05,.5);o.n=(o.n||0)+1;if(o.n%4==0)crowd(o.x,o.y,o.z,9,0,['鋸歪了，不過可以當板凳。','有力氣！','小心手指頭。'])}));
 def('scarecrow','跟稻草人打招呼',o=>wait(o,1.4,()=>{o.n=(o.n||0)+1;voice(o.x,o.y+.2,o.z,o.n%9==0?'……你好。':any(['……','（帽子被風吹歪了）','（一隻烏鴉停在他的手上）','（他看起來今天心情不錯）']),2.6)}));
 // ---- in the houses
 def('oven','看看烤爐',o=>wait(o,2,()=>{sfx('fire',.5);say(any(['裡面的麵包正在長大','再三分鐘就好了。麵包師說的三分鐘通常是十分鐘','臉被烤得紅紅的']))}));
 def('bread','拿一條麵包',o=>wait(o,5,()=>{sfx('coin',.4);U.folk.give(U.cam,8);say(any(['剛出爐的，要用兩隻手換著拿','「拿去吧，這條烤太可愛了，賣不掉。」','外面很脆，裡面還是熱的']))}));
 def('dough','揉麵團',o=>wait(o,1,()=>{sfx('thud',.4);spray(o.x,o.y+1,o.z,[0xf4ecda],7,1,.07,.6);o.n=(o.n||0)+1;if(o.n%5==0)crowd(o.x,o.y,o.z,7,0,['很好，再揉一百下。','不要把它當成仇人。','你的手很適合做麵包。'])}));
 def('forge','拉風箱',o=>wait(o,1,()=>{sfx('fire',.9);spray(o.x+Math.cos(o.a||0)*1.4,o.y+1.4,o.z+Math.sin(o.a||0)*1.4,[0xffc25a,0xff8a3a,0xff5a2a,0xfff0c0],22,4,.06,.8);o.n=(o.n||0)+1;if(o.n%4==0)crowd(o.x,o.y,o.z,7,0,['夠了夠了！鐵要化掉了！','火很旺，好！','再拉，今天要打十二把鋤頭。'])}));
 def('soak','泡進熱水裡',o=>{rest({x:o.x,y:o.y-.5,z:o.z},-.75,{out:[P.x,P.z,P.y]});sfx('splash',.6);BUF.run=Math.max(BUF.run,40);say(any(['呼……全身的骨頭都在道謝','水很熱，過一下就剛好了','旁邊的人閉著眼睛說：「你也來啦。」']))});
 def('milk','擠牛奶',o=>wait(o,2,()=>{sfx('plip',.6);later(.4,()=>sfx('plip',.6));o.n=(o.n||0)+1;say(o.n%5==0?'桶子滿了！牛回頭看了你一眼，表示認可':any(['嘶——嘶——，聲音很好聽','牛甩了一下尾巴，打到你的臉','牛在嚼東西，完全不在意你']))}));
 def('lesson','舉手回答問題',o=>wait(o,4,()=>{const q=any([['大陸最北邊的長廊叫什麼？','艾夏特長廊！'],['魔法一共分幾階？','六階！'],['是誰把魔法帶回來的？','巫女！'],['三加四等於多少？','七！……大概。'],['為什麼不可以餵龍？','因為牠會記得你。']]);voice(o.x+Math.cos(o.a||0)*4,o.y,o.z+Math.sin(o.a||0)*4,'「'+q[0]+'」',2.4);later(2.3,()=>{say('你說：「'+q[1]+'」');crowd(o.x,o.y,o.z,10,6,['他怎麼知道！','答對了，坐下。','我本來要講的！'])})}));
 def('organ','彈管風琴',o=>{o.n=o.n||0;for(let i=0;i<4;i++){const n=TUNE[(o.n+i)%TUNE.length];later(i*.36,()=>{sfx('harp'+(SCALE[n]??0),.7);sfx('bell',.12)})}o.n+=4;if(o.n%12==0)crowd(o.x,o.y,o.z,14,20,['（大家安靜地聽著）','這首可以在婚禮上彈。','有一個音很勇敢。'])});
 // ---- in the halls
 def('throne',()=>'坐上王座',o=>{rest(o,-.2,{out:[o.x+Math.cos(o.a)*3.2,o.z+Math.sin(o.a)*3.2,P.y]});const r=rankOf(U.Net.me.name||'');crowd(o.x,o.y,o.z,24,r=='lord'||r=='god'?21:0,r=='lord'||r=='god'?['大人，您終於坐下來了。','大人，今天的奏章都在這裡。','全體，行禮！']:['喂！那個位子不是你坐的！','……坐一下就好，我沒有看到。','拍完照就快點下來！','你看起來滿適合的，可是還是要下來。'],4)});
 def('books','抽一本書來看',o=>{sfx('page',.6);say(any(BOOK))});
 def('desk','看桌上的紙',o=>wait(o,1,()=>{sfx('page',.5);say(any(['一封寫到一半的信：「親愛的房東，關於上個月……」','一張帳單，最下面寫著「包括你踩壞的那塊地磚」','一張畫得很認真的貓','會議筆記，整頁只有「同意」和「餓」','一份食譜，鹽的份量改了五次']))}));
 def('seat9','坐下',o=>rest(o,-.6));
 def('clock','看時鐘',o=>{const h=U.hour(),a=Math.floor(h),m=Math.floor((h-a)*60);sfx('tink',.3);say('現在是'+(a<5?'深夜':a<8?'清晨':a<12?'上午':a<14?'中午':a<18?'下午':a<22?'晚上':'深夜')+' '+(a%12||12)+' 點 '+String(m).padStart(2,'0')+' 分')});
 def('harp','彈豎琴',o=>{o.n=o.n||0;for(let i=0;i<4;i++){const n=TUNE[(o.n+i)%TUNE.length];later(i*.24,()=>sfx('harp'+(SCALE[n]??0)+'',.8))}o.n+=4;if(o.n%12==0)crowd(o.x,o.y,o.z,14,20,['好好聽。','這首我奶奶也會彈。','再一首！','你彈錯了一個音，不過我喜歡。'])});
 def('armour','敲敲盔甲',o=>wait(o,1,()=>{sfx('clang',.5);say(any(['裡面是空的……應該','盔甲晃了一下，又站好了','頭盔裡有一個鳥窩','胸口刻著一行小字：「洗過，不要再洗」']))}));
 def('bunks','躺一下',o=>{rest(o,-1.15);say('（按移動鍵起來）')});
 def('casks','倒一杯',o=>wait(o,3,()=>{sfx('bubble',.6);U.folk.give(U.cam,3);say('倒了一杯果汁。桶子上寫著「不是酒」')}));
 def('dice','擲骰子',o=>wait(o,1.4,()=>{sfx('dice',.9);const a=1+Math.random()*6|0,b=1+Math.random()*6|0,c=1+Math.random()*6|0,d=1+Math.random()*6|0;later(.45,()=>say('你擲出 '+(a+b)+' 點，對面擲出 '+(c+d)+' 點。'+(a+b>c+d?'你贏了！':a+b<c+d?'你輸了，喝一杯。':'平手，再來。')))}));
 def('map','看地圖',o=>{sfx('page',.5);say(where(P))});
 def('niche','祈禱',o=>wait(o,2,()=>{sfx('gem',.3);say(any(['燭火安靜地晃了一下','你許了一個願，沒有說出來','有人在旁邊放了一塊餅乾，大概是給觀察者的']))}));
 def('candles','點一支蠟燭',o=>wait(o,1.4,()=>{sfx('ignite',.3);spray(o.x,o.y+1.4,o.z,[0xffc25a,0xffe0a0],5,.8,.06,.8);say(any(['又多了一點光','蠟燭點起來了，旁邊那支也跟著亮了一點']))}));
 def('portrait','看畫像',o=>say(any(['畫裡的人眼睛好像在跟著你','右下角有簽名，寫得像一隻蝦子','畫框後面夾著一張買菜的清單','聽說本人比較矮'])));
 def('hearth','靠近爐火',o=>wait(o,1.5,()=>{sfx('fire',.7);BUF.run=Math.max(BUF.run,25);say(any(['手暖起來了，腳步也輕了','木柴裂開，跳出一顆火星','爐子旁邊掛著一雙還沒乾的襪子']))}));
 def('chest','打開箱子',o=>{if(o.n){say('裡面已經空了');return}o.n=1;sfx('coin',.7);const g=any([0,8,18,17,20,null,null]);if(g!==null)U.folk.give(U.cam,g);say(g===null?any(['裡面是另一把鑰匙，開的不是這個箱子','一箱麵包金幣，已經硬到可以當磚頭','整箱都是襪子']):'箱子裡有東西可以拿走')});
 // ---- 巫女商會
 const GOOD=['月光草','龍鱗片','晶石','羊皮紙'],quote=()=>{const n=day();return GOOD.map((g,i)=>{const a=40+Math.round(seeded(n,i)*90),b=40+Math.round(seeded(n-1,i)*90);return g+' '+a+(a>=b?' ▲':' ▼')+Math.abs(a-b)}).join('　')};
 def('price','看今天的牌價',o=>{sfx('page',.4);say(quote())});
 def('crystal9','問水晶球價錢',o=>wait(o,2,()=>{sfx('gem',.6);const i=Math.random()*4|0,n=day();say('「'+GOOD[i]+'，現在 '+(40+Math.round(seeded(n,i)*90))+' 枚。'+any(['預測要另外付錢。','我只報價，不負責。','不要用手指戳我。','下一位。'])+'」')}));
 K.crystal=K.crystal9;def('trade','加入喊價',o=>wait(o,1.2,()=>{sfx('coin',.5);crowd(o.x,o.y,o.z,8,6);const i=Math.random()*4|0,v=40+Math.random()*90|0;say('「'+GOOD[i]+' '+v+' 枚！」'+any(['「我收！」','「賣！賣！全部賣！」','「太貴了，你去問水晶球。」','「成交。你剛才摸帽子了。」','全場安靜了一秒，然後喊得更大聲','一隻紙鳥撞到你的臉，上面寫著「不要」']))}));
 def('scale','把口袋裡的東西放上秤',o=>wait(o,1.4,()=>{sfx('tink',.6);const g=U.folk.item();say(g?'「'+g.n+'，值 '+(3+Math.random()*40|0)+' 枚。要賣嗎？……不賣就拿走，後面有人排隊。」':'秤說你的口袋裡有 0.3 斤的灰塵和一點煩惱')}));
 def('deal','看交易單',o=>wait(o,.8,()=>{sfx('page',.5);say(any(['「徵：會自己走路的月光草。已經走掉的不要。」','「售：掃帚三支，飛得回來。」','「徵：龍鱗，論片。龍的同意書請一併附上。」','「售：二手水晶球，看過的東西會自己忘記。」','「合夥開店，缺一位不怕火的。」','「南邊來的貨船到了，貨沒到，請船東到五號櫃台。」']))}));
 def('deed','抽一份契約來看',o=>wait(o,.8,()=>{sfx('page',.6);say(any(['「甲方同意把影子借給乙方三天，乙方不得轉借。」','「本契約以羽毛筆簽署，鴿子毛無效。」','「第七條：請見第八條。第八條：還沒寫。」','「利息以餅乾支付，每月一盒。」']))}));
 def('lot',o=>o.b?'再加價':'舉手出價',o=>wait(o,1.2,()=>{sfx('coin',.6);if(!o.b){o.b=10+Math.random()*20|0;o.it=any(LOT);o.c9=0}o.b+=5+Math.random()*12|0;o.c9++;if(Math.random()<.2+o.c9*.13){say(Math.random()<.6?'「'+o.it+'，'+o.b+' 枚，成交！」……你想了想口袋，默默把手放下':'「'+o.it+'，'+o.b+' 枚，成交！」後面那位摸了帽子，被她買走了');crowd(o.x,o.y,o.z,12,6);o.b=0}else say('「'+o.it+'，'+o.b+' 枚！還有沒有人？」')}));
 def('brew','攪一攪大釜',o=>wait(o,3,()=>{const q=Math.random()*4|0;sfx('bubble',.9);spray(o.x+Math.cos(0),o.y+1.6,o.z,[[0x6ae08a,0xc0ffd0],[0xc070f0,0xf0d0ff],[0xf0c050,0xfff0c0],[0x5ac0e8,0xd0f4ff]][q],22,3.2,.12,1.1);if(q==0){BUF.jump=30;say('冒出綠色的泡泡，你的身體變輕了')}else if(q==1){BUF.run=40;say('冒出紫色的泡泡，腳自己想跑')}else if(q==2){BUF.swim=60;say('冒出金色的泡泡，你覺得自己是一條魚')}else say('冒出藍色的泡泡。什麼都沒發生，但是看管的人瞪了你一眼')}));
 def('owl','請貓頭鷹送信',o=>wait(o,6,()=>{sfx('page',.6);say('貓頭鷹叼著信，看了一眼地址，嘆了口氣，飛走了');later(38,()=>{sfx('chirp',.4);say('一封回信掉在你頭上：'+any(MAIL))})}));
 let ride=0;def('brooms','借一支掃帚',o=>{if(ride>0){say('一次只能借一支');return}ride=25;sfx('whir2',.8);U.setFly(true);P.y+=1.2;say('掃帚飛起來了！二十五秒後要還')});
 def('safe','看看金庫',o=>wait(o,2,()=>{if(!crowd(o.x,o.y,o.z,9,0,['看可以，摸不行。','要三位巫女一起唸咒才會開。今天有一位請假。','別靠那麼近，它會咬人。','你在數金塊對不對？我也數過，每次都不一樣。']))say('鎖上面有三個手印的形狀')}));
 // ---- doors of houses
 const door=()=>{let b=null,bd=2.1;const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const L=DOORS.get((Math.floor(P.x/8)+i)*8192+Math.floor(P.z/8)+j);if(L)for(const o of L){const d=Math.hypot(o[0]-P.x,o[1]-P.z);if(d<bd&&fx*o[2]+fz*o[3]>.62&&Math.abs(hy(o[0],o[1])-P.y)<1.6&&whole(o[0]+o[2]*.9,P.y+1.2,o[1]+o[3]*.9)){bd=d;b=o}}}return b};
 const knock={x:0,z:0,say:()=>'敲門',go(){const o=knock.o,n=performance.now();sfx('knock',.8);if(o.t>n)return;o.t=n+4200;const k=o.n=(o.n||0)+1;later(1,()=>{const y=hy(o[0],o[1]);voice(o[0]+o[2]*.5,y,o[1]+o[3]*.5,k>3?any(['你到底要幹嘛！','再敲我就不開門了！……我本來就沒有要開。','我搬走了！','（窗戶關起來了）']):any(KNOCK[night()?1:0]),3.8)})}};
 // ---- a line in the water, wherever there is water in front of you
 let F=null,line=null,bob=null;const water=(d)=>{const x=P.x-Math.sin(P.yaw)*d,z=P.z-Math.cos(P.yaw)*d;return hy(x,z)<-1.2&&sea(x,z)<3?[x,z]:null};
 const reel=()=>{F=null;if(bob){bob.visible=line.visible=false}};
 const best=()=>{try{return JSON.parse(localStorage.getItem('talva-fish')||'{}')}catch{return{}}};
 const cast={say:()=>!F?'甩竿釣魚':F.bite>0?'拉！':'收線',go(){if(!F){const w=water(7)||water(5);if(!w)return;if(!bob){bob=new T.Mesh(new T.SphereGeometry(.13,8,6),new T.MeshLambertMaterial({color:0xd23a2a}));line=new T.Line(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(new Float32Array(6),3)),new T.LineBasicMaterial({color:0xe8e4d8}));line.frustumCulled=false;U.S.add(bob,line)}F={x:w[0],z:w[1],t:3+Math.random()*7,bite:0,px:P.x,pz:P.z};bob.visible=line.visible=true;sfx('swing',.5);later(.4,()=>sfx('plip',.6));say('把線甩出去了，等浮標沉下去再拉');return}
   if(F.bite>0){sfx('splash',.8);spray(F.x,.2,F.z,[0xdff4fa,0x9fd8e8],20,4,.12,.7);if(Math.random()<.22)say('釣到'+any(JUNK));else{const f=FISH[Math.min(FISH.length-1,Math.floor(Math.random()**1.5*FISH.length))],c=Math.round(f[1]+(f[2]-f[1])*Math.random()**2),b=best(),r=b[f[0]]||0;if(c>r){b[f[0]]=c;try{localStorage.setItem('talva-fish',JSON.stringify(b))}catch{}}say('釣到一條'+f[0]+'，'+c+' 公分'+(c>r&&r?'！破了你自己的紀錄（'+r+' 公分）':c>r?'！這是你的第一條'+f[0]:''));crowd(P.x,P.y,P.z,12,6,['大尾！','今天晚上有魚湯了！','運氣不錯嘛。'],3)}}else say(any(['收線，餌還在','太早拉了，魚笑了一下']));reel()}};
 const around=()=>{if(P.ship||P.fly||P.swim||P.air||P.ug||P.cave||U.gun?.id||MODE.ev)return null;if(F)return cast;const d=door();if(d){knock.o=d;return knock}return P.pitch<.35&&(water(5)||water(7))&&P.y<9?cast:null};
 const env={read:()=>any(BOOK),where:()=>where(P),sfx:(n,v)=>sfx(n,v),hearts:(x,y,z)=>spray(x,y+.2,z,[0xf06a8a,0xffb0c4],7,1.6,.09,.9),spark(pl){sfx('gem',.9);const x=pl.x-Math.sin(pl.yaw)*2,z=pl.z-Math.cos(pl.yaw)*2;for(let i=0;i<5;i++)later(i*.12,()=>spray(x,pl.y+2+i*2.4,z,[0xf0c050,0xb98af0,0x8af0e0,0xffffff],16,5,.13,1.2));crowd(x,pl.y,z,20,6,['好漂亮！','一階的，一階的，沒事。','哇！'],3)}};
 return{around,env,where,tick(d){if(P.spin9){const q=P.spin9;q.t-=d;q.a+=q.v*d/q.r*2;if(q.t<=0||P.fly||MODE.ev)P.spin9=null;else{const x=q.x+Math.cos(q.a)*q.r,z=q.z+Math.sin(q.a)*q.r;P.yaw-=q.v*d/q.r*2;P.x=x;P.z=z}}if(P.hop9){const q=P.hop9;q.t+=d;if(q.t>2.3||MODE.ev)P.hop9=null;else{const u=q.t/2.3*6.6;P.x=q.x+Math.cos(q.a)*u;P.z=q.z+Math.sin(q.a)*u;P.y=hy(P.x,P.z)+Math.abs(Math.sin(u*3.1416/1.1))*.5}}if(P.swing9&&P.sit){P.sit.eye=-.55+Math.abs(Math.sin(performance.now()*.0016))*.35;P.pitch+=Math.cos(performance.now()*.0016)*d*.16}else P.swing9=0;if(ride>0){ride-=d;if(ride<=0||!P.fly){ride=0;if(P.fly){U.setFly(false);P.air=true}say('掃帚自己飛回去了')}}
  if(F){if(Math.hypot(P.x-F.px,P.z-F.pz)>3||U.gun?.id||MODE.ev||P.ship){reel();return}F.t-=d;if(F.bite>0){F.bite-=d;if(F.bite<=0){F.t=3+Math.random()*7;say('魚跑掉了，浮標又浮上來了')}}else if(F.t<=0){F.bite=1.5;sfx('plip',1)}const T9=performance.now()/1000,y=.05+Math.sin(T9*2)*.05-(F.bite>0?.28+Math.sin(T9*22)*.1:0);bob.position.set(F.x,y,F.z);const q=line.geometry.attributes.position;q.setXYZ(0,P.x-Math.sin(P.yaw)*1.1+Math.cos(P.yaw)*.4,P.y+1.9,P.z-Math.cos(P.yaw)*1.1-Math.sin(P.yaw)*.4);q.setXYZ(1,F.x,y+.1,F.z);q.needsUpdate=true}}}}
