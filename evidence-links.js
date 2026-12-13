const directions={experience:'她的处境',driver:'谁在推动',pattern:'伤害的方式'};
const linkRules=[
 {id:'time',direction:'driver',title:'展示当天的时间差',ids:['E05','E08'],
  message:'你说十点半才到。八点四十七改展示顺序的 GU，是谁？',reply:['顾晏','在宿舍也能改啊。给她多留点时间，有什么问题吗？'],
  result:'顾晏说自己十点半才到，顺序却在 08:47 被一个署名 GU 的人改过。时间对不上，但还无法仅凭缩写确认修改者。'},
 {id:'move',direction:'experience',title:'搬寝从什么时候开始',ids:['E02','E11','move-note'],
  message:'从餐盘边的表角，到领表登记、门口的搬寝条，你想了很久吧。',reply:['江梨','嗯。要不要搬，我想自己做决定。'],
  result:'江梨在群里摊牌前就已带着申请表，9 月 12 日还登记领取过空白表。她一直在为搬走做准备，门上的日期仍是空白。'},
 {id:'label',direction:'pattern',title:'「敏感」是谁的话',ids:['E04','E06','E09'],
  message:'去年你说宋璐太敏感了。后来，别人又用这句话说你。',reply:['江梨','她那时候为什么不说话……我现在好像知道了。'],
  alternative:['E09','echo'],
  alternateResult:'去年江梨拿「敏感」调侃宋璐，今年吴迪用同一个词说江梨「戏多」。一场玩笑换了人，却没换说法。',
  result:'「内耗」和「敏感」很快成了顾晏替江梨解释一切的词。在更早的旧帖里，江梨也曾把类似的话用在宋璐身上。'},
 {id:'work',direction:'experience',title:'第三块真的很轻松吗',ids:['drafts','schedule','loan'],
  message:'他们说两页 PPT 就够了。可你借了数据处理的书，排在最后讲，还改了四版。',reply:['江梨','第四版……我还以为没人看过。'],
  result:'江梨为第三块重做过至少四版，还另找了数据处理资料。她的第三块排在最后，却绝不是群里说的「两页 PPT」。'},
 {id:'medicine',direction:'experience',title:'玩笑背后的身体状况',ids:['E01','delivery','canteen'],
  message:'小票、那袋急送的药，还有你问阿姨能不能刷饭卡的事，我都记得。',reply:['江梨','那天我胃疼得厉害。大家一笑，我就跟着笑了。'],
  result:'从校医室的小票到后来的急送，再到她问能不能刷饭卡买药，江梨的身体状况早有迹象。群里把它传成了一个标签。'},
 {id:'last',direction:'driver',title:'谁替大家把话说完',ids:['E03','E10'],
  message:'从带饭到每次帮她解释，怎么最后一句总是顾晏替她说？',reply:['吴迪','我还真翻了翻。每次他说完，我们就换话题了。'],
  result:'带饭听上去像关心，同时也替江梨解释了她为什么这样做。长期看下来，顾晏常是给一段讨论定下调子的人。'},
 {id:'honor-review',direction:'driver',title:'去年那次复核',ids:['honor','review'],
  message:'去年公示后你提过复核。记录里连申请人的名字都没有，你怎么知道是谁？',reply:['顾晏','我也只是听说。谁说一定是她了？'],
  result:'江梨曾排在顾晏前面，顾晏也确实在群里提过复核。两份材料都没有留下复核申请人的姓名。'},
 {id:'withdrawal',direction:'pattern',title:'她想问的那句话',ids:['E06','E07'],
  message:'顾晏说你敏感。后来你问我是不是也这么想，又撤回了。',reply:['江梨','我怕你回一句「对啊」。'],
  result:'顾晏几小时前还在用「敏感」评价江梨。深夜发出的半句里，江梨开始用同样的词怀疑自己。'}
];
// 一个结论可能有多种取证方式。记录玩家实际校验的那组材料。
const foundLinks=new Map(), linkPicks=new Set();
const ruleById=new Map(linkRules.map(rule=>[rule.id,rule]));
const combinations=linkRules.flatMap(rule=>[rule.ids,rule.alternative].filter(Boolean)
 .map(materials=>({rule,materials})));
