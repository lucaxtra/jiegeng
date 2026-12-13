const sceneSites={
 教室:{art:'classroom.jpg',items:[
  {x:44,y:82,title:'第三排课桌',text:'桌肚里还剩半板胃药，外盒没有写名字。'},
  {x:48,y:72,title:'柜筒里的草稿',text:'「第三块，第四版，还是不对。」背面写满了数据推演和对第四版的批注。',id:'drafts',message:'草稿上写的是「第三块，第四版，还是不对」。',source:'教室 · 前排课桌的柜筒'},
  {x:59,y:30,title:'黑板旁的展示顺序表',text:'最终顺序表上，江梨负责的第三块排在最后一项。',id:'schedule',message:'顺序表上，第三块被排到了最后。',source:'教室 · 黑板旁的顺序表'},
  {x:35,y:45,title:'讲台电脑',text:'讲台电脑只剩课堂使用的最终版。要核对是谁改过顺序，得去打印店找修改记录。'},
  {x:95,y:83,title:'后排垃圾桶',text:'有一个冰美式杯套，上面写着宋璐的名字。取餐时间是 10:05。',id:'cup',message:'杯套上写着宋璐的名字，取餐时间是十点零五分。'}
 ]},
 食堂:{art:'cafeteria.jpg',items:[
  {x:57,y:73,title:'靠窗餐盘',text:'盘子一格放着土豆丝，另一格是蛋汤。多出来的位置空着。'},
  {x:49,y:56,title:'桌沿的取餐凭条',text:'这是当天食堂的凭条。9 月 6 日那张校医室的小票还在江梨发过的照片里。'},
  {x:55,y:40,title:'食堂窗口',text:'阿姨想起她曾问胃药能不能刷饭卡，说这几天没见她回来。',id:'canteen',message:'食堂阿姨说，你问过买胃药能不能刷饭卡。'},
  {x:31,y:65,title:'靠窗餐桌',text:'两个座位都收拾过了。桌边还留着一根没拆的筷子。'}
 ]},
 宿舍走廊:{art:'dorm-corridor.jpg',items:[
  {x:19,y:42,title:'公告栏',text:'旧评优公示上，江梨排在顾晏前面一位。栏角钉着复核通知，申请人一栏没有公开。',id:'honor',message:'去年的公示上，你排在顾晏前面一位。'},
  {x:34,y:41,title:'门上的搬寝条',text:'收件人写着江梨。搬离日期一栏还是空白。',id:'move-note',message:'门上的搬寝条还没填日期。'},
  {x:44,y:75,title:'门边的外卖袋',text:'急送小票上有胃药和退烧贴，17:30 送达。备注写着「放门口就行，别按门铃」。',id:'delivery',message:'那张急送单上有胃药和退烧贴。'},
  {x:40,y:59,title:'走廊的折凳',text:'两把折凳倚在门边，一把还折着。'}
 ]},
 打印店:{art:'print-shop.jpg',items:[
  {x:63,y:51,title:'柜台电脑',id:'E08'},
  {x:22,y:59,title:'左侧打印机',text:'任务队列里有展示顺序表的打印件。要查修改人，得看柜台电脑上的修改记录。'},
  {x:86,y:57,title:'柜台文件堆',text:'同一课程的材料按小组编号分开。江梨那组顶上放的是最终顺序表。'},
  {x:80,y:32,title:'公告板',text:'展示当天有顺序调整时，领取新版顺序表前先核对修改记录。'}
 ]},
 教务处:{art:'academic-office.jpg',items:[
  {x:55,y:61,title:'柜台领取登记簿',id:'E11'},
  {x:91,y:35,title:'下班时间告示',text:'今日办公到 17:00。'},
  {x:9,y:67,title:'左侧资料架',text:'转宿舍需本人提交签名的申请表。领取空白表只登记姓名和日期。'},
  {x:74,y:39,title:'后排文件柜',text:'申请表按提交日期归档，柜门锁着。'}
 ]},
 图书馆:{art:'library-corner.jpg',items:[
  {x:41,y:74,title:'桌上的申请表',text:'申请理由写着「作息差异较大，申请调换」。纸上有涂改的痕迹，签名栏还是空的。',id:'application',message:'申请理由改了几次，最后写的是「作息差异较大」。'},
  {x:24,y:83,title:'借阅单',text:'江梨借了《实验数据处理》，书里夹着第 4 版演算的便签。',id:'loan',message:'你为第三块借过《实验数据处理》。',source:'图书馆 · 靠窗桌上的借阅单'},
  {x:59,y:72,title:'窗边座位',text:'椅子被拉开了些，桌面还留着她给你腾出来的位置。'},
  {x:76,y:52,title:'书架后的过道',text:'沿过道往外走就是出口。黎朝刚才站在门口。'}
 ]}
};
for(const [place,{items}] of Object.entries(sceneSites)){
 for(const item of items){
   if(item.id&&!evidence[item.id]){
     evidence[item.id]={t:item.title,d:item.text,time:place,source:item.source||place,message:item.message};
   }
 }
}
const sceneArt=document.querySelector('.scene');
const hotspotArea=flowElement('div','scene-hotspots',`
 <div class="scene-hotspots-frame">
  <img class="scene-hotspots-art" alt="">
  <div id="scene-hotspot-buttons" hidden></div>
 </div>`);
