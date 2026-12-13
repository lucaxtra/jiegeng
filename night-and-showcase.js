// Conditional Sunday night chats and Friday morning relay.
const showcaseCG=document.createElement('div');showcaseCG.className='showcase-cg';$('intro').prepend(showcaseCG);const cgNarration=document.createElement('div');cgNarration.className='cg-narration';cgNarration.hidden=true;$('intro').append(cgNarration);
const cgLines=[
 '下午两点二十。教室坐满。江梨站在讲台边，手里捏着翻页笔。',
 '你的手机在桌肚里，屏幕朝上。群里很安静。',
 '前两部分顺利。',
 '轮到第三块。她翻页比预想快，有几页低头看备注，明显在念稿子。',
 '讲到误差模型时，后排有人笑了一声。',
 '她停了两秒。'
];
const stageResults={
 dm:'她看了一眼讲台上的手机，停两秒，翻回第三页，直接讲结论。后两分钟顺下来了，掌声比前面暖。',
 group:'教室里的笑声停了，但她后半段手一直在抖。',
 silent:'她跳过了那页。下课铃响，掌声礼貌。群里一直很安静。'
};
const jiangNightLines=[["江梨", "睡了吗？"], ["江梨", "今天分活的时候，黎朝说第三块最难。"], ["江梨", "其实我去年就问过顾晏这块怎么做。他说他忘了。"], ["江梨", "可能是真忘了吧。"], ["江梨", "以前我跟宋璐一起吃饭的。现在她不太跟我说话了。"], ["江梨", "顾晏倒还会问我第三块做得怎么样。"], ["江梨", "晚安。"]];
const guNightLines=[["顾晏", "新人报到～我是顾晏，群里的\"大人\"哈哈。当大人也是要提供情绪价值的。"], ["顾晏", "群里都是玩笑，别往心里去。这个群关系很简单，就梨……那个人，你多观察就知道啦 🙂"], ["顾晏", "对了，转专业的课落下不少吧？我把笔记给你整理一份，一会儿发你。"], ["顾晏", "有什么不懂的随时问我，我基本都在。"]];
const classNarration=[
 '上课的时候，老师点你回答问题，你答不上来。手机在桌肚里亮了一下。',
 '你翻开顾晏的笔记，正好是这道题。连老师上节课随口提过的问题，都标了出来。'
];
const celebrationRows=[
 ['顾晏','今天大家辛苦了！整体效果很棒，尤其是梨，今天简直夯爆了哈！'],
 ['吴迪','说实话前面那几页，我以为要现场答辩了 xswl'],
 ['宋璐','@stickers/035.png'],
 ['顾晏','平时话最少的梨，今天讲得比谁都顺，反差萌 🙂'],
 ['江梨','哈哈哈没有啦，运气好。'],
 ['吴迪','晏神上午不见人，下午夸得倒比谁都快哈哈'],
 ['顾晏','谁不见人了，我十点半就到啦。前面拷课件那阵没赶上，下午展示我可看全了 🙂'],
 ['吴迪','晏神今天也稳定营业。']
];

let welcomeStageDecision='silent';

