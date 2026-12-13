(() => {
  const phone = $('intro-phone');
  const chat = $('chat-log');
  const camera = $('guide-camera');
  const archive = $('guide-records');
  const tip = element('div','guide-tip');
  tip.hidden = true;
  tip.setAttribute('aria-live','polite');
  chat.after(tip);
  const feedback = element('div','capture-feedback');
  feedback.hidden = true;
  feedback.setAttribute('role','status');
  phone.append(feedback);
  let feedbackTimer;

  const panel = element('div','guide-panel');
  panel.innerHTML = `
    <div class="guide-panel-head"><b>保存记录</b><button type="button" aria-label="返回聊天">返回</button></div>
    <p class="guide-record-help" hidden>截图和记住的消息都在这里。拍清关键内容的截图才能形成证据。点「删除」可以移除截图。</p>
    <div class="guide-list"></div>`;
  phone.append(panel);
  const closeRecords = panel.querySelector('button');
  closeRecords.onclick = event => {
    event.stopPropagation();
    panel.classList.remove('show');
    archive.focus({preventScroll:true});
    if(waitingForTap)continueChat();
  };
  archive.onclick = event => {
    event.stopPropagation();
    feedback.hidden = true;
    panel.querySelector('.guide-record-help').hidden = !resume;
    renderRecords();
    panel.classList.add('show');
    panel.querySelector('.guide-list').scrollTop = 0;
    closeRecords.focus({preventScroll:true});
  };
  const records = [];
  if(endingCollection.returning){
    const shot=$('prologue-image-view').firstElementChild.cloneNode(true);
    shot.className='prologue-screenshot';
    records.push({type:'snapshot',ids:[],time:'9 月 18 日 17:08',html:shot.outerHTML});
    updateCount();
  }
  let resume = null;
  let waitingForTap = false;
  function updateCount() {
    $('guide-count').hidden = !records.length;
    $('guide-count').textContent = String(records.length);
  }
  const tutorialLine='新人进来了！！沈以，快爆照！';
  const touchHint=matchMedia('(pointer: coarse)').matches;
  function showTutorial(){
    camera.classList.remove('guide-target');
    archive.classList.remove('guide-target');
    tip.textContent=touchHint?'长按吴迪的第一条消息，再点「记住」。再次长按可以取消。':'右键点击吴迪的第一条消息就能记住它，再点一次右键可取消。';
    tip.prepend(element('b','','记住消息'));
    tip.hidden=false;
  }
  function teachCapture(captured){
    camera.classList.toggle('guide-target',!captured);
    archive.classList.toggle('guide-target',captured);
    const title=captured?'截图已保存':'试试截图';
    const help=captured?'点右上角高亮的「保存记录」，查看刚才的截图和收藏。':'点右上角高亮的相机，截下当前画面。遇到一闪而过的消息，也可以这样留证。';
    const skip=button('继续剧情',event=>{
      event.stopPropagation();
      continueChat();
    });
    tip.replaceChildren(element('b','',title),element('div','',help),skip);
  }
  function messageRecord(bubble){
    const key=bubble.closest('.chat-row')?.dataset.messageId;
    return key&&records.find(record=>record.key===key);
  }
  function syncMessageMark(bubble,key,marked){
    bubble.closest('.chat-row').classList.toggle('guide-saved-row',marked);
    const id=key.slice(0,key.lastIndexOf('-'));
    const original=threads[id]?.rows.find(row=>row.dataset.messageId===key);
    original?.classList.toggle('guide-saved-row',marked);
  }
  function removeRecord(record){
    const index=records.indexOf(record);
    if(index===-1)return;
    records.splice(index,1);
    for(const id of record.ids){
      if(!records.some(entry=>entry.ids.includes(id)))collectedEvidence.delete(id);
    }
    if(record.inGroup&&record.who==='顾晏'){
      if(!records.some(entry=>entry.marked&&entry.inGroup&&entry.who==='顾晏'&&entry.content===record.content))
        markedGroupMessages.delete(record.content);
      if(collectedEvidence.delete('E10'))checkLastReplies();
    }
    syncLinks();
    updateCount();
    updateEvidenceCount();
  }
  function toggleMessage(bubble,automatic=false){
    const row=bubble.closest('.chat-row'), key=row?.dataset.messageId;
    if(!key)return;
    const content=bubble.textContent.trim()||bubble.querySelector('img')?.alt||'[图片]';
    if(resume&&content!==tutorialLine)return;
    const stored=messageRecord(bubble);
    if(automatic&&stored)return;
    if(stored?.marked){
      syncMessageMark(bubble,key,false);
      removeRecord(stored);
      if(resume){
        waitingForTap=false;
        showTutorial();
      }
      return;
    }
    const who=row.querySelector('.chat-name')?.textContent||'沈以';
    const inGroup=key.startsWith(group+'-');
    const ids=[];
    if(!automatic&&who==='顾晏'&&inGroup){
      markedGroupMessages.add(content);
      if(content.includes('我给她带过饭，她不要'))ids.push('E03');
      if(content.includes('我十点半就到啦'))ids.push('E05');
    }
    for(const id of ids)collectEvidenceId(id);
    if(stored)Object.assign(stored,{marked:true,ids});
    else records.push({
      type:'message',key,who,content,inGroup,ids,marked:!automatic,
      time:row.dataset.timestamp||chatTimestamp($('phone-status-time').textContent)
    });
    if(!automatic)syncMessageMark(bubble,key,true);
    updateCount();
    if(resume){
      waitingForTap=true;
      teachCapture(false);
    }
  }
  window.keepMealQuote=()=>{
    const row=threads.group.rows.find(row=>row.textContent.includes('我给她带过饭，她不要'));
    if(row)toggleMessage(row.querySelector('.chat-bubble'),true);
  };
  function continueChat() {
    if (!waitingForTap || !resume) return;
    tip.hidden = true; waitingForTap = false;
    camera.classList.remove('guide-target');
    archive.classList.remove('guide-target');
    const next = resume; resume = null; next();
  }
  window.beginNewPlayerGuide = next => {
    if(endingCollection.returning||rewind.replaying)return next();
    resume = next;
    showTutorial();
  };
  const remember=button('记住',null,'remember-message');
  remember.hidden=true;
  document.body.append(remember);
  function dismissRemember(){
    remember.hidden=true;
    remember.onclick=null;
  }
  document.addEventListener('pointerdown',e=>{
    if(e.target!==remember)dismissRemember();
  },true);
  function offerSave(bubble){
    const bounds=bubble.getBoundingClientRect();
    remember.textContent=messageRecord(bubble)?.marked?'取消记住':'记住';
    const left=Math.max(8,Math.min(innerWidth-115,bounds.left));
    const below=resume||bounds.top<56;
    remember.style.left=left+'px';
    remember.style.top=Math.min(innerHeight-52,below?bounds.bottom+6:bounds.top-48)+'px';
    remember.hidden=false;
    remember.onclick=()=>{
      dismissRemember();
      if(bubble.isConnected)toggleMessage(bubble);
    };
  }
  function bindSaving(log){
    let hold, start, pressedBubble;
    function cancelHold(){
      clearTimeout(hold);
      hold=null;
      start=null;
    }
    log.addEventListener('contextmenu',event=>{
      const bubble=event.target.closest('.chat-bubble');
      if(!bubble?.closest('[data-message-id]')||bubble.closest('.guide-item'))return;
      event.preventDefault();
      if(event.pointerType==='touch'||event.sourceCapabilities?.firesTouchEvents)return;
      cancelHold();
      dismissRemember();
      toggleMessage(bubble);
    });
    log.addEventListener('pointerdown',event=>{
      cancelHold();
      pressedBubble=null;
      const bubble=event.target.closest('.chat-bubble');
      if(event.button!==0||!bubble?.closest('[data-message-id]')||bubble.closest('.guide-item'))return;
      start={x:event.clientX,y:event.clientY};
      hold=setTimeout(()=>{
        pressedBubble=bubble;
        offerSave(bubble);
      },600);
    });
    log.addEventListener('pointermove',event=>{
      if(start&&Math.hypot(event.clientX-start.x,event.clientY-start.y)>12)cancelHold();
    });
    log.addEventListener('scroll',()=>{
      cancelHold();
      dismissRemember();
    });
    for(const type of ['pointerup','pointercancel','pointerleave'])log.addEventListener(type,cancelHold);
    log.addEventListener('click',event=>{
      if(event.target.closest('.chat-bubble')!==pressedBubble||!pressedBubble)return;
      pressedBubble=null;
      event.preventDefault();
      event.stopImmediatePropagation();
    },true);
  }
  bindSaving(chat);
  bindSaving($('phone-thread-view'));
  phone.addEventListener('click', e => { if (waitingForTap && !e.target.closest('.guide-tip,.chat-row,.guide-toolbar,.guide-panel')) continueChat(); });
  const mealView=$('meal-view'), viewport=$('meal-viewport'), image=$('meal-enlarged');
  const toolbar=element('div','photo-actions');
  toolbar.innerHTML='<span aria-live="polite"></span><button type="button">放大</button><button type="button">截图</button>';
  const [zoom,capture]=toolbar.querySelectorAll('button');
  const hint=toolbar.firstElementChild;
  toolbar.append($('meal-close'));
  mealView.append(toolbar);

  function setZoom(enlarge,x=0.5,y=0.5){
    viewport.classList.toggle('zoomed',enlarge);
    zoom.textContent=enlarge?'还原':'放大';
    hint.textContent=enlarge?'滚动找细节，拍清后点「截图」':'点照片放大后可截图留证';
    viewport.scrollLeft=image.width*x-viewport.clientWidth/2;
    viewport.scrollTop=image.height*y-viewport.clientHeight/2;
  }
  new MutationObserver(()=>setZoom(false)).observe(mealView,{attributes:true,attributeFilter:['open']});
  image.onclick=e=>{
    if(!viewport.classList.contains('zoomed'))setZoom(true,e.offsetX/image.width,e.offsetY/image.height);
  };
  zoom.onclick=()=>setZoom(!viewport.classList.contains('zoomed'));
  capture.onclick=()=>{
    if(!image.complete||!image.naturalWidth){hint.textContent='请稍后重试';return}
    const left=viewport.scrollLeft/image.width, top=viewport.scrollTop/image.height;
    const width=Math.min(1,viewport.clientWidth/image.width);
    const height=Math.min(1,viewport.clientHeight/image.height);
    const ids=[];
    if(image.src.endsWith('/jiangli-meal.jpg') && viewport.classList.contains('zoomed')){
      // 日期在原图中的归一化范围。两处均需完整落入截图。
      const visible=(x1,y1,x2,y2)=>left<=x1 && top<=y1 && left+width>=x2 && top+height>=y2;
      if(visible(.703,.783,.745,.815))ids.push('E01');
      if(visible(.96,.936,.987,.955))ids.push('E02');
    }
    for(const id of ids)collectEvidenceId(id);
    records.push({type:'photo',time:investigationActive?'9月18日 周三 '+visitClock.textContent:chatTimestamp($('phone-status-time').textContent),src:image.src,ids,left,top,width,height});
    updateCount();
    hint.textContent='照片已保存';
  };
  camera.onclick = e => {
    e.stopPropagation();
    const source = !$('phone-lock').hidden ? $('phone-lock') :
      !chat.hidden ? chat : $('contacts-list');
    const ids=[];
    const clone = source.cloneNode(true);
    if(withdrawUntil){
      const fragment=source===chat?$('withdraw-live')?.querySelector('.chat-bubble'):source.querySelector('p');
      const bounds=fragment?.getBoundingClientRect(),area=source.getBoundingClientRect();
      if(bounds&&bounds.height>0&&bounds.top>=area.top&&bounds.bottom<=area.bottom&&
         !panel.classList.contains('show')&&fragment.textContent.includes(withdrawFragment)&&performance.now()<withdrawUntil){
        ids.push('E07');
        collectEvidenceId('E07');
      }
    }
    if(source===chat){
      const area=chat.getBoundingClientRect();
      Array.from(chat.children).forEach((row,i)=>{
        const box=row.getBoundingClientRect();
        if(box.bottom<=area.top||box.top>=area.bottom)clone.children[i].hidden=true;
      });
      Array.from(clone.children).filter(row=>row.hidden).forEach(row=>row.remove());
    }
    clone.removeAttribute('id');
    clone.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'));
    records.push({type:'snapshot',ids,time:chatTimestamp($('phone-status-time').textContent),html:clone.outerHTML});
    updateCount();
    if(waitingForTap)teachCapture(true);
    else{
      clearTimeout(feedbackTimer);
      feedback.textContent='截图已存入「保存记录」';
      feedback.hidden=false;
      feedbackTimer=setTimeout(()=>feedback.hidden=true,1300);
    }
  };

  const deletion=element('dialog','guide-delete');
  deletion.setAttribute('aria-labelledby','delete-heading');
  deletion.innerHTML=`
    <h2 id="delete-heading">删除这张截图？</h2>
    <p id="delete-message"></p>
    <footer>
      <button type="button" id="cancel-delete" autofocus>取消</button>
      <button type="button" class="confirm-delete">删除截图</button>
    </footer>`;
  document.body.append(deletion);
  $('cancel-delete').onclick=()=>deletion.close();

  function confirmDelete(record,list,item){
    const lost=record.ids.filter(id=>!records.some(other=>other!==record&&other.ids.includes(id)));
    $('delete-message').textContent=lost.length
      ?'这是「'+lost.map(shortEvidenceTitle).join('、')+'」的唯一截图。删除后，相关证据、已验证的连线和已选附件也会移除。'
      :'将从保存记录中移除这张 '+record.time+' 的截图。';
    deletion.querySelector('.confirm-delete').onclick=()=>{
      deletion.close();
      removeRecord(record);
      item.remove();
      if(!records.length)renderRecords(list);
    };
    deletion.showModal();
  }
  function renderRecords(list=panel.querySelector('.guide-list')) {
    list.replaceChildren();
    if (!records.length) { list.textContent = '还没有保存的记录。'; return; }
    records.slice().reverse().forEach(r => {
      const item=element('div','guide-item');
      const meta = document.createElement('small'); meta.textContent = r.time + ' · ' + (r.type==='message'?'聊天收藏':'截图');
      const heading=element('div','guide-record-heading');
      heading.append(meta);
      if(r.type==='snapshot'||r.type==='photo'){
        const remove=button('删除',()=>confirmDelete(r,list,item));
        remove.setAttribute('aria-label','删除 '+r.time+' 的截图');
        heading.append(remove);
      }
      item.append(heading);
      if (r.type==='message') { item.append(element('div','',r.who+'：'+r.content)); }
      else if (r.type==='photo') {
        const frame=document.createElement('div');
        frame.style.overflow='hidden';
        const photo=document.createElement('img');
        photo.src=r.src;
        photo.alt='保存的照片';
        photo.style.cssText='display:block;width:'+100/r.width+'%;max-width:none;transform:translate('+
          (-r.left*100)+'%,'+(-r.top*100)+'%)';
        photo.onload=()=>{frame.style.aspectRatio=(photo.naturalWidth*r.width)/(photo.naturalHeight*r.height)};
        frame.append(photo);
        item.append(frame);
      }
      else { const shot=element('div','guide-snapshot');shot.innerHTML=r.html;shot.style.overflowY='auto';
        shot.querySelectorAll('button,[tabindex]').forEach(node=>node.tabIndex=-1);
        const lock=shot.querySelector('.phone-lock');
        if(lock){lock.style.cssText='height:auto;padding:6px';lock.querySelector('.lock-time').style.fontSize='18px';lock.querySelector('.lock-notice').style.padding='8px';}
        item.append(shot); }
      const status=document.createElement('small');
      status.textContent=r.ids.length?r.ids.join(' · '):'未形成有效证据';
      item.append(status);
      list.append(item);
    });
  }
  window.copySavedRecords=()=>records.map(record=>({...record,ids:[...record.ids]}));
  window.restoreSavedRecords=saved=>{
    records.splice(0,records.length,...saved);
    markedGroupMessages.clear();
    for(const record of records){
      if(!record.marked)continue;
      if(record.inGroup&&record.who==='顾晏')markedGroupMessages.add(record.content);
      for(const thread of Object.values(threads)){
        const row=thread.rows.find(row=>row.dataset.messageId===record.key);
        if(row)row.classList.add('guide-saved-row');
      }
    }
    updateCount();
  };
  window.renderSavedRecords=renderRecords;
})();
