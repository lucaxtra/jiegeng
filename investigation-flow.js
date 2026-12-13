// 单人 v1.4 第七幕与终局。分支条件采用剧本 §5.1。
function flowElement(tag,className,html){
 const el=element(tag,className);
 el.innerHTML=html;
 document.body.append(el);
 return el;
}
const investigationUI=flowElement('div','investigation-ui',`
 <button id="investigation-map">返回地图</button>
 <button id="investigation-replay">回看现场</button>
 <button id="investigation-continue" hidden>去找江梨</button>
 <button id="investigation-evidence">证据板</button>
 <button id="arch-open">群聊考古</button>
 <button id="investigation-judge">去图书馆找她</button>`);
investigationUI.hidden=true;
const judgement=flowElement('section','judgement-screen',`
<div class="judgement-layout">
 <aside class="library-view"><p>她站在门口，包在肩上。<br>她没有回头。</p></aside>
 <section class="judgement-panel final-phone">
  <header><time>16:55</time><strong id="final-contact">江梨 <span>正在输入…</span></strong><span class="judgement-clock" id="judgement-clock">05:00</span></header>
  <div id="final-log" class="chat-log" aria-live="polite"></div>
  <div id="final-choices">
   <button class="accusation-option" type="button" data-accuse="jiang">可能真的是你想多了。</button>
   <button class="accusation-option" type="button" data-accuse="guyan">是顾晏。从头到尾都是他。</button>
   <button class="accusation-option" type="button" data-accuse="wudi-song">是吴迪和宋璐。</button>
   <button type="button" id="attach-open">从证据板添加　0 / 3</button>
   <div id="follow-up" aria-live="polite"></div>
   <div class="judgement-actions"><button type="button" id="judgement-back">返回搜证</button><button type="button" id="judgement-silent">保持沉默</button><button type="button" class="primary" id="judgement-submit" disabled>发送</button></div>
  </div>
  <form id="echo-form" hidden><input aria-label="回复速通plus" placeholder="说点什么…" autocomplete="off"><button type="submit">发送</button></form>
  <button type="button" id="final-next" hidden>继续　›</button>
 </section>
</div>`);judgement.hidden=true;
const attachments=flowElement('dialog','attachment-sheet',`
 <header><strong>选择附件</strong><time id="attachment-clock">05:00</time></header>
 <nav id="attachment-tabs" aria-label="附件类型">
  <button type="button" data-kind="links">证据链</button>
  <button type="button" data-kind="cards">单条证据</button>
 </nav>
 <div id="attachment-guide">
  <div id="sent-directions" class="direction-row"></div>
  <p id="attachment-tip" role="status"></p>
 </div>
 <div id="attachment-list"></div>
 <footer><span id="attachment-count"></span><button type="button" id="attachment-investigate">返回搜证</button><button id="attach-close" type="button">完成</button></footer>`);