async function startNightStage(){
 const trusted=foodStats.信任值>=1;
 await notify('dm',trusted?'睡了吗？':'对方撤回了一条消息',trusted?'23:10':'23:40');
 if(trusted){
   stamp('dm','23:10');
   await play('dm',jiangNightLines);
   const labels={song:'宋璐为什么突然不理你？',guyan:'顾晏是不是忘了，你自己心里有数。',night:'晚安。',silent:'不回'};
   const answer=await choices('dm',labels,'silent',10,'night-jiang');
   if(answer!=='silent'){
     say('dm',me,labels[answer]);
     if(answer==='song'||answer==='guyan')foodStats.信任值++;
     if(answer==='song')foodStats.警觉值++;
     if(answer==='guyan'){counter(false);typingThread='dm';setTitle()}
     await messageWait(1200);
     typingThread=null;setTitle();
     say('dm','江梨',{song:'……可能我也有问题吧。',guyan:'哈哈，你说话好像他。',night:'晚安。'}[answer]);
     await messageWait(1700);
   }else await messageWait(1100);
 }
 setTime('23:40');
 stamp('dm','23:40');
 say('dm',null,'对方撤回了一条消息。');
 threads.dm.preview.textContent='对方撤回了一条消息。';
 const recall=await choices('dm',{ask:'你撤回了什么？',silent:'不发'},'silent',10,'night-recall');
 if(recall==='ask'){
   say('dm',me,'你撤回了什么？');
   await messageWait(900);
   say('dm','江梨',foodStats.信任值>=2?'……没什么。就是突然想说，谢谢你还问我。':'发错了哈哈。早点睡吧。');
   await messageWait(1500);
 }
 await notify('guyan','新人报到～我是顾晏','23:50');
 stamp('guyan','23:50');
 await play('guyan',guNightLines);
 const labels={mark:'先不回复，记下“多观察她”',join:'好嘞，多谢晏神',ask:'她怎么了？'};
 const choice=await choices('guyan',labels,'mark',10,'night-answer');
 if(choice!=='mark'){
   say('guyan',me,labels[choice]);
   if(choice==='join')foodStats.接梗值++;
   else counter();
   await messageWait(1100);
   say('guyan','顾晏',choice==='join'?'客气 🙂':'没什么，她最近有点内耗，敏感期，新来的多担待 🙂');
   if(choice==='ask')collectEvidenceId('E04');
   await messageWait(1900);
 }else await messageWait(1100);
 chatDate='9月9日 周一';
 setTime('03:12');
 stamp('guyan','03:12');
 say('guyan','顾晏','[文件] 转专业补课笔记');
 nextScene(startNotesClass,'点击手机外，继续下一段');
}

function sceneLines(lines, recording){
 return new Promise(resolve=>{
   let index=0;
   function next(){
     window.shenVoice(index<lines.length ? "N"+recording+"_"+index : null);
     if(index===lines.length){
       cgNarration.hidden=true;
       resolve();
       return;
     }
     cgNarration.replaceChildren(element('div','',lines[index++]),element('small','','点击任意处继续 ›'));
     cgNarration.hidden=false;
     continueWith(next);
   }
   next();
 });
}
async function startNotesClass(){
 $('intro-phone').classList.add('lowered');
 await wait(750);
 intro.className='intro show at-showcase';
 await sceneLines(classNarration,1);
 openThread(group);
 setTime('10:10');
 stamp(group,'9月9日 周一 10:10');
 $('intro-phone').classList.remove('lowered');
 await wait(750);
 const labels={join:'谢谢晏神，笔记救我一命',deflect:'晏神笔记做得比课件还细，连老师问什么都知道，太体贴了 🙂',silent:'不谢'};
 const answer=await choices(group,labels,'silent',10,'notes');
 if(answer!=='silent'){
   say(group,me,labels[answer]);
   if(answer==='join')foodStats.接梗值++;
   else counter(false);
   await messageWait(900);
   await play(group,answer==='join'?[['顾晏','应该的 🙂'],['吴迪','晏神排面']]:[['顾晏','……哈哈，过奖。'],['吴迪','？这话怎么听着这么耳熟']]);
 }
 await innerThought(['他整理得好仔细……','不像随手整理的。'],['B01','B02']);
 startFridayTransition();
}

