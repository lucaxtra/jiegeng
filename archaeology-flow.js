function archPanelEl(cls,html){
 const el=flowElement('section',cls,html);
 el.hidden=true;
 return el;
}
const archPanel=archPanelEl('arch-panel', `
 <div class="arch-card">
  <h2>群聊考古</h2>
  <p class="arch-note">群聊只能查到入群后的消息。更早的记录，翻翻贴吧。</p>
  <form id="arch-form"><input id="arch-query" aria-label="搜索关键词" placeholder="输入关键词"><button type="submit">搜索</button></form><div class="arch-chips" id="arch-chips"></div>
  <div class="arch-results" id="arch-results" aria-live="polite"></div>
  <button class="arch-close" type="button" id="arch-close">收起</button>
 </div>`);
const phonePanel=archPanelEl('phone-panel', `
 <div class="phone-card">
  <div class="phone-tabs" id="phone-tabs"></div>
  <div id="phone-thread-view"></div>
  <div class="phone-foot">
   <button class="arch-close" type="button" id="phone-search">群聊考古</button>
   <button class="arch-close" type="button" id="phone-close">收起</button>
  </div>
 </div>`);

function searchIndex(){
 const results={
   敏感:['贴吧 · 去年 11 月 · 日常速通群笑话合集（持续更新）',
     '吴迪笑宋璐「对的对的」刷屏。','江梨：宋璐就是太敏感了，哈哈哈。','回复：梨姐说得对。'],
   戏多:['9 月 16 日 · 吴迪','她是不是有点太敏感了 🙂 梨就是戏多。'],
   内耗:['9 月 16 日 · 顾晏','她最近有点内耗，敏感期。'],
   药罐子:[foodChoiceKind==='receipt'?'9 月 6 日 · 吴迪':'9 月 16 日 · 吴迪',
     foodChoiceKind==='receipt'?'药罐子实锤了哈哈':'药罐子实锤了哈哈 开玩笑 病号最大'],
   捡漏:['9 月 8 日 · 吴迪','梨捡了个大漏。'],
   两页PPT:['9 月 8 日 · 吴迪','两页PPT就能搞定吧！'],
   别麻烦别人:['9 月 6 日 19:02 · 江梨的个性签名','别麻烦别人。']
 };
 if(collectedEvidence.has('honor'))results.复核=['去年 · 旧群聊','有人问复核进展。','顾晏：结果出来前，先别替谁说话。'];
 if(foodStats.玩不起)results.玩不起=['9 月 13 日 · 吴迪','开个玩笑嘛。', {
   高冷:'高冷哥今天怎么不高冷了。',玩得起:'玩得起的人今天玩不起了？',潜水怪:'潜水怪今天浮上来了啊。'
 }[welcomeLabel]||'玩得起的人今天玩不起了？'];
 return results;
}

function showArchiveResult(input){
 const query=input.normalize('NFKC').replace(/\s+/g,'').toLowerCase();
 const aliases={ppt:'两页PPT',转宿舍:'别麻烦别人',评优:'复核',药:'药罐子',太敏感:'敏感'};
 const index=searchIndex();
 const word=aliases[query]||Object.keys(index).find(key=>key.toLowerCase()===query);
 const result=element('article','arch-block');
 const match=index[word];
 if(match){
   const [source,...lines]=match;
   result.append(element('h4','',source),...lines.map(line=>element('p','',line)));
   const id={敏感:'E09',戏多:'echo',复核:'review'}[word];
   if(id){
     collectEvidenceId(id);
     result.append(element('small','chain-category','已收进证据板 · '+shortEvidenceTitle(id)));
   }
 }else{
   const message=['复核','评优'].includes(query)?'先去宿舍走廊查看旧评优公示。':'没有找到相关记录。可以换个关键词，或点上方的关键词。';
   result.append(element('p','',message));
 }
 for(const chip of $('arch-chips').children)chip.classList.toggle('used',chip.textContent===word);
 $('arch-results').replaceChildren(result);
}
function openArchive(){
 const chips=$('arch-chips');
 chips.replaceChildren(...Object.keys(searchIndex()).map(word=>button(word,()=>showArchiveResult(word))));
 $('arch-query').value='';
 $('arch-results').replaceChildren();
 archPanel.hidden=false;
 chips.firstElementChild.focus();
}
$('arch-form').onsubmit=event=>{
 event.preventDefault();
 const input=$('arch-query').value.trim();
 if(input)showArchiveResult(input);
};
$('arch-open').onclick=openArchive;
$('phone-search').onclick=()=>{phonePanel.hidden=true;openArchive()};
$('arch-close').onclick=()=>{archPanel.hidden=true};

document.addEventListener('keydown',event=>{
 if(!investigationActive||event.key!=='Escape'||document.querySelector('dialog[open]'))return;
 if(!archPanel.hidden)archPanel.hidden=true;
 else if(!phonePanel.hidden)phonePanel.hidden=true;
});
$('phone-thread-view').addEventListener('click',openChatPhoto);
const reviewThreads={群聊:group,江梨:'dm',宋璐:'song',吴迪:'wudi',顾晏:'guyan'};
let threadCurrent='群聊';

function renderBoard(view){
 const controls=button('打开证据连线',openEvidenceBoard);
 view.append(controls);
 const cards=element('div','phone-evidence-cards');
 renderEvidenceCards(cards);
 view.append(cards);
}
function openReview(name){
 const available=Object.keys(reviewThreads).filter(label=>!threads[reviewThreads[label]].row.hidden);
 if(name in reviewThreads&&!available.includes(name))name='群聊';
 threadCurrent=name;
 phonePanel.hidden=false;
 const tabs=$('phone-tabs'), view=$('phone-thread-view');
 tabs.replaceChildren();
 view.replaceChildren();
 for(const label of [...available,'证据板','保存记录']){
   const tab=button(label,()=>openReview(label));
   tab.setAttribute('aria-pressed',String(label===name));
   tabs.append(tab);
 }
 if(name==='证据板')renderBoard(view);
 else if(name==='保存记录')window.renderSavedRecords(view);
 else{
   view.append(...copyThread(reviewThreads[name]));
   if(!view.childElementCount)view.append(element('div','chat-time','暂无记录'));
 }
 view.scrollTop=0;
 tabs.querySelector('[aria-pressed="true"]').focus({preventScroll:true});
}
$('launch').onclick=()=>openReview(threadCurrent);
$('phone-close').onclick=()=>{phonePanel.hidden=true};
