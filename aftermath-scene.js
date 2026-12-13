// The last uninterrupted chat chapter, before free investigation.
const absenceStart=[
 [
  "吴迪",
  "梨今天怎么没来上课？"
 ],
 [
  "顾晏",
  "她说身体不太舒服，让她好好休息吧。"
 ],
 [
  "宋璐",
  "哎对，就是这样子！"
 ],
 [
  "吴迪",
  "哦哦这样啊。"
 ],
 [
  "江梨",
  "哈哈没事 就是低烧 退烧贴战士而已 大家别管我"
 ],
 [
  "吴迪",
  "药罐子实锤了哈哈 开玩笑 病号最大"
 ],
 [
  "江梨",
  "其实第三块的数据我改到第四版了，并没有大家想的那么简单……"
 ],
 [
  "吴迪",
  "急了急了哈哈 不急不急"
 ],
 [
  "顾晏",
  "看吧，梨最在意的就是大家的看法。梨，好好休息，别多想，没人觉得你不好 🙂"
 ],
 [
  "黎朝",
  "她说过自己在意这个？"
 ],
 [
  "顾晏",
  "我跟她认识这么久，还能不了解她吗。梨，别管我们了，好好休息 🙂"
 ],
 [
  "江梨",
  "哈哈好。谢谢大家。"
 ]
];
const absenceCare=[
 [
  "顾晏",
  "对了，梨最近不舒服，咱们一人一句给她发点关心的话吧，真心的。"
 ],
 [
  "吴迪",
  "早日康复，回来三楼我请。"
 ],
 [
  "宋璐",
  "对的对的，梨你好好休息 😊"
 ],
 [
  "黎朝",
  "第三块的数据，你改到第几版了。"
 ],
 [
  "顾晏",
  "别多想，没人觉得你不好 🙂"
 ],
 [
  "顾晏",
  "@沈以 新同学也说一句？"
 ]
];
const absenceEnd=[
 [
  "吴迪",
  "她是不是有点太敏感了 🙂 梨就是戏多。"
 ],
 [
  "顾晏",
  "吴迪。"
 ],
 [
  "吴迪",
  "开玩笑开玩笑。"
 ],
 [
  "吴迪",
  "话说谁给梨买的药啊 这么勤"
 ],
 [
  "宋璐",
  "顾晏让买的，我顺路帮带过去滴~"
 ],
 [
  "顾晏",
  "顺手的事。她一个人住，没人照应不行 🙂"
 ]
];
const absenceDM=[
 [
  "顾晏",
  "今天梨的事你别放在心上。"
 ],
 [
  "顾晏",
  "她这个人就是想太多。松弛点，对她好 🙂 多担待。"
 ]
];

const absenceOptions={
 group:[
  ['好好休息。展示那天你讲得挺好的。','看，大家都这么想 🙂'],
  ['她是不是有点太敏感了 🙂','也别这么说，她只是需要时间 🙂'],
  ['第三块不是最简单的，大家都知道。','黎朝说的是完整版，新人别跟着起哄 🙂'],
  ['沉默','新同学慢热，没事 🙂']
 ],
 guyan:[
  ['嗯。','乖 🙂'],
  ['你觉得她为什么想太多？','女孩子嘛，敏感。你别学她。'],
  ['不回','早点休息 🙂']
 ]
};
const withdrawFragment='你也觉得是我太敏…';
const withdrawDeep=[
 ['江梨','没什么，刚才突然想到展示那天的事。'],
 ['江梨','我那时候想说第三块没那么简单，可是又怕大家觉得我急了。'],
 ['江梨','他上次跟我说，你上次不也这么说宋璐吗。'],
 ['江梨','我没法反驳。'],
 ['江梨','所以你先别替我说，行吗？']
];

async function beginAbsence(){
 rewind.reachAct(5);
 await transition('at-aftermath','星期一 · 9月16日','11:35',group,'吴迪：梨今天怎么没来上课？','周一 11:35');
 await play(group,absenceStart);
 setTime('11:52');
 stamp(group,'11:52');
 await play(group,absenceCare);
 await absenceChoice(group);
 nextScene(beginAfterGuYan,'点击手机外，继续剧情');
}
async function beginAfterGuYan(){
 threads.guyan.row.hidden=false;
 await transition('at-aftermath-dorm','星期一 · 9月16日','18:40','guyan','今天梨的事你别放在心上。');
 await play('guyan',absenceDM);
 await absenceChoice('guyan');
 nextScene(beginWithdrawal,'点击手机外，进入深夜');
}
async function absenceChoice(thread){
 const options=absenceOptions[thread];
 const silent=options.length-1;
 const labels=Object.fromEntries(options.map(([line],index)=>[index,line]));
 const index=Number(await choices(thread,labels,String(silent),10,'absence'));
 const [text,reply]=options[index];
 const inGroup=thread===group;
 if(index!==silent)say(thread,me,text);
 if(index===0)foodStats.接梗值++;
 if(inGroup&&index===1){
   foodStats.接梗值++;
   foodStats.共谋++;
   const flash=element('div');
   flash.style.cssText='position:absolute;inset:0;z-index:20;background:#111b19db;display:grid;place-items:center;color:#263a36;pointer-events:none';
   flash.append($('prologue-image-view').firstElementChild.cloneNode(true));
   $('intro-phone').append(flash);
   setTimeout(()=>flash.remove(),500);
 }
 if(inGroup&&index===silent)foodStats.共谋--;
 if(index===silent-1)counter();
 const lines=[['顾晏',reply]];
 if(inGroup){
   if(foodStats.玩不起)lines.push(['吴迪','@沈以 你也玩不起了？']);
   lines.push(...absenceEnd);
 }
 await messageWait(inGroup&&index===2?8000:850);
 await play(thread,lines);
 if(!inGroup&&index===1)collectEvidenceId('E06');
}

