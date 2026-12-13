// 会话、消息和选项沿用 v1.2 的独立线程模型。
const intro=$('intro'), log=$('chat-log'), lock=$('phone-lock'), toast=$('wechat-toast');
const back=$('chat-back'), hint=$('phone-continue');
const foodStats={接梗值:0,反串值:0,信任值:0,警觉值:0,共谋:0};
let counterPlays=0;
const group='group', me='沈以';
const names={group:'日常速通群',dm:'江梨',song:'宋璐',wudi:'吴迪',guyan:'顾晏'};
const threads={};
const setTime=time=>$('phone-status-time').textContent=time;
const scrollEnd=()=>{log.scrollTop=log.scrollHeight};
const photo=text=>/^@\S+\.(png|jpe?g|webp|gif|svg)$/i.test(text);
const stickerLabels={
  '005.gif':'奶龙挥手','018.png':'眼镜奶龙比耶','267.webp':'黑衣奶龙抱臂',
  '030.gif':'拍桌大笑','257.png':'淡定的奶龙','035.png':'小朋友比耶',
  '112.png':'奶龙切换战斗模式','033.png':'西装男士欢快庆祝',
  '106.gif':'奶龙若无其事地摸鼻子','017.png':'小黑猫端碗求奶茶'
}
const stickerText=text=>text.startsWith('@stickers/')||text==='@cat-meme.svg'||text==='@sticker-shen.jpg'||text==='__STICKER__';
const wait=ms=>new Promise(done=>playback.delay(done,ms));
const messageWait=ms=>new Promise(done=>playback.message(done,ms));
let current=null, pending, advance, prompt, typingThread, canBack=false;
const foodSpeakers={吴迪:['迪','#6e9c78'],黎朝:['黎','#75878c'],宋璐:['璐','#c28e9c'],顾晏:['晏','#b08b6e'],江梨:['梨','#9c8aaf'],沈以:['以','#7691ad']};
function element(tag,cls='',text=''){
  const el=document.createElement(tag)
  el.className=cls
  el.textContent=text
  return el
}
function button(text,onclick,cls=''){
  return Object.assign(element('button',cls,text),{type:'button',onclick})
}
for(const [id,name] of Object.entries(names)){
  let row=$('contact-'+(id==='dm'?'jiangli':id))
  if(!row){
    const [letter,color]=foodSpeakers[name]
    row=button('',null,'contact-row')
    row.id='contact-'+id
    row.hidden=true
    row.innerHTML=`<span class="contact-avatar" style="background:${color}">${letter}</span>
      <span class="contact-info"><b>${name}</b><small>点击查看聊天</small></span>`
    row.insertAdjacentHTML('beforeend',`<span class="contact-unread" id="${id}-unread" hidden></span>`)
    $('contacts-list').append(row)
  }
  row.onclick=()=>openThread(id)
  threads[id]={row,preview:row.querySelector('small'),badge:row.querySelector('.contact-unread'),unread:0,rows:[]}
  unread(id,0)
}
function unread(id,count=threads[id].unread+1){
  const t=threads[id]
  t.unread=count
  if(t.badge){
    t.badge.hidden=!count
    t.badge.textContent=count>9?'9+':count||''
  }
}
function chatRow([name,text]){
  if(!name)return element('div','withdrawn-line',text)
  const [letter,color]=foodSpeakers[name], self=name===me
  const row=element('div','chat-row'+(self?' self':'')), avatar=element('div','chat-avatar',letter)
  const content=element('div','chat-content'),bubble=element('div','chat-bubble')
  avatar.style.background=color
  if(!self)content.append(element('div','chat-name',name))
  if(photo(text)||text==='__SHENYI_PHOTO__'){
    const selfie=text==='__SHENYI_PHOTO__', sticker=stickerText(text)
    const img=element('img',selfie?'chat-photo':'meal-photo'+(sticker?' sticker-img':''))
    if(selfie)bubble.classList.add('image-bubble')
    if(sticker)bubble.classList.add('sticker')
    img.alt=selfie?'沈以的照片':sticker?(stickerLabels[text.split('/').pop()]||'表情包'):name+'的餐盘'
    img.onload=()=>{if(log.contains(img))scrollEnd()}
    img.src=selfie?'沈以.webp':text.slice(1)
    bubble.append(img)
  }else if(text==='__STICKER__'){
    bubble.classList.add('sticker')
    bubble.append(element('span','sticker-emoji','🐶'))
  }else bubble.textContent=text
  content.append(bubble)
  row.append(avatar,content)
  return row
}
// 每个会话的气泡只创建一次，切换联系人时重新挂载。
function append(id,row){
  threads[id].rows.push(row)
  if(current===id){log.append(row);scrollEnd()}
  return row
}
let chatDate='9月6日 周五';
function chatTimestamp(time){
  return chatDate+' '+time.slice(-5);
}
function stamp(id,time){
  const label=chatTimestamp(time);
  threads[id].timestamp=label;
  append(id,element('div','chat-time',label));
}
function say(id,name,text,notifyUnread=true){
  const row=chatRow([name,text])
  if(name){
    row.dataset.messageId=id+'-'+threads[id].rows.length;
    row.dataset.timestamp=threads[id].timestamp;
  }
  append(id,row)
  if(name && notifyUnread) window.storyCue?.(name===me?'keys':'ping')
  if(!name)return row
  const preview=stickerText(text)?'[表情包]':photo(text)||text==='__SHENYI_PHOTO__'?'[图片]':text
  threads[id].preview.textContent=(id===group?name+'：':'')+preview
  if(current!==id&&notifyUnread){unread(id);syncUnread()}
  return row
}

