(() => {
  const $ = id => document.getElementById(id);
  let stage = 'scene';
  const proceed=document.createElement('button');
  proceed.type='button';
  proceed.className='prologue-continue';
  proceed.textContent='继续 ›';
  proceed.hidden=true;
  $('prologue-chat-screen').append(proceed);
  const lines = [
    ['顾晏', '梨最近压力比较大，大家给她一点空间 🙂'],
    ['吴迪', 'cat'],
    ['宋璐', '对的对的'],
    ['黎朝', '。'],
    ['system'],
    ['顾晏', '她对自己要求太高了。其实没有人说她什么。']
  ];
  let viewedScreenshot = false;
  function showDialogue(text, next) {
    stage = next;
    window.shenVoice(({space:'P01',why:'P02',yesterday:'P03'})[next]);
    $('prologue-phone').classList.remove('show');
    $('prologue-dim').classList.add('show');
    $('prologue-person').classList.add('show');
    $('prologue-text').textContent = text;
    $('prologue-dialogue').classList.add('show');
  }
  function hideDialogue() {
    window.shenVoice();
    $('prologue-dialogue').classList.remove('show');
    $('prologue-person').classList.remove('show');
    $('prologue-dim').classList.remove('show');
  }
  function showPhone() {
    hideDialogue();
    const phone = $('prologue-phone');
    phone.classList.remove('put-down');
    phone.classList.add('show', 'pick-up');
    window.storyCue?.('buzz');
  }
  function showToast() {
    stage = 'toast';
    showPhone();
    $('prologue-profile').classList.remove('show');
    $('prologue-toast').classList.add('show');
    window.storyCue?.('buzz');
  }
  function addLine(line) {
    const log = $('prologue-chat-log');
    if (line[0] === 'system') {
      const notice = document.createElement('div');
      notice.className = 'chat-time';
      const name = document.createElement('button');
      name.type = 'button';
      name.className = 'prologue-name';
      name.textContent = '江梨';
      name.addEventListener('click', e => {
        e.stopPropagation();
        if (stage !== 'chat-ready') return;
        stage = 'profile';
        $('prologue-profile').classList.add('show');
      });
      notice.append(name, document.createTextNode(' 已退出群聊'));
      log.append(notice);
    } else {
      const row=chatRow(line);
      if (line[1] === 'cat') {
        const picture = document.createElement('img'); picture.src = 'cat-meme.svg';
        picture.alt = '猫咪表情图'; picture.className = 'prologue-cat';
        row.querySelector('.chat-bubble').replaceChildren(picture,'像不像她那天那个表情 xswl');
      }
      log.append(row);
    }
    log.scrollTop = log.scrollHeight;
  }
  $('start').onclick = () => { $('splash').hidden = true; $('prologue').classList.add('show'); window.shenVoice('N5_0'); };
  $('prologue-paper').onclick = e => {
    e.stopPropagation(); stage = 'form'; window.shenVoice();
    $('prologue-paper').hidden = true; $('prologue-caption').hidden = true;
    $('prologue-form-screen').classList.add('show');
  };
  $('prologue-form-screen').onclick = () => {
    if (stage !== 'form') return;
    stage = 'lock';
    $('prologue-form-screen').classList.add('put-down');
    playback.delay(() => { $('prologue-form-screen').classList.remove('show', 'put-down'); showPhone(); }, 340);
  };
  $('prologue-lock-notice').onclick = e => {
    e.stopPropagation();
    if (stage !== 'lock') return;
    stage = 'chat'; $('prologue-lock').style.display = 'none';
    $('prologue-chat-screen').classList.add('show');
    lines.forEach((line, i) => playback.message(() => {
      if (stage !== 'chat') return;
      if(line[0]!=='system') window.storyCue?.('ping');
      addLine(line);
      if (i === lines.length - 1) playback.message(() => { if (stage === 'chat') { stage = 'chat-ready'; proceed.hidden=false; } }, 550);
    }, 250 + i * 950));
  };
  $('prologue-profile-back').onclick = e => {
    e.stopPropagation();
    $('prologue-profile').classList.remove('show'); stage = 'chat-ready';
  };
  $('prologue-screenshot').onclick = e => {
    e.stopPropagation();
    if (stage !== 'profile') return;
    stage = 'image-view'; viewedScreenshot = true;
    $('prologue-image-view').hidden = false;
  };
  $('prologue-image-view').onclick = e => {
    e.stopPropagation();
    if (stage !== 'image-view') return;
    $('prologue-image-view').hidden = true; stage = 'profile';
  };
  $('prologue-screenshot').onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('prologue-screenshot').click(); } };
  $('prologue').onclick = e => {
    if (stage === 'profile' && viewedScreenshot && !e.target.closest('#prologue-phone')) {
      proceed.hidden=true;
      $('prologue-phone').classList.add('put-down');
      stage = 'transition';
      playback.delay(() => showDialogue('……这个空格，我好像在哪儿见过。', 'space'), 340);
    } else if (stage === 'chat-ready' && !e.target.closest('#prologue-profile')) {
      proceed.hidden=true;
      $('prologue-phone').classList.add('put-down');
      stage = 'transition';
      playback.delay(() => showDialogue('她为什么要走？', 'why'), 340);
    } else if (stage === 'why' || stage === 'space') showToast();
    else if (stage === 'toast') {
      $('prologue-toast').classList.remove('show');
      showDialogue('怎么是昨天的消息？', 'yesterday');
      setTimeout(() => {
        if (stage !== 'yesterday') return;
        stage = 'fading'; $('prologue-black').classList.add('show');
        playback.delay(() => {
          hideDialogue(); $('prologue').classList.remove('show');
          $('prologue-black').classList.remove('show');
          $('intro').classList.add('show'); renderIntroBeat(); stage = 'finished';
        }, 700);
      }, 2200);
    }
  };
})();