const ending=flowElement('section','ending-screen','<div class="investigation-card"><small class="ending-kind" id="ending-kind"></small><h2 id="ending-title"></h2><div class="ending-body" id="ending-body"></div><div class="ending-mono" id="ending-mono"></div><div class="ending-actions"><button type="button" id="truth-open" hidden>查看新消息</button><button type="button" id="ending-back">结局收集</button><button type="button" id="ending-restart">再试一次</button></div></div>');ending.hidden=true;
const collectedEvidence=new Set();
const attached=new Set();
const markedGroupMessages=new Set();
let investigationActive=false, chosenAccusation=null, judgeTimer=null, terminalStarted=false;
let metLi=false;
// 同一条线索在调查、连线和终局共用一份记录。
const evidence={
  E01: {
    t:'E01 · 校医室小票', d:'校医室小票上的日期是 9 月 6 日。',
    time:'9 月 6 日', source:'第二幕 · 放大江梨的餐盘照，拍清校医室小票',
    message:'你进群那天就去了校医室。'
  },
  E02: {
    t:'E02 · 申请表一角', d:'餐盘旁对折的纸上露出日期 9 月 18 日。',
    time:'9 月 18 日', source:'第二幕 · 放大江梨的餐盘照，拍清申请表一角',
    message:'你 9 月 6 日就把表带在身上了。'
  },
  E03: {
    t:'E03 · 带饭', d:'顾晏：她每顿都这样。我给她带过饭，她不要。',
    time:'9 月 6 日 · 食堂群聊', source:'第二幕 · 记住顾晏说给江梨带过饭的消息',
    message:'他说他给你带过饭。他连这个都要说给我们听。'
  },
  E04: {
    t:'E04 · 内耗', d:'顾晏：没什么，她最近有点内耗，敏感期，新来的多担待 🙂',
    time:'9 月 8 日 · 顾晏私聊', source:'第三幕 · 私聊顾晏时选「她怎么了？」',
    message:'「内耗」这个词，是他先说的。'
  },
  E05: {
    t:'E05 · 十点半', d:'顾晏：谁不见人了，我十点半就到啦。前面拷课件那阵没赶上，下午展示我可看全了 🙂',
    time:'9 月 13 日 18:20', source:'打开手机，回看群聊 9 月 13 日 18:20 的庆功消息，右键或长按记住顾晏说「我十点半就到啦」的那句。',
    message:'你说他十点半才到。可顺序是 08:47 改的。'
  },
  E06: {
    t:'E06 · 敏感', d:'9 月 16 日 18:40 · 顾晏私聊「女孩子嘛，敏感。你别学她。」',
    time:'9 月 16 日 18:40', source:'第五幕 · 私聊顾晏时选「你觉得她为什么想太多？」',
    message:'「女孩子嘛，敏感。你别学她。」'
  },
  E07: {
    t:'E07 · 撤回预览', d:'9 月 17 日 01:15 · 江梨：'+withdrawFragment,
    time:'9 月 17 日 01:15', source:'第六幕 · 在三秒内拍下撤回预览',
    message:'你撤回的那半句，我看到了。'
  },
  E08: {
    t:'E08 · 展示顺序修改记录', d:'9 月 13 日 08:47　修改人：GU　备注：给第三块多留点准备时间。',
    time:'9 月 13 日 08:47', source:'第七幕 · 打印店的柜台电脑',
    message:'08:47，GU，备注：给第三块多留点准备时间。'
  },
  E09: {
    t:'E09 · 「敏感」溯源', d:'去年 11 月 · 贴吧　江梨：宋璐就是太敏感了，哈哈哈。',
    time:'去年 11 月', source:'群聊考古 · 搜「敏感」',
    message:'「敏感」这个词，最早是你说的。对宋璐。'
  },
  E10: {
    t:'E10 · 最后一句', d:'每一段群聊的最后一条，都是顾晏。之后平均冷场 40 秒。',
    time:'群聊收尾记录', source:'图书馆门口与黎朝谈完，或记住顾晏的三条话题收尾后查看证据板',
    message:'每一段群聊，最后一句都是他。'
  },
  E11: {
    t:'E11 · 申请表领取记录', d:'教务处 · 9 月 12 日，江梨，申请表一份。',
    time:'9 月 12 日', source:'第七幕 · 教务处的柜台领取登记簿',
    message:'你 9 月 12 日就去领了表。'
  },
  echo: {
    t:'吴迪的「戏多」', d:'9 月 16 日 · 吴迪：她是不是有点太敏感了 🙂 梨就是戏多。',
    time:'9 月 16 日 · 群聊', source:'群聊考古 · 搜「戏多」',
    message:'吴迪把「敏感」和「戏多」放在了同一句话里。'
  },
  review: {
    t:'复核检索记录', d:'旧群里有人问复核进展。顾晏回：「结果出来前，先别替谁说话。」记录里没有申请人姓名。',
    time:'旧群聊', source:'群聊考古 · 找到宿舍走廊的旧公示后，搜「复核」',
    message:'顾晏在旧群里提过复核，记录里没有申请人的名字。'
  },
};
function collectEvidenceId(id){
 if(!evidence[id])return;
 collectedEvidence.add(id);
 updateEvidenceCount();
}
function updateEvidenceCount(){
 $('investigation-evidence').textContent='证据板（'+collectedEvidence.size+'）';
}
function checkLastReplies(){
 if(collectedEvidence.has('E10'))return;
 if(metLi){
   collectEvidenceId('E10');
   return;
 }
 // 除时间戳前的末句外，部分话题由顾晏收尾后还有其他人的简短附和。
 const endings=new Set();
 for(const segment of [assignmentLines,celebrationRows,absenceStart]){
   const closing=segment.slice().reverse().find(([name])=>name==='顾晏');
   if(closing)endings.add(closing[1]);
 }
 let last='';
 for(const row of threads[group].rows){
   if(row.classList.contains('chat-time')){
     if(last)endings.add(last);
     last='';
   }else if(row.classList.contains('chat-row')){
     last=row.querySelector('.chat-name')?.textContent==='顾晏'
       ?row.querySelector('.chat-bubble').textContent.trim():'';
   }
 }
 if(last)endings.add(last);
 if([...endings].filter(text=>markedGroupMessages.has(text)).length>=3)collectEvidenceId('E10');
}

const visitLines={
 教室:[
  ['','第三排靠窗的座位。桌肚里有一盒胃药，和一张揉皱的草稿纸。'],
  ['','草稿纸上写着：「第三块，第四版，还是不对。」'],
  ['','黑板旁边贴着展示顺序表。第三块在最后一个。'],
  ['','后排两个同学在小声说话。'],
  ['后排一个同学','她那天是不是哭了？'],
  ['后排另一个同学','不知道，反正讲完就下去了。']
 ],
 食堂:[
  ['食堂阿姨','那个天天吃土豆丝的姑娘啊，最近都不来了。'],
  ['食堂阿姨','她上次还问我，胃药能不能刷饭卡。']
 ],
 宿舍走廊:[
  ['','江梨门口贴着一张搬寝条，日期空着。'],
  ['','宋璐从楼梯口上来，看见你，停了一下。'],
  ['宋璐','你也要搬？'],
  ['沈以','不是。你知道江梨要交表吗？'],
  ['宋璐','……知道。'],
  ['宋璐','她去年也是这么看我的。'],
  ['宋璐','算了。你别管了。'],
  ['','宋璐回宿舍，关门。没有更多解释。']
 ],
 打印店:[
  ['','打印店的电脑还开着。教务系统没有退。'],
  ['','屏幕亮着，教务系统停在记录页面。'],
  ['','顾晏在群里说，他十点半才到。']
 ],
 教务处:[
  ['','教务处的窗口贴着：今日 17:00 下班。'],
  ['','柜台上摊着一本领取登记簿。']
 ],
 图书馆:[
  ['','江梨坐在靠窗的位置。'],
  ['','桌上摊着那张表，签名栏空着。'],
  ['','她低头看着手机，屏幕上是群聊输入框。']
 ]
};
const libraryFinalLines=[
  ['16:40','你走到她对面坐下。'],
  ['','她把表放进包里，拉上拉链。'],
  ['16:55','她站起来，把包背上，走到门口，又停下。'],
  ['','她没有回头。']
];
const visitHistory=new Set(), seenSites=new Set();
let visitMinutes=900, visitPlace='', visitIndex=0, currentLines=[], libraryCommitted=false, libraryAutoOpened=false;
const visitLayer=flowElement('section','visit-layer',`
 <div class="intro-dialogue">
  <b id="visit-name"></b><div id="visit-line" aria-live="polite"></div>
  <div id="library-choices" hidden>
   <button type="button" id="ask-li">跟黎朝说话</button>
   <button type="button" id="skip-li">进去找江梨</button>
  </div>
  <div id="library-actions" hidden>
   <button type="button" id="library-back">返回地图</button>
  </div>
  <small id="visit-next">点击继续　›</small>
 </div>`);