function setTitle(){
  $('chat-title').textContent=!current?'联系人':current===group?'日常速通群（6）':
    names[current]+(typingThread===current?' 正在输入…':'');
}
function renderPrompt(){
  const active=prompt?.thread===current;
  if(prompt){
    if(prompt.panel.id==='action-card')prompt.panel.classList.toggle('show',active);
    else prompt.panel.hidden=!active;
  }
  $('phone-input').hidden=!current||active;
}
function syncUnread(){
  $('back-unread').hidden=!current||!Object.entries(threads).some(([id,t])=>id!==current&&t.unread>0);
}
function openThread(id){
  current=id;
  back.style.visibility=id&&canBack?'visible':'hidden';
  $('contacts-list').hidden=!!id;
  log.hidden=!id;
  toast.hidden=!pending||!id||pending.id===id;
  log.replaceChildren(...(id?threads[id].rows:[]));
  if(id)unread(id,0);
  syncUnread();
  setTitle();
  renderPrompt();
  scrollEnd();
  if(pending?.id===id){
    const notification=pending;
    pending=null;
    notification.resolve();
  }
}
function copyThread(id){
  return threads[id].rows.map(row=>row.cloneNode(true));
}
function notify(id,text,time){
  if(time)setTime(time);
  const thread=threads[id];
  thread.row.hidden=false;
  thread.preview.textContent=text;
  unread(id,current===id?0:thread.unread+1);
  syncUnread();
  if(current===id)return Promise.resolve();
  if(current){
    toast.querySelector('b').textContent=names[id];
    toast.querySelector('small').textContent=text;
    toast.hidden=false;
  }
  return new Promise(resolve=>{
    pending={id,resolve};
    if(rewind.replaying)queueMicrotask(()=>openThread(id));
  });
}
back.onclick=()=>{if(canBack)openThread(null)};
toast.setAttribute('role','button');
toast.tabIndex=0;
toast.onclick=event=>{
  event.stopPropagation();
  if(pending&&!toast.hidden&&canBack)openThread(pending.id);
};
toast.onkeydown=event=>{
  if(!['Enter',' '].includes(event.key))return;
  event.preventDefault();
  event.stopPropagation();
  toast.click();
};
function openChatPhoto(event){
  if(!event.target.matches('.meal-photo:not(.sticker-img),.chat-photo')||event.target.closest('.guide-item'))return;
  $('meal-enlarged').src=event.target.src;
  $('meal-view').showModal();
}
log.addEventListener('click',openChatPhoto);
$('meal-close').onclick=()=>$('meal-view').close();