sceneArt.append(hotspotArea);
hotspotArea.hidden=true;
const objectDialog=flowElement('dialog','investigation-object',`
 <p id="object-place"></p><h2 id="object-name"></h2><p id="object-text"></p>
 <div class="object-actions">
  <button type="button" id="object-collect">收进证据板</button>
  <button type="button" id="object-close">返回</button>
 </div>`);
objectDialog.setAttribute('aria-labelledby','object-name');
$('object-close').onclick=()=>objectDialog.close();
const examinedItems=new Set();
function hideHotspots(){
 $('scene-hotspot-buttons').hidden=true;
}

function prepareSceneArt(place){
 const art=hotspotArea.querySelector('img');
 const source=sceneSites[place].art;
 if(art.getAttribute('src')!==source){
   art.src=source;
   sceneArt.style.setProperty('--scene-art','url("'+source+'")');
 }
 hideHotspots();
 hotspotArea.hidden=false;
}

function showHotspots(place){
 const {items}=sceneSites[place];
 const buttons=$('scene-hotspot-buttons');
 buttons.replaceChildren();
 function addHotspot(title,x,y,onClick){
   const control=button('',onClick,'scene-hotspot');
   control.style.setProperty('--spot-x',x+'%');
   control.style.setProperty('--spot-y',y+'%');
   control.setAttribute('aria-label',title);
   control.title=title;
   buttons.append(control);
   return control;
 }
 for(const item of items){
   const control=addHotspot(item.title,item.x,item.y,()=>{
     $('object-place').textContent=place;
     $('object-name').textContent=item.title;
     $('object-text').textContent=item.text||evidence[item.id].d;
     const collect=$('object-collect');
     collect.hidden=!item.id;
     collect.disabled=collectedEvidence.has(item.id);
     collect.textContent=collect.disabled?'已收集':'收进证据板';
     collect.onclick=()=>{
       collectEvidenceId(item.id);
       collect.disabled=true;
       collect.textContent='已收集';
       control.classList.add('collected');
     };
     examinedItems.add(item);
     control.classList.add('examined');
     objectDialog.showModal();
   });
   control.classList.toggle('examined',examinedItems.has(item));
   control.classList.toggle('collected',collectedEvidence.has(item.id));
 }
 const [exitX,exitY]={教室:[91,47],食堂:[92,49],宿舍走廊:[92,49],打印店:[96,42],教务处:[97,56],图书馆:[94,61]}[place];
 const exit=addHotspot('离开并返回地图',exitX,exitY,leaveScene);
 exit.classList.add('exit-hotspot');
 exit.append(element('span','exit-label','离开'));
 buttons.hidden=false;
}
