const truthScene=flowElement('dialog','truth-scene',`
 <header><strong>完整真相</strong><button id="truth-close" type="button">关闭</button></header>
 <section id="truth-chat"></section>
 <button id="truth-next" type="button">下一条</button>`);
const truthBeats=[
 ['去年 11 月',[
   ['吴迪','宋璐你能不能别天天对的对的啊哈哈哈。'],
   ['江梨','宋璐就是太敏感了，哈哈哈。'],
   ['顾晏','别这么说，她可能只是比较在意大家的看法 🙂'],
   ['宋璐','哈哈哈哈。'],
   ['宋璐','对的对的。']
 ]],
 ['今年 9 月',[
   ['吴迪','梨你是不是有点太敏感了哈哈哈。'],
   ['顾晏','别这么说，她可能只是比较在意大家的看法 🙂'],
   ['江梨','哈哈哈哈。'],
   ['江梨','那咋了。']
 ]]
];
function openTruth(){
 const chat=$('truth-chat'),next=$('truth-next');
 let index=0;
 function advance(){
   chat.replaceChildren();
   if(index<truthBeats.length){
     const [date,rows]=truthBeats[index++];
     chat.append(element('h3','',date),...rows.map(chatRow));
     next.textContent=index===1?'查看下一段':'对照两段聊天';
   }else{
     chat.append(element('h3','','去年 11 月 · 今年 9 月'));
     for(const [,rows] of truthBeats)chat.append(chatRow(rows.find(([name])=>name==='顾晏')));
     chat.append(element('p','truth-question','下一个，会是谁？'));
     next.textContent='返回';
     next.onclick=()=>truthScene.close();
   }
   chat.scrollTop=0;
 }
 next.onclick=advance;
 advance();
 truthScene.showModal();
 next.focus();
}
$('truth-open').onclick=openTruth;
$('truth-close').onclick=()=>truthScene.close();

const endingCollection=(()=>{
 const storageKey='jiegeng.endings.v1';
 const truthKey='jiegeng.truth.v1';
 let truthUnlocked=false;
 const keys=['ne','ce','de','te','he','we','be','timeout'];
 let saved=true;
 const unlocked=new Set();
 const failureKey='jiegeng.failures.v1';
 let failures=0;
 function read(){
   try{
     truthUnlocked=truthUnlocked||localStorage.getItem(truthKey)==='1';
     const list=JSON.parse(localStorage.getItem(storageKey)||'[]');
     if(Array.isArray(list))for(const key of list)if(keys.includes(key))unlocked.add(key);
     const count=Number(localStorage.getItem(failureKey));
     if(Number.isSafeInteger(count)&&count>=0)failures=count;
   }catch{saved=false}
 }
 read();
 const gallery=document.createElement('dialog');
 gallery.id='ending-gallery';
 gallery.setAttribute('aria-labelledby','gallery-title');
 gallery.innerHTML='<header><h2 id="gallery-title">结局收集</h2><output></output><button type="button">关闭</button></header><p id="ending-storage-note" hidden>浏览器无法保存进度，本次解锁仅在当前页面有效。</p><div id="ending-slots"></div><article id="ending-replay" hidden></article>';
 document.body.append(gallery);
 const slots=$('ending-slots'),detail=$('ending-replay'),close=gallery.querySelector('button');
 function list(){
   read();slots.replaceChildren();slots.hidden=false;detail.hidden=true;close.textContent='关闭';
   $('ending-storage-note').hidden=saved;
   gallery.querySelector('output').textContent=unlocked.size+' / '+keys.length;
   keys.forEach((key,i)=>{
     const item=document.createElement('button'),label=document.createElement('small'),title=document.createElement('b');
     item.type='button';item.disabled=!unlocked.has(key);
     label.textContent='0'+(i+1)+(item.disabled?'':'　'+(key==='timeout'?'???':key.toUpperCase()));
     title.textContent=item.disabled?'未解锁':ENDINGS[key].title;
     item.append(label,title);slots.append(item);
     item.onclick=()=>{
       if(!unlocked.has(key))return;
       const data=ENDINGS[key];detail.replaceChildren();slots.hidden=true;detail.hidden=false;close.textContent='返回';
       for(const [tag,text] of [['h3',data.title],...data.body.map(t=>['p',t]),['blockquote',data.mono.join('\n')]]){
         detail.append(element(tag,'',text));
       }
       if(key==='he'&&truthUnlocked)detail.append(button('重看「完整真相」',openTruth));
       gallery.scrollTop=0;close.focus();
     };
   });
 }
 close.onclick=()=>detail.hidden?gallery.close():list();
 gallery.oncancel=e=>{if(!detail.hidden){e.preventDefault();list()}};
 function open(){list();gallery.showModal();gallery.scrollTop=0}
 $('chapter-open').onclick=open;
 $('ending-back').onclick=open;
 function unlock(key,bonus=false){
   if(!keys.includes(key))return false;
   read();unlocked.add(key);
   if(bonus)truthUnlocked=true;
   if(key!=='he')failures++;
   try{
     localStorage.setItem(storageKey,JSON.stringify([...unlocked]));
     localStorage.setItem(failureKey,String(failures));
     if(truthUnlocked)localStorage.setItem(truthKey,'1');
     saved=true;
   }catch{saved=false}
   return saved;
 }
 return {unlock,returning:unlocked.size>0,failures};
})();

