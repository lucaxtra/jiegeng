(() => {
  const lock = document.querySelector('#phone-lock .lock-notice');
  let pending = null;
  let serial = 0;
  window.queueLockNoticeAdvance = (callback, delay, schedule = playback.delay) => {
    const id = ++serial;
    const run = () => {
      if (!pending || pending.id !== id) return;
      pending = null;
      callback();
    };
    pending = {id, run};
    schedule(run, delay);
  };
  lock.setAttribute('role', 'button');
  lock.setAttribute('tabindex', '0');
  lock.style.cursor = 'pointer';
  lock.addEventListener('click', e => {
    if (!pending || document.getElementById('phone-lock').hidden) return;
    e.stopPropagation(); pending.run();
  });
  lock.addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault(); lock.click();
  });
})();
