// 复演只恢复当前周目的剧情状态。结局图鉴仍按已看过的结局保存。
const rewind=(()=>{
 const storageKey='jiegeng.rewind.once.v1';
 let replay=null;
 try{
   const saved=sessionStorage.getItem(storageKey);
   if(saved){
     sessionStorage.removeItem(storageKey);
     const payload=JSON.parse(saved);
     if(Array.isArray(payload.past)&&payload.target?.before)replay=payload;
   }
 }catch{}
 const journal=[];
 let targetAct=null;
 function skipTo(act){
   targetAct=act;
   progress.textContent='正在整理此前的聊天记录…';
   progress.hidden=false;
   resumeInvitation();
 }
 function reachAct(act){
   if(targetAct!==act)return;
   targetAct=null;
   sync();
   progress.hidden=true;
 }
 const progress=flowElement('div','rewind-progress','正在回到上一个回答…');
 progress.hidden=true;
 const control=button('回溯',request);
 control.id='rewind-button';
 $('story-controls').append(control);
 const endingControl=button('重选终局回答',request);
 endingControl.id='ending-rewind';
 endingControl.hidden=true;
 $('ending-restart').before(endingControl);
 const confirmation=flowElement('dialog','rewind-dialog',`
  <h2 id="rewind-title">回到上一个回答</h2>
  <p id="rewind-summary"></p>
  <p id="rewind-error" role="status" hidden></p>
  <div class="board-actions">
   <button type="button" id="rewind-cancel">取消</button>
   <button type="button" id="rewind-confirm">回溯并重选</button>
  </div>`);
 confirmation.setAttribute('aria-labelledby','rewind-title');
 let pausedTotal=0,pauseStarted=null;
 let finalAvailable=false;
 const previousIndex=()=>{
   for(let i=journal.length-1;i>=0;i--)if(journal[i].before)return i;
   return -1;
 };
 function now(){return (pauseStarted??performance.now())-pausedTotal}
 function sync(){
   control.disabled=!!replay||targetAct!==null||(!finalAvailable&&previousIndex()<0);
   control.title=control.disabled?'暂无可回溯的回答':'回到上一个回答';
   endingControl.hidden=!finalAvailable;
 }
 sync();
 function releaseClock(){
   if(pauseStarted===null)return;
   pausedTotal+=performance.now()-pauseStarted;
   pauseStarted=null;
   playback.resume();
 }
 confirmation.addEventListener('close',releaseClock);
 $('rewind-cancel').onclick=()=>confirmation.close();
 function request(){
   const index=previousIndex();
   if(!finalAvailable&&index<0)return;
   pauseStarted=performance.now();
   $('rewind-error').hidden=true;
   $('rewind-summary').textContent=finalAvailable
     ?'回到发送前，保留已找到的线索，重新选择回答和附件。'
     :'回到「'+journal[index].label+'」之前。之后的剧情进度和收集记录会一起撤回。';
   confirmation.showModal();
   playback.pause();
   $('rewind-cancel').focus();
 }
 $('rewind-confirm').onclick=()=>{
   if(finalAvailable){
     confirmation.close();
     releaseClock();
     finalAvailable=false;
     retryFinalAnswer();
     sync();
     return;
   }
   const index=previousIndex();
   if(index<0)return;
   const payload={past:journal.slice(0,index),target:journal[index],speed:playback.speed};
   try{
     sessionStorage.setItem(storageKey,JSON.stringify(payload));
   }catch{
     $('rewind-error').textContent='暂时无法保存回溯进度。可以关闭此窗口继续游玩。';
     $('rewind-error').hidden=false;
     return;
   }
   $('rewind-confirm').disabled=true;
   location.reload();
 };
 function prepareChoice(key,fallback){
   // 保留默认回答供回溯复演，跳过的选择不作为回溯点。
   if(targetAct!==null){
     journal.push({key,value:fallback});
     return {value:fallback};
   }
   if(!replay)return null;
   const step=replay.past[journal.length];
   if(step?.key===key){
     journal.push(step);
     return {value:step.value};
   }
   if(!step&&replay.target.key===key){
     const before=replay.target.before;
     setTime(before.time);
     collectedEvidence.clear();
     for(const id of before.evidence)collectedEvidence.add(id);
     window.restoreSavedRecords(before.records);
     updateEvidenceCount();
   }
   playback.setSpeed(replay.speed);
   replay=null;
   progress.hidden=true;
   sync();
   return null;
 }
 function checkpoint(){
   return {time:$('phone-status-time').textContent,evidence:[...collectedEvidence],records:window.copySavedRecords()};
 }
 function remember(key,value,label,before){
   journal.push({key,value,label,before});
   sync();
 }
 function finalSubmitted(){
   finalAvailable=true;
   sync();
 }
 if(replay){
   progress.hidden=false;
   document.addEventListener('DOMContentLoaded',()=>{
     $('splash').hidden=true;
     resumeInvitation();
   },{once:true});
 }
 const home=button('返回首页',()=>{
   pauseStarted=performance.now();
   playback.pause();
   leave.showModal();
   $('stay-here').focus();
 });
 home.id='return-home';
 $('story-controls').append(home);
 const leave=flowElement('dialog','rewind-dialog',`
   <h2 id="leave-title">返回首页？</h2>
   <p>本次剧情进度和搜集的证据将清空，已解锁的结局会保留。</p>
   <div class="board-actions"><button id="stay-here">继续游玩</button><button id="leave-game">返回首页</button></div>`);
 leave.setAttribute('aria-labelledby','leave-title');
 leave.addEventListener('close',releaseClock);
 $('stay-here').onclick=()=>leave.close();
 $('leave-game').onclick=()=>location.reload();
 return {skipTo,reachAct,prepareChoice,checkpoint,remember,finalSubmitted,now,get replaying(){return !!replay||targetAct!==null}};
})();
