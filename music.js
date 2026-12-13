(() => {
  const el = id => document.getElementById(id);
  const splash = el('splash'), prologue = el('prologue');
  const track = new Audio();
  track.preload='none';
  track.src='ruchang.mp3';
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
  // Keep file:// playback available without fetch or CORS.
  const local=location.protocol==='file:';
  const clips=new Set(["N31_0","N31_1","A01","A02","B01","B02","C01","C02","JL-TE","N0_0","N0_1","N0_2","N0_3","N10_0","N10_1","N10_2","N10_3","N11_0","N11_1","N11_2","N11_3","N11_4","N12_0","N12_1","N12_2","N13_0","N14_0","N15_0","N16_0","N17_0","N17_1","N17_2","N17_3","N17_4","N17_5","N17_6","N17_7","N17_8","N17_9","N18_0","N18_1","N18_2","N18_3","N18_4","N18_5","N19_0","N19_1","N1_0","N1_1","N20_0","N20_1","N20_2","N20_3","N21_0","N21_1","N21_2","N21_3","N22_0","N22_1","N22_2","N22_3","N22_4","N23_0","N23_1","N23_2","N23_3","N23_4","N24_0","N25_0","N26_0","N26_1","N26_2","N26_3","N26_4","N2_0","N2_1","N2_2","N2_3","N2_4","N30_0","N30_1","N30_2","N30_3","N30_4","N30_5","N30_6","N30_7","N3_0","N3_1","N3_2","N3_3","N3_4","N3_5","N4_0","N4_1","N4_2","N4_3","N5_0","N6_0","N6_1","N6_2","N6_3","N6_4","N6_5","N6_6","N6_7","N7_0","N7_1","N7_2","N7_3","N7_4","N7_5","N8_0","N8_1","N8_2","N8_3","N8_4","N9_0","NE-R","P01","P02","P03","SG-01","TE-R"]);
  const following={"N5_0":"P01","P01":"P02","P02":"P03","P03":"SG-01","SG-01":"A01","A01":"A02","B01":"B02","C01":"C02","N1_0":"N1_1","N7_0":"N7_1","N7_1":"N7_2","N7_2":"N7_3","N7_3":"N7_4","N7_4":"N7_5","N0_0":"N0_1","N0_1":"N30_7","N30_7":"N0_2","N0_2":"N0_3","N0_3":"NE-R","NE-R":"N3_0","N3_0":"N3_1","N3_1":"N3_2","N3_2":"N3_3","N3_3":"N3_4","N3_4":"N3_5","N2_0":"JL-TE","JL-TE":"TE-R","TE-R":"N2_1","N2_1":"N2_2","N2_2":"N30_0","N30_0":"N2_3","N2_3":"N2_4","N2_4":"N23_0","N23_0":"N23_1","N23_1":"N23_2","N23_2":"N23_3","N23_3":"N23_4","N19_0":"N19_1","N19_1":"N30_6","N30_6":"N20_0","N20_0":"N20_1","N20_1":"N30_4","N30_4":"N20_2","N20_2":"N20_3","N20_3":"N10_0","N10_0":"N10_1","N10_1":"N10_2","N10_2":"N10_3","N6_0":"N6_1","N6_1":"N6_2","N6_2":"N6_3","N6_3":"N6_4","N6_4":"N6_5","N6_5":"N6_6","N6_6":"N6_7","N6_7":"N4_0","N4_0":"N4_1","N4_1":"N4_2","N4_2":"N4_3","N17_0":"N30_3","N30_3":"N17_1","N17_1":"N17_2","N17_2":"N17_3","N17_3":"N30_2","N30_2":"N17_4","N17_4":"N17_5","N17_5":"N30_1","N30_1":"N17_6","N17_6":"N17_7","N17_7":"N17_8","N17_8":"N17_9","N17_9":"N12_0","N12_0":"N12_1","N12_1":"N12_2","N11_0":"N11_1","N11_1":"N11_2","N11_2":"N11_3","N11_3":"N11_4","N11_4":"N31_0","N31_0":"N21_0","N21_0":"N21_1","N21_1":"N21_2","N21_2":"N21_3","N8_0":"N8_1","N8_1":"N8_2","N8_2":"N8_3","N8_3":"N8_4","N8_4":"N22_0","N22_0":"N22_1","N22_1":"N22_2","N22_2":"N22_3","N22_3":"N22_4","N18_0":"N18_1","N18_1":"N18_2","N18_2":"N18_3","N18_3":"N30_5","N30_5":"N18_4","N18_4":"N18_5","N18_5":"N26_0","N26_0":"N26_1","N26_1":"N26_2","N26_2":"N26_3","N26_3":"N26_4"};
  const buffers=new Map();
  const direct=local?new Audio():null;
  let speaking, revision=0;
  const url=id=>'voice/'+id+'.mp3';
  function request(id){
    if(buffers.has(id))return buffers.get(id);
    if(buffers.size>=12)buffers.delete(buffers.keys().next().value);
    const p=fetch(url(id)).then(r=>{
      if(!r.ok)throw Error('Voice HTTP '+r.status);
      return r.arrayBuffer();
    });
    buffers.set(id,p);
    p.catch(()=>{if(buffers.get(id)===p)buffers.delete(id)});
    return p;
  }
  function prepare(id){
    if(enabled && !local && !document.hidden && clips.has(id))request(id);
  }
  window.prepareEndingVoice=key=>prepare(({"ne":"N0_0","te":"N2_0","be":"N19_0","ce":"N6_0","he":"N17_0","de":"N11_0","we":"N8_0","timeout":"N18_0"})[key]);
  window.shenVoice=async id=>{
    const ticket=++revision;
    if(speaking){speaking.stop();speaking=null}
    if(direct)direct.pause();
    if(!active() || !clips.has(id) || (typeof rewind!=='undefined' && rewind.replaying))return;
    unlock();
    try{
      if(local){direct.src=url(id);await direct.play();return}
      if(!ctx || !bus)return;
      const bytes=await request(id);
      if(ticket!==revision || !active())return;
      prepare(following[id]);
      const decoded=await ctx.decodeAudioData(bytes.slice(0));
      if(ticket!==revision || !active())return;
      const src=ctx.createBufferSource();
      src.buffer=decoded;
      src.connect(bus);
      src.onended=()=>{if(speaking===src)speaking=null};
      speaking=src;
      src.start();
    }catch(error){if(ticket===revision)console.warn('Voice unavailable',id,error)}
  };
  window.addEventListener('DOMContentLoaded',()=>{if(!splash.hidden)prepare('N5_0')},{once:true});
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
