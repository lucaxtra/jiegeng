(() => {
  const el = id => document.getElementById(id);
  const splash = el('splash'), prologue = el('prologue');
  const track = new Audio('ruchang.mp3');
  track.loop = true;
  track.volume = 0;
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.id = 'music-toggle';
  toggle.title = '配音、音乐与环境音效';
  el('story-controls').prepend(toggle);
  const key = 'jiegeng.music.enabled';
  let enabled = true, ctx, bus, noise, rain, scene = '', fade, timer, last = -1;
  try { enabled = localStorage.getItem(key) !== 'off'; } catch {}
  const active = () => enabled && !document.hidden && splash.hidden;
  function source(hz, type) {
    if (type !== 'noise') {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.value = hz;
      return [osc, osc];
    }
    const src = ctx.createBufferSource(), filter = ctx.createBiquadFilter();
    src.buffer = noise;
    src.loop = true;
    filter.type = 'lowpass';
    filter.frequency.value = hz;
    src.connect(filter);
    return [src, filter];
  }
  function note(hz, volume, duration, delay=0, type='sine', attack=.006) {
    const [src, out] = source(hz, type), gain = ctx.createGain();
    const t = ctx.currentTime + delay;
    gain.gain.setValueAtTime(0,t);
    gain.gain.linearRampToValueAtTime(volume,t+attack);
    gain.gain.exponentialRampToValueAtTime(.00001,t+duration);
    out.connect(gain).connect(bus);
    src.start(t);
    src.stop(t+duration+.02);
  }
  function unlock() {
    if (!enabled) return;
    try {
      if (!ctx) {
        ctx = new AudioContext();
        bus = ctx.createGain();
        bus.connect(ctx.destination);
        noise = ctx.createBuffer(1,ctx.sampleRate*6,ctx.sampleRate);
        const samples = noise.getChannelData(0);
        for(let i=0;i<samples.length;i++) samples[i]=Math.random()*2-1;
        const [src,out] = source(3600,'noise');
        rain = ctx.createGain();
        rain.gain.value=0;
        out.connect(rain).connect(bus);
        src.start();
      }
      if(ctx.state==='suspended') ctx.resume().catch(()=>{});
    } catch {}
  }
  function ambience() {
    if (!active() || scene!=='rain' || !rain) return;
    const pitch = [311.13,392,466.16,587.33][Math.floor(Math.random()*4)];
    note(pitch,.024,4,.8,'sine',.03);
    note(pitch*2,.005,1.7,.8);
    // 雨滴敲窗，短促的冲击和玻璃余响。
    for(let i=0;i<13;i++){
      const d=Math.random()*6;
      note(3000,.024,.075,d,'noise',.002);
      note(470+Math.random()*820,.006,.12,d);
    }
    if(Math.random()<.42) note(105,.24,6,1,'noise',.9);
    timer=setTimeout(ambience,6200+Math.random()*6500);
  }
  function mix(next, force=false) {
    if(scene===next && !force) return;
    scene=next;
    clearTimeout(timer);
    clearInterval(fade);
    if(rain) {
      bus.gain.value=active()?1:0;
      rain.gain.setTargetAtTime(next==='rain'?.065:0,ctx.currentTime,.28);
      if(next==='rain') {
        note(95,.20,5,.3,'noise',.8);
        ambience();
      }
    }
    if(!active() || next==='silent' || next==='off') {
      track.pause(); track.volume=0; return;
    }
    const target=next==='rain'?0:next==='ending'?.46:1;
    if(target && track.paused) track.play().catch(()=>{});
    const start=track.volume, time=performance.now();
    fade=setInterval(()=>{
      const ratio=Math.min(1,(performance.now()-time)/1700);
      track.volume=start+(target-start)*ratio;
      if(ratio===1){ clearInterval(fade); if(!target)track.pause(); }
    },40);
  }
  let ending='';
  // Embed the short clips for file:// playback without fetch or CORS.
  const buffers = new Map();
  let speaking, revision=0;
  window.shenVoice = async id => {
    const ticket=++revision;
    if(speaking){ speaking.stop(); speaking=null; }
    if(!id || !active() || !window.shenClips?.[id] ||
       (typeof rewind!=='undefined' && rewind.replaying)) return;
    unlock();
    if(!ctx || !bus)return;
    try {
      if(buffers.size>12) buffers.delete(buffers.keys().next().value);
      if(!buffers.has(id)){
        const bytes=Uint8Array.from(atob(window.shenClips[id]), c=>c.charCodeAt(0));
        buffers.set(id,ctx.decodeAudioData(bytes.buffer));
      }
      const decoded=await buffers.get(id);
      if(ticket!==revision || !active())return;
      const src=ctx.createBufferSource();
      src.buffer=decoded;
      src.connect(bus);
      src.onended=()=>{if(speaking===src)speaking=null;};
      speaking=src;
      src.start();
    } catch(error) {
      buffers.delete(id);
      console.warn('Voice unavailable',id,error);
    }
  };
  function sync() {
    if(!active()) window.shenVoice();
    toggle.textContent=enabled?'声音开':'声音关';
    toggle.setAttribute('aria-pressed',String(enabled));
    mix(!active()?'off':ending || (prologue.classList.contains('show')?'rain':'story'));
  }
  function cue(kind, isolated=false) {
    if(!active() || !rain || (!isolated && scene==='silent'))return;
    const now=ctx.currentTime;
    if(now-last<.23)return;
    last=now;
    if(kind==='keys'){
      for(const d of [0,.085,.205])note(2100,.048,.055,d,'noise',.002);
    } else if(kind==='buzz'){
      for(const d of [0,.19])note(133,.046,.16,d,'triangle',.025);
    } else {
      note(784,.032,.21);
      note(1046.5,.023,.34,.068);
    }
  }
  window.storyCue=cue;
  window.addEventListener('message',event=>{
    if(!event.source || event.source!==document.querySelector('iframe[title="结局演出"]')?.contentWindow)return;
    if(typeof event.data==='string' && /^narrate:N\d+_\d+$/.test(event.data)){
      window.shenVoice(event.data.slice(8));
      return;
    }
    if(event.data==='jiegeng:JL-TE' || event.data==='jiegeng:NE-R' || event.data==='jiegeng:TE-R'){
      window.shenVoice(event.data.slice(8));
      return;
    }
    if(event.data==='jiegeng:quiet') ending='silent';
    else if(event.data==='jiegeng:ping'){
      if(ending==='silent' && active() && rain) {last=-1;cue('ping',true);}
      return;
    } else if(event.data==='jiegeng:rain') ending='rain';
    else return;
    sync();
  });
  window.storyEnding=on=>{window.shenVoice();ending=on?'ending':'';sync();};
  toggle.onclick=e=>{
    e.stopPropagation(); enabled=!enabled;
    try {localStorage.setItem(key,enabled?'on':'off');}catch{}
    unlock(); sync();
  };
  toggle.onkeydown=e=>e.stopPropagation();
  for(const type of ['click','keydown']) document.addEventListener(type,e=>{
    if(e.target===toggle || !enabled)return;
    const init=!ctx;
    unlock();
    if(active() && (init || (scene==='story' && track.paused)))mix(scene,true);
  },true);
  const observer=new MutationObserver(sync);
  observer.observe(splash,{attributes:true,attributeFilter:['hidden']});
  observer.observe(prologue,{attributes:true,attributeFilter:['class']});
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('pagehide',()=>{window.shenVoice();mix('off');if(ctx)ctx.suspend().catch(()=>{});});
  window.addEventListener('pageshow',()=>{if(ctx)unlock();sync();});
  sync();
})();