async function play(id,rows,pace){
  for(const [index,[name,text,time]] of rows.entries()){
    if(time){stamp(id,time);setTime(time)}
    say(id,name,text);
    typingThread=id!==group&&rows[index+1]&&rows[index+1][0]!==me?id:null;
    setTitle();
    const defaultPace=stickerText(text)?1500:photo(text)?3000:Math.max(1500,Math.min(3600,text.length*85));
    await messageWait(pace?pace(text,index):defaultPace);
    while(current===id&&($('meal-view').open||log.scrollHeight-log.clientHeight-log.scrollTop>100))
      await wait(400);
    typingThread=null;
    setTitle();
  }
}
function choose(id,panel,attr,fallback,seconds=10){
  const key=id+'/'+attr;
  const wasReplaying=rewind.replaying;
  const buttons=[...panel.querySelectorAll('button[data-'+attr+']')];
  const replayChoice=rewind.prepareChoice(key,fallback??buttons[0].getAttribute('data-'+attr));
  if(replayChoice)return Promise.resolve(replayChoice.value);
  if(wasReplaying&&current!==id)openThread(id);
  prompt={thread:id,panel};
  renderPrompt();
  scrollEnd();
  const deadline=seconds?rewind.now()+seconds*1000:Infinity;
  const clock=panel.querySelector('.countdown,.action-clock');
  if(clock)clock.textContent=seconds+' 秒';
  return new Promise(resolve=>{
    function finish(value){
      const before=buttons.length>1?rewind.checkpoint():null;
      clearInterval(timer);
      panel.onclick=null;
      panel.hidden=panel.id!=='action-card';
      panel.classList.remove('show');
      prompt=null;
      renderPrompt();
      const label=buttons.find(item=>item.getAttribute('data-'+attr)===value)?.textContent.trim()||'限时回答';
      rewind.remember(key,value,label,before);
      resolve(value);
    }
    const timer=seconds&&setInterval(()=>{
      const remaining=Math.ceil((deadline-rewind.now())/1000);
      if(remaining<=0)finish(fallback);
      else if(clock)clock.textContent=remaining+' 秒';
    },100);
    panel.onclick=event=>{
      const item=event.target.closest('button');
      if(!item||current!==id)return;
      finish(rewind.now()>=deadline?fallback:item.getAttribute('data-'+attr));
    };
  });
}
const actions=element('div','assignment-actions');
actions.hidden=true;
$('phone-input').before(actions);
function choices(id,labels,fallback,seconds=10,attr='answer'){
  const clock=element('span','countdown');
  const buttons=Object.entries(labels).map(([value,label])=>{
    const item=button(label);
    item.setAttribute('data-'+attr,value);
    return item;
  });
  actions.replaceChildren(...(seconds?[clock]:[]),...buttons);
  return choose(id,actions,attr,fallback,seconds);
}
function continueWith(run){
  advance=()=>{advance=null;run()};
  if(rewind.replaying)queueMicrotask(()=>advance?.());
}
function nextScene(run,label){
  hint.textContent=label;
  hint.classList.add('show');
  continueWith(()=>{hint.classList.remove('show');run()});
}
function advanceStory(event){
  if(advance&&!event.target.closest('#intro-phone'))advance();
}
intro.onclick=advanceStory;
document.addEventListener('keydown',event=>{
  if(!intro.classList.contains('show')||document.querySelector('dialog[open]')||event.target.closest?.('button,input,[role="button"]')||!['Enter',' '].includes(event.key)||event.repeat)return;
  event.preventDefault();
  advanceStory(event);
});
function lockPhone(locked){
  lock.hidden=!locked;
  $('phone-chat').hidden=locked;
}
async function transition(scene,date,time,id,preview,stampText=time,delays=[600,2100,3200]){
  const [change,raise,unlock]=delays;
  const raised=wait(raise);
  canBack=false;
  $('intro-phone').classList.add('lowered');
  if(change)await wait(change);
  intro.className='intro show '+scene;
  if(date){
    lock.querySelector('.lock-date').textContent=date;
    const [weekday,day]=date.split(' · ');
    chatDate=day+' '+weekday.replace('星期','周');
  }
  lock.querySelector('.lock-time').textContent=time;
  lock.querySelector('strong').textContent=names[id]+'收到一条新消息';
  lock.querySelector('p').textContent=preview;
  lock.querySelector('small').textContent='微信　现在';
  setTime(time);
  lockPhone(true);
  await raised;
  $('intro-phone').classList.remove('lowered');
  await new Promise(resolve=>queueLockNoticeAdvance(resolve,unlock-raise));
  lockPhone(false);
  canBack=true;
  openThread(id);
  stamp(id,stampText);
}
function counter(alert=true){
  foodStats.反串值++;
  counterPlays++;
  if(alert)foodStats.警觉值++;
}