const chapterBlack=element('div','chapter-black');
chapterBlack.innerHTML='<small>四天后</small><strong>9 月 13 日 · 周五</strong><small>课程展示日</small>';
intro.append(chapterBlack);
async function startFridayTransition(){
 rewind.reachAct(4);
 chapterBlack.classList.add('visible');
 wait(3650).then(()=>chapterBlack.classList.remove('visible'));
 await transition('at-showcase','星期五 · 9月13日','09:10',group,'吴迪：#接龙 今天下午展示 给梨加个油','周五 09:10',[2100,4000,5000]);
 await play(group,[
   ['吴迪','#接龙 今天下午展示 给梨加个油 接龙的扣1'],
   ['吴迪','1. 梨讲砸了我现场表演吞餐盘'],
   ['宋璐','2. 哈哈哈 接！（先把梨的好运接走一半 😊）'],
   ['吴迪','3. 下午谁来数数梨说了几个“那个”？我赌三个起步哈哈'],
   ['顾晏','4. 别逗她，梨准备得很充分的 🙂 大家把干劲留给下午']
 ]);
 const labels={join:'5. 梨加油！讲完请你喝奶茶',deflect:'记这么清楚，你上辈子是提词器吧',silent:'不接龙'};
 const answer=await choices(group,labels,'silent',10,'friday');
 if(answer==='join')foodStats.接梗值++;
 if(answer==='deflect')counter(false);
 if(answer!=='silent')say(group,me,labels[answer]);
 const replies={
   join:[['吴迪','奶茶+1 我也要 xswl'],['吴迪','@stickers/017.png'],['顾晏','小伙子很上道 🙂']],
   deflect:[['吴迪','xswl 被你整破防了'],['顾晏','哈哈哈开玩笑也要有度哈']],
   silent:[['吴迪','5. 我接力 梨加油！！看到没我最有诚意哈哈']]
 };
 await messageWait(850);
 await play(group,replies[answer]);
 nextScene(showcase,'点击手机外，继续展示课');
}
async function showcase(){
 $('intro-phone').classList.add('lowered');
 await wait(750);
 intro.classList.add('at-showcase-cg');
 await sceneLines(cgLines,7);
 setTime('14:20');
 openThread(group);
 $('intro-phone').classList.remove('lowered');
 await wait(750);
 const choice=await choices(group,{
   dm:'私聊江梨「第三页跳过，直接讲结论。」',
   group:'群里发「别笑了，让她讲完。」',
   silent:'什么都不做。'
 },'silent',15,'stage');
 welcomeStageDecision=choice;
 if(choice==='dm'){
   openThread('dm');
   stamp('dm','周五 14:20');
   say('dm',me,'第三页跳过，直接讲结论。');
   await messageWait(1600);
 }else if(choice==='group'){
   stamp(group,'周五 14:20');
   say(group,me,'别笑了，让她讲完。');
   const retort={高冷:'高冷哥今天怎么不高冷了。',玩得起:'玩得起的人今天玩不起了？',潜水怪:'潜水怪今天浮上来了啊。'};
   foodStats.玩不起=true;
   await messageWait(10000);
   await play(group,[['吴迪','开个玩笑嘛。'],['宋璐','对的对的。'],['吴迪',retort[welcomeLabel]||retort.潜水怪]]);
 }
 $('intro-phone').classList.add('lowered');
 await wait(750);
 await sceneLines([stageResults[choice]],({dm:9,group:16,silent:25})[choice]);
 startCelebrationScene();
}
async function startCelebrationScene(){
 await transition('at-showcase','星期五 · 9月13日','18:20',group,'顾晏：今天大家辛苦了！','周五 18:20',[0,650,2250]);
 const lines=celebrationRows.slice();
 if(welcomeStageDecision==='dm')lines.splice(lines.findIndex(([speaker])=>speaker==='江梨')+1,0,['顾晏','刚才谁给她发消息了？']);
 await play(group,lines);
 const text={dm:'今天谢谢你。',group:'今天对不起，让你替我说话。'}[welcomeStageDecision];
 if(text){
   stamp('dm','周五 18:20');
   say('dm','江梨',text,false);
   await notify('dm',text);
 }
 nextScene(beginAbsence,'点击手机外，进入下一幕');
}
