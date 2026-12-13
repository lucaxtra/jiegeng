// 只调度剧情演出。选择、截图、长按和终局倒计时使用浏览器原生时钟。
const playback = (() => {
  const control = $('speed-chip');
  const pending = new Set();
  let speed = 1;
  let pauseStarted = null;

  function finish(job) {
    if (!pending.delete(job)) return;
    clearTimeout(job.timer);
    job.run();
  }

  function schedule(job, delay) {
    clearTimeout(job.timer);
    job.due = (pauseStarted ?? performance.now()) + delay;
    job.timer = pauseStarted===null?setTimeout(() => finish(job), delay):null;
  }

  function enqueue(run, duration, message) {
    if(typeof rewind!=='undefined'&&rewind.replaying)return queueMicrotask(run);
    const job = {run, message};
    pending.add(job);
    schedule(job, duration / speed);
  }

  function pause() {
    if(pauseStarted!==null)return;
    pauseStarted=performance.now();
    for(const job of pending)clearTimeout(job.timer);
  }

  function resume() {
    if(pauseStarted===null)return;
    const pausedAt=pauseStarted;
    pauseStarted=null;
    for(const job of pending)schedule(job,Math.max(0,job.due-pausedAt));
  }

  function setSpeed(value) {
    const next = [1, 2, 4].includes(value)?value:1;
    const now = pauseStarted ?? performance.now();
    // 同时调整已经排好的演出，避免切挡后通知先于场景到达。
    for (const job of pending) {
      schedule(job, Math.max(0, job.due - now) * speed / next);
    }
    speed = next;
    control.textContent = '▶ ' + speed + 'x';
    document.documentElement.style.setProperty('--play-speed', speed);
  }

  function advanceMessage(event) {
    if (!pending.size || event.defaultPrevented || event.button !== 0) return;
    if (!event.target.closest('#intro, #prologue, .judgement-screen')) return;
    if (event.target.closest('button, input, form, dialog, [role="button"], .meal-photo, .chat-photo, .chat-avatar, .guide-panel, .guide-tip, .guide-toolbar, .prologue-profile, .lock-notice, #wechat-toast')) return;
    if (document.querySelector('dialog[open], .guide-panel.show, #welcome-profile, .remember-message:not([hidden])')) return;

    let first;
    for (const job of pending) {
      if (job.message && (!first || job.due < first.due)) first = job;
    }
    if (!first) return;
    // 捕获阶段消费本次点击，避免新出现的选项或下一幕再响应一次。
    event.stopPropagation();
    const skipped = Math.max(0, first.due - performance.now());
    for (const job of pending) {
      if (job !== first && job.message) {
        schedule(job, Math.max(0, job.due - performance.now() - skipped));
      }
    }
    finish(first);
  }

  control.onclick = () => setSpeed(speed === 4 ? 1 : speed * 2);
  control.onkeydown = event => {
    if (event.key === 'Enter' || event.key === ' ') event.stopPropagation();
  };
  document.addEventListener('click', advanceMessage, true);
  return {
    get speed(){return speed}, setSpeed, pause, resume,
    delay: (run, duration) => enqueue(run, duration, false),
    message: (run, duration) => enqueue(run, duration, true)
  };
})();