let withdrawUntil=0;
function showWithdrawPreview(){
 canBack=false;
 openThread('dm');
 const notice=lock.querySelector('.lock-notice');
 notice.classList.add('withdraw-notice');
 notice.querySelector('strong').textContent='江梨';
 notice.querySelector('p').textContent=withdrawFragment;
 lockPhone(true);
 withdrawUntil=performance.now()+3000;
 queueLockNoticeAdvance(()=>{
   if(!withdrawUntil||performance.now()>=withdrawUntil)return;
   lockPhone(false);
   const preview=chatRow(['江梨',withdrawFragment]);
   preview.id='withdraw-live';
   log.append(preview);
   scrollEnd();
 },3000,rewind.replaying?playback.delay:setTimeout);
 return new Promise(resolve=>setTimeout(()=>{
   withdrawUntil=0;
   $('withdraw-live')?.remove();
   notice.classList.remove('withdraw-notice');
   notice.querySelector('p').textContent='对方撤回了一条消息。';
   lockPhone(false);
   say('dm',null,'对方撤回了一条消息。');
   canBack=true;
   back.style.visibility='visible';
   resolve();
 },rewind.replaying?0:3000));
}
async function beginWithdrawal(){
 rewind.reachAct(6);
 await transition('at-aftermath-dorm rainy','星期二 · 9月17日','01:15','dm','你觉得顾晏这个人怎么样？');
 say('dm','江梨','你觉得顾晏这个人怎么样？');
 await messageWait(2000);
 await showWithdrawPreview();
 const answer=choices('dm',{ask:'怎么撤回了？',emoji:'发表情包',silent:'沉默'},'silent',10,'withdraw');
 const emoji=actions.querySelector('[data-withdraw=emoji]');
 const image=element('img');
 image.src='sticker-shen.jpg';
 image.alt='发表情包';
 image.style.cssText='height:38px;vertical-align:middle';
 image.onerror=()=>{emoji.textContent='🐶'};
 emoji.replaceChildren(image);
 const choice=await answer;
 if(choice!=='silent'){
   const ask=choice==='ask',deep=ask&&foodStats.信任值>=1;
   say('dm',me,ask?'怎么撤回了？':'@sticker-shen.jpg');
   await messageWait(1100);
   await play('dm',deep?withdrawDeep:[['江梨',ask?'没事，发错了哈哈。早点睡吧。':'哈哈早点睡。']]);
   if(deep){
     await innerThought(['宋璐。','这两个字，她第一次说得这么轻。'],['C01','C02']);
     return beginAfterMorning();
   }
 }
 nextScene(beginAfterMorning,'点击手机外，进入次日');
}
async function innerThought(lines, clips=[]){
 const phone=$('intro-phone'), person=intro.querySelector('.intro-person.student');
 const box=$('intro-dialogue');
 phone.classList.add('lowered');
 await wait(750);
 person.style.opacity='1';
 $('intro-speaker').textContent='沈以（内心）';
 box.style.display='';
 for(const [i,line] of lines.entries()){
   $('intro-text').textContent=line;
   window.shenVoice(clips[i]);
   await new Promise(continueWith);
   window.shenVoice();
 }
 box.style.display='none';
 person.style.opacity='0';
}
async function beginAfterMorning(){
 await transition('at-aftermath-dorm','星期二 · 9月17日','08:20',group,'吴迪：[图片]','周二 08:20');
 await play(group,[
   ['吴迪','@generated_images/exec-08d09365-6580-4fc2-953b-32c4e698fde9.png'],
   ['吴迪','像不像某同学 xswl 偷感好重'],
   ['江梨','昨晚睡迷糊了，手机乱点哈哈'],
   ['吴迪','哈哈哈你这属于梦游上网'],
   ['江梨','那咋了']
 ]);
 beginInvestigation();
}