let hintIndex=0;

function missingDirections(ids){
 const covered=new Set();
 for(const id of ids)if(foundLinks.has(id))covered.add(ruleById.get(id).direction);
 return Object.keys(directions).filter(direction=>!covered.has(direction));
}
function syncLinks(){
 for(const [id,materials] of foundLinks){
   if(materials.some(item=>!collectedEvidence.has(item))){
     foundLinks.delete(id);
     attached.delete(id);
   }
 }
 for(const id of attached)if(!foundLinks.has(id)&&!collectedEvidence.has(id))attached.delete(id);
 updateMapGoal();
}
function updateMapGoal(){
 const missing=missingDirections(foundLinks.keys());
 const goal=$('map-goal');
 if(!goal)return;
 goal.textContent=missing.length
   ?'调查亮点，收集线索。到证据板连出三类证据链。'
   :'三类证据链已齐。去图书馆，发送时每类选一条。';
 $('map-progress').textContent='已验证 '+(3-missing.length)+' / 3 类';
}
function renderDirections(guide,missing){
 guide.replaceChildren();
 for(const [id,label] of Object.entries(directions)){
   const ready=!missing.includes(id);
   const tag=element('span',ready?'covered':'',(ready?'✓ ':'○ ')+label);
   guide.append(tag);
 }
}
const board=flowElement('dialog','evidence-workspace',`
 <div class="link-layout">
  <section class="link-window" aria-labelledby="board-heading">
   <header class="link-header">
    <h2 id="board-heading">证据连线板</h2>
    <output id="link-progress"></output>
   </header>
   <p class="link-note">选一张卡可获取提示，选齐两到三张再校验。破局时要发送以下三类证据链，各一条。</p>
   <div class="direction-row" id="board-directions"></div>
   <p class="link-evidence-help">记下关键对话、截图、调查现场或搜索群聊都能取证。点「提示连线」看组合，再点材料名找出处。</p>
   <div id="link-picks" aria-label="对比槽" aria-live="polite"></div>
   <div id="link-pool" aria-label="已收集的证据"></div>
   <div class="board-actions">
    <button type="button" id="link-check">校验时间线</button>
    <button type="button" id="show-chain-hint" aria-controls="chain-hint">提示连线</button>
    <button type="button" id="link-clear">清空</button>
    <button type="button" id="board-close">收起</button>
   </div>
   <p id="link-feedback" role="status"></p>
   <p id="chain-hint" role="status" hidden></p>
   <button type="button" class="mobile-chain-jump" id="link-jump-found" hidden>查看已找到的证据链 ↓</button>
  </section>
  <aside class="link-window found-window" aria-labelledby="found-heading">
   <h2 id="found-heading">已找到的证据链</h2>
   <button type="button" class="mobile-chain-jump" id="link-jump-board">返回连线板 ↑</button>
   <div id="board-found"></div>
  </aside>
 </div>`);
board.setAttribute('aria-labelledby','board-heading');
$('board-close').onclick=()=>board.close();

const detailDialog=flowElement('dialog','investigation-object evidence-detail',`
 <p id="detail-source"></p><h2 id="detail-title"></h2><p id="detail-text"></p>
 <button type="button" id="detail-return">返回</button>`);
detailDialog.setAttribute('aria-labelledby','detail-title');
$('detail-return').onclick=()=>detailDialog.close();

