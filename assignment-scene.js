// Sunday assignment chat. The investigation map opens after the later chat chapters.
const assignmentBg=document.createElement('div');assignmentBg.className='assignment-bg';$('intro').prepend(assignmentBg);
const assignmentLines=[
['吴迪','来了来了 一周一度分活大会 xswl'],
['顾晏','@所有人 下周课程展示，我分了一下工。其他块都不动，就第三块重新平衡了一下——梨，你负责第三块吧，内容最简单，不费事。'],
['顾晏','那块是新手友好型的，梨做起来没压力 🙂 我去年做过类似的，有问题随时问我。'],
['江梨','好呀，没问题。'],
['吴迪','哈哈梨捡了个大漏，两页PPT就能搞定吧！'],
['吴迪','还没开工就赢麻了，直接赢在起跑线哈哈'],
['吴迪','@stickers/033.png'],
['江梨','哈哈就会水这个，那咋了'],
['吴迪','那咋了 行，梨最大 xswl'],
['宋璐','真的假的？！梨这是白捡的呀'],
['宋璐','对的对的，新手友好型，白捡的谁不想要 😊'],
['吴迪','宋璐你复制粘贴呢哈哈'],
['宋璐','@stickers/106.gif'],
['江梨','嗯嗯，那我加油！'],
['吴迪','好卷！向梨学习 🫡'],
['黎朝','……第三块的数据模型其实最难搭。'],
['吴迪','？大神视角是吧 🐶'],
['黎朝','@stickers/257.png'],
['顾晏','黎朝说的是完整版哈哈。梨你按自己节奏来，不用给自己太大压力。'],
['宋璐','对的对的，梨你别有压力 😊'],
['江梨','嗯，谢谢，我尽力。']
];
const followupIndex=assignmentLines.findIndex(([speaker])=>speaker==='黎朝');
const assignmentParts=[
 ['周日 20:00',assignmentLines.slice(0,followupIndex)],
 ['20:30',assignmentLines.slice(followupIndex)],
 ['20:31',[['吴迪','@cat-meme.svg']]],
 ['20:32',[['宋璐','？']]]
];

async function startAssignmentScene(){
 rewind.reachAct(3);
  await transition('at-dorm','星期日 · 9月8日','20:00',group,'吴迪：来了来了 一周一度分活大会 xswl','周日 20:00',[500,2300,4300]);
  for(const [index,[time,lines]] of assignmentParts.entries()){
    if(index){setTime(time);stamp(group,time)}
    await play(group,lines);
  }
  await messageWait(1800);
  const first='诶，黎朝刚说第三块最难搭？';
  await notify('wudi',first,'22:40');
  stamp('wudi','22:40');
  await play('wudi',[['吴迪',first],['吴迪','我前面说两页 PPT 就能搞定，是不是说早了……你看得懂那块吗？']],()=>1400);
  const introduction='我刚转来这个专业，还没摸清课程内容。第三块我也看不太懂。';
  await choices('wudi',{reply:introduction},null,0,'assignment-first');
  say('wudi',me,introduction);
  await messageWait(950);
  await play('wudi',[['吴迪','哦……好吧，刚刚梨回那个“我尽力”，感觉不太像她平时说话。'],['吴迪','她应该是真没事吧，话说你觉得她怎么样']]);
  const labels={good:'挺好的呀',probe:'你好像很在意她？',unsure:'还行，刚来不熟'};
  const answer=await choices('wudi',labels,'unsure');
  if(answer==='good')foodStats.接梗值++;
  if(answer==='probe')counter();
  const replies={
    good:['那就好。我看她刚才回“我尽力”，还以为我说过头了……看来是我想多了哈哈。'],
    probe:['啊？我就是怕刚才嘴快说错话，你别乱想啊。','第三块要真难，我明天问问她需不需要帮忙。'],
    unsure:['也是，你才来几天。','算了，猜来猜去的，我明天直接问她。']
  };
  say('wudi',me,labels[answer]);
  await messageWait(850);
  await play('wudi',replies[answer].map(line=>['吴迪',line]));
  await messageWait(1800);
  startNightStage();
}
