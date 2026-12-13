const foodLines=[
['吴迪','家人们谁懂啊，今天食堂阿姨手不抖了，三大勺肉！绝绝子'],['吴迪','@wudi-meal.jpg'],['黎朝','这梗几年了'],['吴迪','？绝绝子怎么了，血洗我贴吧是吧'],['宋璐','真的假的？！阿姨居然给肉了'],['顾晏','阿姨看你瘦，偷偷给你加的量吧。下次带我去，我也装瘦 🙂'],['吴迪','晏神又开始了？真的假的'],['江梨','哈哈哈吴迪你运气用完了，明天阿姨会把肉抖回去的'],['吴迪','？梨你咒我？'],['吴迪','@stickers/112.png'],['江梨','哈哈哈那咋了'],['吴迪','xswl 行行行，你赢了'],['江梨','@stickers/030.gif'],['吴迪','梨你今天吃的什么呀'],['江梨','@jiangli-meal.jpg'],['吴迪','梨你今天又吃土豆丝配蛋汤啊？全宿舍楼最能将就的人就是你！'],['江梨','哈哈哈是的，省钱嘛，那咋了'],['顾晏','她每顿都这样。我给她带过饭，她不要。'],['江梨','没有啦，我自己喜欢吃。'],['宋璐','对的对的 🙂'],['黎朝','。']
];

let foodChoiceKind=null;
const foodActions=element('div','food-actions');
foodActions.hidden=true;
foodActions.innerHTML='<span class="countdown"></span><div class="food-options"><button data-food="join">哈哈土豆丝确实好吃</button><button data-food="deflect">可能是肠胃不舒服才吃清淡的吧</button><button data-food="receipt">梨，照片边上是校医室的胃药小票吗</button><button data-food="mark">沉默</button></div>';
$('phone-input').before(foodActions);

async function startFoodScene(){
 rewind.reachAct(2);
  await transition('at-food','星期五 · 9月6日','19:30',group,'吴迪：家人们谁懂啊，今天食堂阿姨手不抖了','19:30',[550,2300,4200]);
  await play(group,foodLines);
  foodChoiceKind=await choose(group,foodActions,'food','mark');
  const route=foodChoiceKind;
  if(route==='mark')window.keepMealQuote();
  else{
    const replies={join:'哈哈土豆丝确实好吃',deflect:'可能是肠胃不舒服才吃清淡的吧',receipt:'梨，照片边上是校医室的胃药小票吗'};
    const chorus={
      join:[['吴迪','你跟梨口味挺像']],
      deflect:[['顾晏','应该不是吧，她就是节俭习惯了']],
      receipt:[['吴迪','药罐子实锤了哈哈'],['顾晏','肠胃弱，别乱猜'],['江梨','哈哈没事啦']]
    };
    if(route==='join'){foodStats.接梗值++;foodStats.信任值++}
    if(route==='deflect')counter();
    if(route==='receipt'){foodStats.警觉值++;foodStats.共谋++}
    await messageWait(1100);
    say(group,me,replies[route]);
    await messageWait(route==='receipt'?3900:1100);
    await play(group,chorus[route]);
    const recipient=route==='deflect'?'song':'dm';
    const text={join:'明天拼桌？',deflect:'刚来就这么关注梨呀？ 🙂',receipt:'真没什么事。明天一起吃饭？'}[route];
    await messageWait(1500);
    await notify(recipient,text);
    stamp(recipient,'19:30');
    say(recipient,names[recipient],text);
    const label=recipient==='song'?'没有啦，就是关心一下同学':'好啊~';
    await choices(recipient,{reply:label},null,0,'food-reply');
    say(recipient,me,label);
  }
  nextScene(startAssignmentScene,'点击手机外，继续下一段');
}