function showEvidenceDetail(id){
 const item=evidence[id];
 const found=collectedEvidence.has(id);
 $('detail-title').textContent=found?item.t:shortEvidenceTitle(id);
 $('detail-source').textContent=found?item.source:'待收集';
 $('detail-text').textContent=found?item.d:item.source;
 detailDialog.showModal();
}
function renderEvidenceCards(view){
 checkLastReplies();
 view.replaceChildren();
 for(const id of [...collectedEvidence].sort()){
   const card=element('details','evidence-card');
   card.append(element('summary','',evidence[id].t),element('p','',evidence[id].d));
   card.append(element('small','',evidence[id].source));
   view.append(card);
 }
 if(!view.childElementCount)view.append(element('p','board-empty','还没有收进证据板的记录。'));
}
function shortEvidenceTitle(id){
 return evidence[id].t.replace(/^E\d+\s*·\s*/,'');
}
function refreshLink(){
 hintIndex=0;
 $('chain-hint').hidden=true;
 $('link-feedback').textContent='';
 for(const id of linkPicks)if(!collectedEvidence.has(id))linkPicks.delete(id);
 const picks=$('link-picks'), pool=$('link-pool');
 const poolScroll=pool.scrollTop;
 picks.replaceChildren();
 pool.replaceChildren();
 if(!linkPicks.size)picks.append(element('span','link-placeholder','（尚未放入记录）'));
 else for(const id of linkPicks){
   const remove=button(shortEvidenceTitle(id)+' ×',()=>{
     linkPicks.delete(id);
     refreshLink();
     $('link-pool').querySelector('[data-link-id="'+id+'"]')?.focus({preventScroll:true});
   },'link-remove');
   remove.setAttribute('aria-label','移出'+shortEvidenceTitle(id));
   picks.append(remove);
 }
 for(const id of [...collectedEvidence].sort()){
   const chip=element('div','link-chip');
   const pick=button('',()=>{
     if(!linkPicks.delete(id)&&linkPicks.size<3)linkPicks.add(id);
     $('link-feedback').textContent='';
     refreshLink();
     pool.querySelector('[data-link-id="'+id+'"]')?.focus({preventScroll:true});
   },'link-pick');
   pick.append(element('span','',shortEvidenceTitle(id)),element('small','',evidence[id].time));
   pick.dataset.linkId=id;
   pick.setAttribute('aria-pressed',String(linkPicks.has(id)));
   pick.disabled=!linkPicks.has(id)&&linkPicks.size>=3;
   const detail=button('详情',()=>showEvidenceDetail(id),'link-detail');
   detail.setAttribute('aria-label','查看'+shortEvidenceTitle(id)+'详情');
   chip.append(pick,detail);
   pool.append(chip);
 }
 pool.scrollTop=poolScroll;
 if(!collectedEvidence.size)pool.append(element('p','board-empty','还没有可以连线的记录。'));
 $('link-check').disabled=!linkPicks.size;
 $('link-clear').disabled=!linkPicks.size;
 renderDirections($('board-directions'),missingDirections(foundLinks.keys()));
 $('link-progress').textContent='已验证 '+foundLinks.size+' / '+linkRules.length;
}
function chainFlow(materials){
 const path=element('ol','chain-flow');
 for(const id of materials){
   const card=element('li','',shortEvidenceTitle(id));
   path.append(card);
 }
 return path;
}
function renderFound(){
 const list=$('board-found');
 $('link-jump-found').hidden=!foundLinks.size;
 list.replaceChildren();
 for(const [id,materials] of foundLinks){
   const rule=ruleById.get(id);
   const card=element('article','found-chain');
   card.dataset.foundLink=id;
   const result=materials===rule.alternative?rule.alternateResult:rule.result;
   card.append(element('small','chain-category',directions[rule.direction]),element('h3','',rule.title),chainFlow(materials),element('p','',result));
   list.append(card);
 }
 if(!list.childElementCount)list.append(element('p','board-empty','校验成功的证据链会出现在这里。先点「提示连线」试一组。'));
 if(foundLinks.size===linkRules.length)list.append(element('p','chain-category','线索已串齐。破局后还有一段旧聊天。'));
}
function openEvidenceBoard(){
 $('link-feedback').textContent='';
 checkLastReplies();
 refreshLink();
 renderFound();
 board.showModal();
 board.scrollTop=0;
 board.querySelector('.link-window').scrollTop=0;
 $('board-found').scrollTop=0;
}
$('investigation-evidence').onclick=openEvidenceBoard;
$('link-jump-found').onclick=()=>{
 $('found-heading').scrollIntoView({block:'start'});
 $('link-jump-board').focus({preventScroll:true});
};
$('link-jump-board').onclick=()=>{
 board.scrollTop=0;
 $('show-chain-hint').focus({preventScroll:true});
};
function showChainHint(){
 const note=$('chain-hint');
 $('link-feedback').textContent='';
 note.hidden=false;
 const picks=[...linkPicks];
 const options=combinations.filter(({materials})=>picks.every(id=>materials.includes(id)));
 let prefix='';
 if(!options.length){
   if(picks.length>1){
     note.textContent='这几张卡不在同一条证据链上。只保留一张，再查看它的搭配。';
     return;
   }
   // 旁证可以单独发送，但不能代替正式的连线材料。
   const related=picks[0]==='application'?'move':'time';
   prefix='这张是旁证，不能直接连线。可调查相近的线索：';
   options.push(combinations.find(({rule})=>rule.id===related));
 }
 const missing=option=>option.materials.filter(id=>!collectedEvidence.has(id)).length;
 options.sort((a,b)=>Number(foundLinks.has(a.rule.id))-Number(foundLinks.has(b.rule.id))||missing(a)-missing(b));
 const index=hintIndex++%options.length;
 const {rule,materials}=options[index];
 note.replaceChildren(prefix+rule.title+(options.length>1?'（'+(index+1)+'/'+options.length+'）':'')+' · ');
 for(const [i,id] of materials.entries()){
   if(i)note.append(' → ');
   const item=button(shortEvidenceTitle(id),()=>showEvidenceDetail(id),'hint-source');
   item.title=collectedEvidence.has(id)?'查看证据':'查看获取位置';
   if(linkPicks.has(id))item.classList.add('picked');
   note.append(item);
 }
 if(options.length>1)note.append('　再点提示可换一组');
}
$('show-chain-hint').onclick=showChainHint;
$('link-clear').onclick=()=>{
 linkPicks.clear();
 $('link-feedback').textContent='';
 refreshLink();
};
$('link-check').onclick=()=>{
 if(linkPicks.size===1)return showChainHint();
 const matches=ids=>ids?.length===linkPicks.size&&ids.every(id=>linkPicks.has(id));
 const rule=linkRules.find(rule=>matches(rule.ids)||matches(rule.alternative));
 const feedback=$('link-feedback');
 if(!rule){
   if(combinations.some(({materials})=>[...linkPicks].every(id=>materials.includes(id))))return showChainHint();
   $('chain-hint').hidden=true;
   const pair=combinations.find(({materials})=>materials.length===2&&materials.every(id=>linkPicks.has(id)));
   feedback.textContent=pair
     ?'这里有两条能接上。试试只放入「'+pair.materials.map(shortEvidenceTitle).join('」和「')+'」。'
     :'这组记录还接不上。试试「提示连线」里的组合。';
   return;
 }
 const newLink=!foundLinks.has(rule.id);
 foundLinks.set(rule.id,matches(rule.ids)?rule.ids:rule.alternative);
 updateMapGoal();
 linkPicks.clear();
 refreshLink();
 renderFound();
 const missing=missingDirections(foundLinks.keys());
 feedback.textContent=(newLink?'已记下 · ':'已经验过 · ')+rule.title+
   (missing.length?'。还缺 '+missing.map(id=>directions[id]).join('、'):'。三类已齐，发送时各选一条。');
 if(newLink&&matchMedia('(min-width: 761px)').matches){
   const list=$('board-found');
   list.scrollTop=list.scrollHeight;
 }
};