visitLayer.hidden=true;
const visitClock=document.createElement('time');
investigationUI.prepend(visitClock);
const placeCards=document.querySelectorAll('#map [data-place]');
function updateVisitClock(){
 visitClock.textContent=Math.floor(visitMinutes/60)+':'+String(visitMinutes%60).padStart(2,'0');
 for(const card of placeCards){
   const place=card.dataset.place;
   card.querySelector('small').textContent=place==='图书馆'?'查看现场':visitHistory.has(place)?'已到访 · 不再计时':'首次到访 · 20 分钟';
 }
}
function beginInvestigation(){
 rewind.reachAct(7);
 $('phone-continue').classList.remove('show');
 $('intro-phone').classList.add('lowered');
 setTimeout(()=>{
   $('intro').classList.remove('show');
   enterInvestigation();
   placeCards[0].focus({preventScroll:true});
 },600);
}
function showMap(){
 updateMapGoal();
 hotspotArea.hidden=true;
 $('map').classList.add('show');
 $('investigation-judge').hidden=false;
 for(const id of ['investigation-map','investigation-replay','investigation-continue'])$(id).hidden=true;
}
function leaveScene(){
 if(!investigationActive||libraryCommitted)return;
 closeVisit();
 if(visitPlace!=='图书馆'&&visitMinutes>=1000&&!libraryAutoOpened){
   libraryAutoOpened=true;
   startVisit('图书馆');
   return;
 }
 showMap();
 for(const card of placeCards)if(card.dataset.place===visitPlace)card.focus();
}
function enterInvestigation(){
 document.body.classList.add('exploring');
 $('launch').hidden=false;
 investigationActive=true;
 investigationUI.hidden=false;
 updateEvidenceCount();
 updateVisitClock();
 showMap();
}
function renderVisitLine(){
 const [name,text]=currentLines[visitIndex];
 $('visit-name').textContent=name;
 $('visit-line').textContent=text;
 if(name==='16:40'||name==='16:55')visitClock.textContent=name;
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
   $('visit-line').animate?.([{opacity:0,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:240});
}
function startVisit(place,replay=false){
 if(!investigationActive||!visitLayer.hidden||libraryCommitted)return;
 prepareSceneArt(place);
 $('map').classList.remove('show');
 for(const id of ['investigation-map','investigation-replay','investigation-continue'])$(id).hidden=true;
 sceneArt.classList.toggle('dorm',place==='宿舍走廊');
 sceneArt.classList.toggle('library',place==='图书馆');
 sceneArt.querySelector('h1').textContent=place;
 visitPlace=place;
 $('investigation-judge').hidden=place==='图书馆';
 if(place==='图书馆'&&visitMinutes>=1000)libraryAutoOpened=true;
 if(place!=='图书馆'&&!visitHistory.has(place)){
   visitHistory.add(place);
   visitMinutes=Math.min(1000,visitMinutes+20);
   updateVisitClock();
 }
 $('library-choices').hidden=true;
 $('visit-next').hidden=false;
 $('library-actions').hidden=place!=='图书馆';
 if(seenSites.has(place)&&!replay&&(place!=='图书馆'||metLi))return enterScene();
 visitIndex=0;
 visitLayer.hidden=false;
 document.body.classList.add('visiting');
 visitLayer.tabIndex=-1;
 visitLayer.focus({preventScroll:true});
 if(place==='图书馆'){
   $('visit-name').textContent='图书馆门口';
   $('visit-line').textContent='黎朝站在门边。';
   $('library-choices').hidden=false;
   $('visit-next').hidden=true;
   return;
 }
 currentLines=visitLines[place];
 renderVisitLine();
}
function enterLibrary(talk){
 $('library-choices').hidden=true;
 $('visit-next').hidden=false;
 const lines=[];
 if(talk){
   lines.push(['沈以','你觉得顾晏是什么样的人？'],['黎朝','我说了，你就信？'],
     ['黎朝','你自己数。谁每次都是最后一句。'],['黎朝','数完别来问我。']);
   if(collectedEvidence.has('E05')||collectedEvidence.has('E06'))
     lines.push(['黎朝','……你数过了。'],['黎朝','那就别问我。']);
 }
 currentLines=lines.concat(visitLines.图书馆);
 visitLayer.focus({preventScroll:true});
 renderVisitLine();
}
function canAdvanceVisit(){
 return !visitLayer.hidden&&phonePanel.hidden&&archPanel.hidden&&!board.open&&!$('visit-next').hidden&&!objectDialog.open;
}
function advanceVisit(){
 if(!canAdvanceVisit())return;
 if(currentLines[visitIndex][0]==='黎朝'&&currentLines[visitIndex+1]?.[0]!=='黎朝')metLi=true;
 if(++visitIndex<currentLines.length)return renderVisitLine();
 closeVisit();
 if(libraryCommitted)showJudgement();
 else enterScene();
}
function closeVisit(){
 visitLayer.hidden=true;
 document.body.classList.remove('visiting');
}
function enterScene(){
 seenSites.add(visitPlace);
 showHotspots(visitPlace);
 for(const id of ['investigation-map','investigation-replay'])$(id).hidden=false;
 $('investigation-continue').hidden=visitPlace!=='图书馆';
 $('scene-hotspot-buttons').firstElementChild.focus({preventScroll:true});
}
function returnFromLibrary(){
 libraryCommitted=false;
 updateVisitClock();
 leaveScene();
}
$('library-back').onclick=returnFromLibrary;
$('investigation-continue').onclick=()=>{
 hideHotspots();
 libraryCommitted=true;
 $('investigation-continue').hidden=true;
 $('library-actions').hidden=false;
 $('visit-next').hidden=false;
 currentLines=libraryFinalLines;
 visitIndex=0;
 visitLayer.hidden=false;
 document.body.classList.add('visiting');
 visitLayer.focus({preventScroll:true});
 renderVisitLine();
};
visitLayer.onclick=e=>{if(!e.target.closest('button'))advanceVisit()};
$('ask-li').onclick=()=>enterLibrary(true);
$('skip-li').onclick=()=>enterLibrary(false);
document.addEventListener('keydown',e=>{
 if(!canAdvanceVisit()||!['Enter',' '].includes(e.key)||e.target.closest('button'))return;
 e.preventDefault();
 e.stopImmediatePropagation();
 if(!e.repeat)advanceVisit();
},true);
for(const card of placeCards)card.onclick=()=>startVisit(card.dataset.place);
$('investigation-map').onclick=leaveScene;
$('investigation-replay').onclick=()=>startVisit(visitPlace,true);
$('investigation-judge').onclick=()=>startVisit('图书馆');
function showJudgement(){
 if(!investigationActive)return;
 investigationActive=false;
 document.body.classList.remove('exploring');
 investigationUI.hidden=true;
 $('launch').hidden=true;
 terminalStarted=true;
 judgement.hidden=false;
 startFinalChat();
 $('judgement-back').focus({preventScroll:true});
}
function returnToInvestigation(){
 if(!terminalStarted||finalSent)return;
 finalTimeRemaining=Math.max(0,finalDeadline-(pausedAt??rewind.now()));
 cancelAnimationFrame(judgeTimer);
 terminalStarted=false;
 pausedAt=null;
 judgement.hidden=true;
 libraryCommitted=false;
 enterInvestigation();
 document.querySelector('[data-place="图书馆"]').focus({preventScroll:true});
}
$('judgement-back').onclick=returnToInvestigation;
const finalChats={
 ne:[['沈以','可能真的是你想多了。'],['江梨','……'],['江梨','嗯。'],['江梨','我也觉得。'],[null,'（她把手机放回口袋。）'],['江梨','谢谢你啊，沈以。'],['江梨','你是这个群里，唯一一个还愿意跟我说这些的人。']],
 ce:[['沈以','就这？她就是太敏感了，你们也差不多 🙂'],[null,'（群里安静了很久。）'],['吴迪','？'],['宋璐','……'],['顾晏','新同学今天心情不好，大家别在意 🙂']],
 de:[['沈以','是顾晏。从头到尾都是他。'],['江梨','……'],['江梨','你为什么现在才说？'],[null,'（你打了很多字，又删掉。）'],['江梨','算了。'],['江梨','谢谢你。真的。'],[null,'（她走向教务处。）'],['顾晏','你都知道了？'],[null,'顾晏邀请你加入群聊「速通plus」。']],
 te:[['沈以','是顾晏。从头到尾都是他。'],[null,'（群里安静了 10 秒。）'],['吴迪','？'],['宋璐','你有证据吗？'],['顾晏','新同学，话不能乱说 🙂'],[null,'（江梨低头看着手机，没有抬头。）'],[null,'你思考了一会，退出了群聊。']],
 he:[['沈以','是顾晏。从头到尾都是他。'],[null,'（群里安静了很久。）'],['顾晏','……新同学是不是误会了什么 🙂'],[null,'十分钟后'],[null,'顾晏退出群聊。']],
 we:[['沈以','是吴迪和宋璐。'],['江梨','……'],['江梨','吴迪是嘴欠。宋璐……'],['江梨','宋璐以前是我最好的朋友。'],[null,'（她低头看着屏幕，很久。）'],['江梨','你说得对。是他们。'],[null,'（她低头，看了一眼包里的表。）']],
 be:[['沈以','是吴迪和宋璐。一个起头，一个递话。'],['吴迪','？'],['宋璐','我递什么了？'],[null,'（群里乱起来。江梨看着屏幕，没有再看你。）']],
 timeout:[[null,'9月18日 周三 17:00'],[null,'教务处关门。']]
};
let finalSent=false,finalDeadline=0,finalRevision=0;
function isFinalGroup(key){return ['ce','te','he','be'].includes(key)}
function loadFinalLog(id){
 const log=$('final-log');
 log.replaceChildren(...(id?copyThread(id):[]));
 log.querySelectorAll('.chat-row').forEach(row=>row.classList.add('history'));
 log.scrollTop=log.scrollHeight;
}
function appendFinalLine([name,text]){
 const log=$('final-log');
 log.append(name?chatRow([name,text]):element('div','chat-time',text));
 log.scrollTop=log.scrollHeight;
}
function startFinalChat(){
 syncLinks();
 finalSent=false;
 $('final-choices').hidden=false;$('final-next').hidden=true;
 $('echo-form').hidden=true;
 $('echo-form').reset();
 $('judgement-submit').textContent='发送';
 $('judgement-submit').disabled=true;
 judgement.querySelectorAll('[data-accuse]').forEach(b=>{
   b.setAttribute('aria-pressed','false');
   b.textContent=b.dataset.original;
 });
 updateDraft();
 $('final-contact').innerHTML='江梨 <span>正在输入…</span>';
 judgement.querySelector('time').textContent='16:55';
 loadFinalLog('dm');
 appendFinalLine([null,'9月18日 周三 16:55']);
 appendFinalLine([null,'（已经三分钟了。她打好了，又删掉。）']);
 appendFinalLine([null,'（她不是在等你劝她。她是在等一个不发的理由。）']);
 startJudgeClock(finalTimeRemaining);
}
const privateOnly=new Set(['E09','label','withdrawal','medicine','move']);
function attachmentText(id){
 return (ruleById.get(id)??evidence[id]).message;
}
function attachmentName(id){
 return ruleById.get(id)?.title??shortEvidenceTitle(id);
}
function renderSelectionGuide(){
 const missing=missingDirections(attached);
 const available=missingDirections(foundLinks.keys());
 renderDirections($('sent-directions'),missing);
 const need=missing.map(id=>directions[id]).join('、');
 const tip=$('attachment-tip');
 if(!missing.length)tip.textContent='三类证据链已选齐。最后的判断和你在群里的选择也会影响结局。';
 else if(available.length)tip.textContent='缺「'+available.map(id=>directions[id]).join('、')+'」的证据链。点「返回搜证」补连，倒计时会暂停。';
 else if(attached.size===3)tip.textContent='还缺「'+need+'」。点已选附件取消，再换成对应的证据链。';
 else tip.textContent='单卡和整链都占一格。想破局，三类证据链各选一条。';
 const draft=$('follow-up');
 if(!chosenAccusation)draft.textContent='先选一句话，再选附件。要破局，三类证据链各发一条。';
 else if(!missing.length)draft.textContent='三类证据链已选齐。';
 else draft.textContent=(attached.size<3?'江梨可能会问「还有吗？」':'')+'还缺 '+need+' 的证据链。';
}
function updateDraft(){
 const count=attached.size;
 $('attachment-count').textContent='已选 '+count+' / 3';
 $('attach-open').textContent=count?'已选 '+count+' / 3 · '+[...attached].map(attachmentName).join('、'):'添加证据链或单条证据　0 / 3';
 for(const button of $('attachment-list').querySelectorAll('[data-id]')){
   const active=attached.has(button.dataset.id);
   button.setAttribute('aria-pressed',String(active));
   button.disabled=!active&&count===3;
 }
 renderSelectionGuide();
 if(chosenAccusation){
   const key=computeEndingKey();
   $('judgement-submit').textContent=isFinalGroup(key)?'发送到群聊':'发送给江梨';
   $('judgement-submit').disabled=false;
   for(const button of judgement.querySelectorAll('[data-accuse]')){
     const selected=button.dataset.accuse===chosenAccusation;
     button.setAttribute('aria-pressed',String(selected));
     button.textContent=selected?finalChats[key][0][1]:button.dataset.original;
   }
 }
}
function renderAttachments(kind){
 const isChain=kind==='links';
 const list=$('attachment-list');
 list.replaceChildren();
 for(const tab of $('attachment-tabs').children){
   tab.setAttribute('aria-pressed',String(tab.dataset.kind===kind));
 }
 const ids=isChain?[...foundLinks.keys()]:[...collectedEvidence];
 if(!ids.length)list.append(element('p','board-empty',isChain?'还没有验证过的证据链。返回搜证，打开证据板，点「提示连线」试一组。':'还没有可以附上的证据。'));
 for(const id of ids){
   const item=button('',()=>{
     if(!attached.delete(id)&&attached.size<3)attached.add(id);
     updateDraft();
   });
   item.dataset.id=id;
   const rule=ruleById.get(id);
   const title=rule?directions[rule.direction]+' · '+rule.title:evidence[id].t;
   item.append(element('b','',title),attachmentText(id));
   if(privateOnly.has(id))item.append(element('small','private-note','仅私发给江梨'));
   list.append(item);
 }
 list.scrollTop=0;
 updateDraft();
}
for(const tab of $('attachment-tabs').children)tab.onclick=()=>renderAttachments(tab.dataset.kind);
$('attach-open').onclick=()=>{
 checkLastReplies();
 syncLinks();
 renderAttachments(foundLinks.size||!collectedEvidence.size?'links':'cards');
 attachments.showModal();
};
$('attach-close').onclick=()=>attachments.close();
$('attachment-investigate').onclick=()=>{
 attachments.close();
 returnToInvestigation();
 openEvidenceBoard();
};

function playFinalLines(lines,done){
 const revision=finalRevision;
 let index=0;
 function next(){
   if(revision!==finalRevision)return;
   const line=lines[index++];
   appendFinalLine(line);
   const delay=Math.min(2800,Math.max(1300,line[1].length*100));
   playback.message(index<lines.length?next:()=>{if(revision===finalRevision)done()},delay);
 }
 next();
}
function switchConversation(name,history){
 $('final-contact').textContent=name;
 loadFinalLog(history);
 appendFinalLine([null,'9月18日 周三 16:55']);
}
function finishFinalChat(key){
 endingCollection.unlock(key,earnedTruth(key));
 if(key==='timeout')return playEndingFilm(key);
 $('final-next').hidden=false;
 $('final-next').onclick=()=>playEndingFilm(key);
 const log=$('final-log');
 log.scrollTop=log.scrollHeight;
}
function showEcho(){
 switchConversation('速通plus', '');
 playFinalLines([[null,'江梨退出了群聊。你被拉进了速通plus。'],['顾晏','其实她对自己要求太低，融入不进来也没办法。']],()=>{
   const form=$('echo-form'), input=form.querySelector('input');
   form.hidden=false;
   input.focus();
   function echo(){input.value='对的对的 🙂'}
   input.oninput=e=>{if(!e.isComposing)echo()};
   input.oncompositionend=echo;
   form.onsubmit=e=>{
     e.preventDefault();
     form.hidden=true;
     appendFinalLine(['沈以','对的对的 🙂']);
     finishFinalChat('ne');
   };
 });
}
function sendFinalChat(key){
 if(finalSent||document.hidden)return;
 if(rewind.now()>=finalDeadline)key='timeout';
 finalSent=true;
 rewind.finalSubmitted();
 cancelAnimationFrame(judgeTimer);
 if(attachments.open)attachments.close();
 const silent=key==='timeout',publicMessage=isFinalGroup(key);
 const ids=silent?[]:[...attached];
 const sentLinks=ids.filter(id=>foundLinks.has(id));
 // 保留交接数据里的历史链名，界面中与公告栏单卡分开选择。
 window.gameHandoff={accusation:silent?null:chosenAccusation,evidenceIds:ids.filter(id=>!foundLinks.has(id)),
   linkIds:sentLinks.map(id=>id==='honor-review'?'honor':id),
   collectedIds:[...collectedEvidence],hiddenValues:{...foodStats},counterPlays,ending:key};
 $('final-choices').hidden=true;
 $('final-contact').textContent='江梨';
 if(silent){
   $('judgement-clock').textContent='00:00';
   judgement.querySelector('time').textContent='17:00';
   const opening=finalChats.timeout.slice(0,5);
   if(foundLinks.size)opening.splice(2,0,[null,foundLinks.size===linkRules.length?'（每一条线都接上了。可我一句话也没发出去。）':'（我又看了一眼那些连起来的记录。还是晚了。）']);
   playFinalLines(opening,()=>finishFinalChat(key));
   return;
 }
 const direct=ids.filter(id=>privateOnly.has(id));
 function addArgument(lines,id,inGroup){
   lines.push([me,attachmentText(id)]);
   const chain=ruleById.get(id);
   if(!chain)return;
   const [name,reply]=chain.reply;
   if(name==='江梨'||inGroup)lines.push([name,reply]);
   else lines.push(['江梨',id==='last'?'他说完以后，好像就没人再问我了。':'这件事，我也想听他自己怎么说。']);
 }
 function deliver(){
   if(publicMessage)switchConversation('日常速通群（6）',group);
   const [first,...replies]=finalChats[key];
   const lines=[first];
   for(const id of ids)if(!publicMessage||!privateOnly.has(id))addArgument(lines,id,publicMessage);
   if(ids.length<3)lines.push(['江梨','还有吗？']);
   if(key==='de'){
     playFinalLines(lines.concat(replies.slice(0,-2)),()=>{
       switchConversation('顾晏','guyan');
       const invitation=replies.slice(-2);
       if(sentLinks.some(id=>ruleById.get(id).direction==='driver'))
         invitation[0]=['顾晏','连这些都翻到了？那就进来听听我们怎么说吧。'];
       playFinalLines(invitation,()=>finishFinalChat(key));
     });
   }else{
     if(key==='we'&&sentLinks.includes('label'))replies.splice(2,0,['江梨','去年我也拿她开过玩笑。她后来就不怎么找我吃饭了。']);
     if(key==='be'&&sentLinks.some(id=>ruleById.get(id).direction==='driver'))
       replies.push([null,'（明明看见了顾晏留下的痕迹，我最后点的却是另外两个人的名字。）']);
     if(key==='te'&&sentLinks.includes('move'))replies.push([null,'（江梨把申请表收好。这次，她自己决定什么时候交。）']);
     if(key==='he'&&sentLinks.includes('time'))replies[1]=['顾晏','……大家都先冷静一下。'];
     playFinalLines(lines.concat(replies),key==='ne'?showEcho:()=>finishFinalChat(key));
   }
 }
 if(publicMessage&&direct.length){
   const messages=[];
   for(const id of direct)addArgument(messages,id,false);
   messages.push([null,'（切换到日常速通群）']);
   playFinalLines(messages,deliver);
 }else deliver();
}

let pausedAt=null;
function tickJudgeClock(){
 const remaining=Math.max(0,Math.ceil((finalDeadline-rewind.now())/1000));
 const display=String(Math.floor(remaining/60)).padStart(2,'0')+':'+String(remaining%60).padStart(2,'0');
 if($('judgement-clock').textContent!==display){
   $('attachment-clock').textContent=$('judgement-clock').textContent=display;
 }
 if(!remaining)return sendFinalChat('timeout');
 judgeTimer=requestAnimationFrame(tickJudgeClock);
}
function syncJudgeVisibility(){
 if(!terminalStarted||finalSent)return;
 cancelAnimationFrame(judgeTimer);
 if(document.hidden){
   pausedAt??=rewind.now();
   $('attachment-clock').textContent=$('judgement-clock').textContent='时间暂停';
   return;
 }
 if(pausedAt!==null)finalDeadline+=rewind.now()-pausedAt;
 pausedAt=null;
 tickJudgeClock();
}
document.addEventListener('visibilitychange',syncJudgeVisibility);
function retryFinalAnswer(){
 finalRevision++;
 delete window.gameHandoff;
 ending.hidden=true;
 judgement.hidden=false;
 finalTimeRemaining=300000;
 chosenAccusation=null;
 startFinalChat();
}
let finalTimeRemaining=300000;
function startJudgeClock(duration){
 pausedAt=null;
 finalDeadline=rewind.now()+duration;
 syncJudgeVisibility();
}
// ---- 结局矩阵：倾向（接梗值≥反串值 → 顺从；否则反串）× 最终判断 ----
// 破局要求实际发出的附件覆盖三个推理方向。
function computeEndingKey(){
 const join=foodStats.接梗值>=foodStats.反串值;
 if(chosenAccusation==='jiang')return join?'ne':'ce';
 if(chosenAccusation==='wudi-song')return join?'we':'be';
 if(join)return 'de';
 return !missingDirections(attached).length&&foodStats.共谋===1?'he':'te';
}
// 结局文案
const ENDINGS={
ne:{kind:'normal ending',title:'同化',body:['江梨退群后，沈以被拉进了速通plus。顾晏在群里发了江梨的朋友圈截图，温和地叹气：“其实她对自己要求太低，融入不进来也没办法。”输入框弹出，无论你打什么字，都会变成群里的一声附和。三个月后，有人问起江梨，沈以回答：“认识，退群了，不太熟。”'],mono:['“上课的时候我抬头看，会发现她坐在教室前排，很认真。”','“不知道什么时候……我们好像生疏了……或许是她退群以后吧。”','“我好像还记得当时在群里打闹的日子，但如今，我好像已经不记得她说话的声音了。”','“我好像被同化了……变成了接梗的一员……变成了一个……串子。”']},
be:{kind:'bad ending',title:'抓错',body:['沈以私信质问吴迪，吴迪沉默良久后认真道歉：“我确实嘴欠，以后改。”江梨搬去了新宿舍。顾晏在群里温柔号召：“梨搬走了，大家有空去看看她，别让她觉得被孤立。”你解决了看得见的噪音，但制造噪音的人依然站在阳光里。'],mono:['“我好像做了一件好事，但内心深处总是会问起自己……这是真的吗？”','“谁能区分谁是无心之失？或是蓄意而为？”','“亦或是真心玩笑，还是刻意反串？”','“我抓的……真的是真正的串子吗？”']},
te:{kind:'true ending',title:'清醒止损',body:['江梨看着时间线截图沉默了很久，轻声说：“我知道的……只是我不知道，我以为的‘不对劲’算不算数。”沈以说：“算。”江梨折起申请表放进包里，和沈以一起退出了群聊。当晚，顾晏在群里说：“两个人都退了，可能有什么误会，我去问问。”黎朝发了一个“。”。没有人追问，她们只是不在那里了。'],mono:['“这个群体，冷漠、伤人、用花言巧语包裹刀子串起来刺向他人。”','“我厌恶，我感到恶心。”','“所以我和她一起离开了。”','“我们不再委曲求全，我们不再接梗。”','“或许以后……在不远的未来……我们可以融入一个真正温暖的集体。”']},
he:{kind:'happy ending · 隐藏',title:'反串破局',body:['沈以在群里发出整理好的时间线截图，又用顾晏最惯用的温柔口吻写道：“梨最近压力确实大，多亏顾晏每次都提前替她把退路铺好，连草稿纸和展示顺序都操心到了，大家以后也多向顾晏学习怎么‘体贴’人吧。”群聊陷入长达一分钟的死寂，没有一个人敢接这个梗。吴迪第一次没有用哈哈结尾，只发了一句：“这些话，原来都是你先跟我们说的。”宋璐随后把速通plus的聊天截图发进大群。顾晏反复显示“正在输入”，却始终没有发出消息。片刻后，系统提示：“顾晏”退出了群聊。江梨没有退群。'],mono:['“他离开了，那个用钝器一点一点磨破他人皮肤的串子。”','“从那天起……群里也渐渐变得冷寂……大家各有各的朋友，却不再愿意在群里发言。”','“或许这就是最后的好结局吗……我不知道。”']},
ce:{kind:'clown ending',title:'哗众取宠',body:['你像往常一样在群里拆别人的台，但是渐渐的顾晏会选择性的忽视你的消息，江梨和吴迪也不爱和你说话了。没有人反驳，也没有人接梗。群聊停在你的最后一条消息上。后来你才发现，他们建立了一个没有你的新群。你赢了每一次争论，却再也没有人和你说话了，你只好默默退了群。'],mono:['“为什么，我像他们一样说话，为什么不理我？”','“为什么不挽留我？”','“难道这不都是开玩笑吗……为什么要骂我是串子。”','“你们……又比我干净到哪呢？”']},
we:{kind:'wrong ending',title:'张冠李戴',body:['你发现了这个群的暗潮汹涌，却没有发现真正的串子，只能盲目的被真正的幕后黑手牵着鼻子走。在江梨退群的第二天，吴迪把你拉进了速通plus的群，里面顾晏温柔的替江梨开脱。你听着、看着、加入着。'],mono:['“这个集体好像终于接纳我了，虽然我总是觉得哪里不对。”','“吴迪和宋璐……真的是带头的人吗？”','“我不知道。”','“但是跟着他们，或许才会把我们的友谊延续下去。”','“就算是张冠李戴，那又有什么所谓？”']},
de:{kind:'dark ending',title:'狼狈为奸',body:['你好像发现了幕后黑手是谁，但是为时已晚，顾晏也看见了你眼中的答案。他没有解释，只向你发来了速通plus的邀请。这一次，你没有拒绝。你已经被卷入这个漩涡，只能和他……狼狈为奸。'],mono:['“我们好像画了一个圈，把她拦在了圈外。”','“我当然知道顾晏把我们当做提线木偶，但这又有什么关系呢？”','“毕竟，我满身淤泥，近墨者黑，我早已是他们的一部分。”','“至于那个女孩的命运……和我有什么关系呢？”','“祝她好运。”']},
timeout:{kind:'？？？ ending',title:'沉默',body:['沈以看着群里的聊天，但是什么都说不出口，他不知道谁是对的，谁又是错的。他看着群里沉默了很久很久……最终江梨像往常一样玩笑似的打出“没事哈哈，我最近状态不太好。”这个群和以前一样，有你和没你好像没什么区别，你觉得这就是一个普通而又正常的群聊。'],mono:['“难道有什么不对的吗，为什么要逼我做出选择呢。”','“我们相互之间的玩笑、打闹不应该的友谊的象征吗？为什么会觉得不舒服？”','“什么排挤，什么敏感，什么串……不都是我们的玩笑吗？”','“难道我早已是行凶的一人？或者受害的一员？”','“这不可能。”']}
};
function earnedTruth(key){
 return key==='he'&&foundLinks.size===linkRules.length&&collectedEvidence.has('E09');
}
function playEndingFilm(key){
 window.prepareEndingVoice?.(key);
 const next=$('final-next');
 next.hidden=true;
 const film=document.createElement('iframe');
 film.title='结局演出';
 film.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:0;background:black;z-index:2147483647';
 const filename=key==='ne'?'ending.html':'ending-'+(key==='timeout'?'unknown':key)+'.html';
 film.src='endings/'+filename;
 function complete(event){
   if(event.source!==film.contentWindow)return;
   if(event.data!==(key==='timeout'?'jiegeng:prologue':'jiegeng:summary'))return;
   window.removeEventListener('message',complete);
   if(key==='timeout'){
     const target=new URL(location.href);
     target.searchParams.set('from','rain');
     location.replace(target.href);
     return;
   }
   film.remove();
   window.storyEnding?.(false);
   showEnding(key);
 }
 window.addEventListener('message',complete);
 film.onload=()=>film.focus();
 document.body.append(film);
 window.storyEnding?.(true);
}
function showEnding(key){
 cancelAnimationFrame(judgeTimer);
 judgement.hidden=true;
 const data=ENDINGS[key]||ENDINGS.timeout;
 ending.classList.toggle('he',key==='he');
 $('ending-kind').textContent=data.kind;
 $('ending-title').textContent=data.title;
 const body=$('ending-body'),mono=$('ending-mono');
 body.replaceChildren(...data.body.map(text=>element('p','',text)));
 const lines=[...data.mono];
 if((key==='ne'||key==='ce')&&foundLinks.size){
   const text=key==='ne'?'我明明把那些话一条条接起来了。轮到我开口，手指还是按了「对的对的」。':'连起来的记录还在。最后被他们当成笑话的，是我发出去的那句话。';
   lines.unshift('“'+text+'”');
 }
 if(key==='te'){
   if(missingDirections(attached).length)lines.push('（再想一遍，我还有哪一段没讲清楚？）');
   else if(foodStats.共谋!==1)lines.push('（我翻回入群那天。起哄的时候，我接过几次话，又有几次选择了沉默？）');
 }
 mono.replaceChildren(...lines.map(text=>element('p','',text)));
 $('truth-open').hidden=!earnedTruth(key);
 ending.hidden=false;
 if(foundLinks.size && (key==='ne'||key==='ce')) window.shenVoice(key==='ne'?'N13_0':'N14_0');
 if(key==='te'){
   if(missingDirections(attached).length) window.shenVoice('N31_1');
   else if(foodStats.共谋!==1) window.shenVoice('N15_0');
 }
 ending.scrollTop=0;
}
for(const button of judgement.querySelectorAll('[data-accuse]')){
 button.dataset.original=button.textContent;
 button.onclick=()=>{
   chosenAccusation=button.dataset.accuse;
   updateDraft();
 };
}
$('judgement-submit').onclick=()=>{if(chosenAccusation)sendFinalChat(computeEndingKey())};
$('judgement-silent').onclick=()=>sendFinalChat('timeout');

$('ending-restart').onclick=()=>location.reload();