const actPicker=flowElement('dialog','rewind-dialog act-picker',`
 <header><h2 id="act-title">选择章节</h2><button type="button" id="act-close">关闭</button></header>
 <p>从所选章节开始。此前的对话按默认回答补齐，需主动收集的证据仍需自己寻找。</p>
 <div id="act-list"></div>`);
actPicker.setAttribute('aria-labelledby','act-title');
[
 ['序幕','空座位','9月18日 17:20'],
 ['第一幕','宿舍楼一楼','9月6日'],
 ['第二幕','食堂','9月6日 19:30'],
 ['第三幕','分工夜','9月8日 20:00'],
 ['第四幕','展示日','9月13日 09:10'],
 ['第五幕','缺席审判','9月16日 11:35'],
 ['第六幕','撤回','9月17日 01:15'],
 ['第七幕','自由搜证','9月18日 15:00']
].forEach(([label,title,date],act)=>{
 const item=button('',()=>{
   actPicker.close();
   if(!act)return $('start').click();
   $('splash').hidden=true;
   if(act===1){
     intro.classList.add('show');
     renderIntroBeat();
   }else rewind.skipTo(act);
 });
 item.append(element('small','',label),element('strong','',title),element('time','',date));
 $('act-list').append(item);
});
$('act-open').onclick=()=>actPicker.showModal();
$('act-close').onclick=()=>actPicker.close();

function resumeInvitation(){
 $('splash').hidden=true;
 $('intro').classList.add('show');
 startChatSequence();
}
if(endingCollection.returning){
 const name=['江梨','梨','那个谁',''][Math.min(3,endingCollection.failures)];
 const contact=$('contact-jiangli');
 contact.querySelector('b').textContent=name;
 if(!name)contact.querySelector('.contact-avatar').textContent='';
 const skip=button('跳过序幕',()=>{
   $('splash').hidden=true;
   const memory=flowElement('section','investigation-intro','<strong>你记得 9 月 18 日 17:20 的雨。</strong>');
   setTimeout(()=>{
     memory.remove();
     resumeInvitation();
   },1800);
 },'secondary');
 skip.id='skip-prologue';
 $('start').after(skip);
}
const rainReturn=new URL(location.href);
if(rainReturn.searchParams.get('from')==='rain'){
 rainReturn.searchParams.delete('from');
 try{history.replaceState(null,'',rainReturn.href)}catch{}
 $('start').click();
}
