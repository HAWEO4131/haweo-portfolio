/* HAWEO / 电生. All video sources are assigned inside a user gesture. */
(() => {
  'use strict';
  const base = new URL('.', document.currentScript.src);
  const path = (s) => new URL(s, base).href;
  const perm = path(location.protocol === 'file:' ? 'index.html' : './');
  const { bvid = '', mode = 'site' } = window.HAWEO_ES || {};
  const verifiedID = /^BV[0-9A-Za-z]{10}$/.test(bvid);
  const bili = verifiedID ? 'https://www.bilibili.com/video/' + bvid + '/' : '';
  const external = !!bili && ['embed', 'link'].includes(mode);
  const clips = { teaser:'media/teaser.mp4', hd:'media/film-1920.mp4', lite:'media/film-1296.mp4' };
  const icon = name => '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" aria-hidden="true"><path d="' +
    ({close:'M5 5l14 14M19 5L5 19', arrow:'M5 19 19 5M5 5h14v14', play:'M6 3 21 12 6 21Z', reset:'M3 11a9 9 0 1 1 2.4 7M3 4v7h7'})[name] + '"/></svg>';
  const only = (root,s) => root.querySelector(s);
  const all = (s,root=document) => [...root.querySelectorAll(s)];
  const small = () => Math.min(innerWidth,innerHeight) <= 600 || navigator.connection?.saveData ||
    /(^|-)2g|3g/.test(navigator.connection?.effectiveType || '');
  let quality, dialog, film, last, trigger, role, current, token = 0, visit = 0;
  const get = key => dialog.querySelector('[data-el="' + key + '"]');
  function markLinks() {
    all('[data-es-case]').forEach(a => a.href = perm);
    all('[data-es-bili]').forEach(a => { if (bili) {a.href = bili; a.hidden=false;} else {a.removeAttribute('href');a.hidden=true;} });
    if (external) {
      all('[data-film-label]').forEach(s => s.textContent=mode==='link' ? '去 B 站看' : 'B 站播放');
      all('[data-es-play="film"]').forEach(x => {
        // Timed cards already name the shot and cue in their accessible labels.
        if (!x.hasAttribute('data-at')) x.setAttribute('aria-label', mode==='link' ? '在新窗口打开哔哩哔哩观看《电生》' : '加载哔哩哔哩播放器观看《电生》');
        if (mode==='link') x.removeAttribute('aria-haspopup');
      });
      all('[data-site-only]').forEach(x => x.hidden=true);
    }
    if(location.protocol==='file:'){
      all('a[href]').forEach(a => {
        const dest = new URL(a.href);
        if (dest.protocol==='file:' && dest.pathname.endsWith('/')) {dest.pathname+='index.html';a.href=dest.href;}
      });
    }
  }
  function init() {
    dialog=document.createElement('dialog');
    dialog.className='es-view';
    dialog.setAttribute('aria-labelledby','es-caption');
    dialog.innerHTML = [
      '<div class="es-viewer"><div class="es-bar"><h2 id="es-caption">电生 <span data-el="caption"></span></h2>',
      '<button type="button" class="es-close" data-el="close" aria-label="关闭放映" autofocus>',icon('close'),'</button></div>',
      '<div class="es-stage" data-el="stage"><div class="es-screen" data-el="screen"></div>',
      '<div class="es-help" data-el="help" hidden><p data-el="status" role="status"></p><a data-el="standalone" target="_blank" rel="noopener">单独打开影片 ↗</a></div></div>',
      '<div class="es-control"><div data-el="quality" role="group" aria-label="画质"><button type="button" data-rate="hd">高清 <span>1920</span></button><button type="button" data-rate="lite">省流 <span>1296</span></button></div>',
      '<span data-el="tip" class="es-info" aria-live="polite"></span><a class="es-jump" data-el="out" target="_blank" rel="noopener" hidden>去 B 站看 ',icon('arrow'),'</a>',
      '<button class="es-jump" data-el="restart" type="button" hidden>',icon('reset'),'重播</button>',
      '<button class="es-primary" data-el="full" type="button">播放正片</button>',
      '<a class="es-jump" data-el="detail" data-es-case>作品与分镜 ',icon('arrow'),'</a></div>',
      '<div class="es-cues" data-el="chapters" role="group" aria-label="按镜头播放"></div></div>'
    ].join('');
    document.body.append(dialog);
    get('detail').href=perm;
    get('close').addEventListener('click',close);
    dialog.addEventListener('cancel',e=>{e.preventDefault();close()});
    dialog.addEventListener('click',e=>{if(e.target===dialog)close()});
    dialog.addEventListener('close',()=>{if(!dialog.open&&role)dispose()});
    window.addEventListener('pagehide',()=>{ if(dialog.open)close(false); });
    document.addEventListener('visibilitychange',()=>{if(document.hidden)film?.pause()});
    window.addEventListener('popstate',()=>{if(dialog.open&&history.state?.haweoES!==visit)close(false)});
    get('full').addEventListener('click',()=>{ if(external&&mode==='link'){goExternal();return;} show('film',0);get('close').focus({preventScroll:true});});
    get('restart').addEventListener('click',()=>{if(film){film.currentTime=0;play(film);film.focus({preventScroll:true})}});
    get('quality').addEventListener('click',ev=>{
      const btn=ev.target.closest('[data-rate]');
      if (!btn || !film || current===btn.dataset.rate) return;
      const t=film.currentTime;
      quality=btn.dataset.rate;
      show('film',film.ended?0:t,!film.paused||film.ended);
      btn.focus({preventScroll:true});
    });
    for(const [f,title] of [[0,'风暴'],[428,'电驱'],[633,'座舱'],[992,'显形'],[1223,'追光']]){
      const b=document.createElement('button');
      b.type='button';
      b.dataset.frame=f;
      const time=document.createElement('time');
      time.textContent='00:'+String(Math.floor(f/24)).padStart(2,'0');
      b.append(time,title);
      b.onclick=()=>{if(film){film.dispatchEvent(new Event('es:seek'));film.currentTime=f/24;play(film)}};
      get('chapters').append(b);
    }
  }
  function dispatch(open){document.dispatchEvent(new CustomEvent('es:open',{detail:open}));}
  function release(){
    token++;
    if (film) {
      film.pause();
      film.removeAttribute('src');
      film.load();
      film=null;
    }
    get('screen').replaceChildren();
  }
  function dispose(){
    release();
    document.documentElement.classList.remove('es-watching');
    if(last)document.title=last;
    if(trigger?.isConnected)trigger.focus({preventScroll:true});
    last=role=trigger=null;dispatch(false);
  }
  function close(back=true){
    if(!dialog?.open)return;
    dialog.close(); dispose();
    if(back && history.state?.haweoES===visit && history.length>1) history.back();
  }
  function fail(v) {
    if (film!==v || !dialog.open) return;
    get('help').hidden=false;
    get('status').textContent='影片未能加载。请单独打开，或换个画质再试。';
    if(role==='teaser')get('status').textContent='预告未能加载。可单独打开，或直接观看正片。';
  }
  function play(v){
    v.play()?.catch(e=>{
      if(film!==v || e.name==='AbortError')return;
      if(e.name==='NotAllowedError')get('tip').textContent='点一下画面中的播放键';
      else fail(v);
    });
  }
  const watchURL = (sec=0) => bili + (sec > 0 ? '?t=' + Math.floor(sec) : '');
  function goExternal(sec=0){
    window.open(watchURL(sec),'_blank','noopener');
  }
  function show(which,seconds=0,resume=true) {
    const mute=film?.muted||false, volume=film?.volume??1;
    release();
    const ticket=token;
    role=which;
    current=role==='teaser'?'teaser':(quality||(small()?'lite':'hd'));
    const embed=role==='film'&&external;
    get('quality').hidden=embed||role==='teaser';
    get('chapters').hidden=embed||role==='teaser';
    get('detail').hidden=!!document.querySelector('.es-story');
    get('full').hidden=role!=='teaser';
    get('full').textContent=external ? (mode==='link'?'去 B 站看正片 ↗':'B 站播放正片'):'播放正片';
    get('help').hidden=get('restart').hidden=true;
    get('caption').textContent=role==='teaser'?'12 秒预告':'星途星纪元 ES';
    get('out').hidden=!bili || role==='teaser';
    if (bili) get('out').href=watchURL(seconds);
    get('stage').classList.toggle('es-embed',embed);
    get('stage').dataset.tier=embed?'embed':current;
    get('tip').textContent=embed?'如未播放，请点画面内的播放键。':role==='teaser'?'含密集闪光':current==='lite'?'约 19 MB':'约 40 MB';
    for (const b of all('[data-rate]',dialog)) b.setAttribute('aria-pressed',String(b.dataset.rate===current));
    if(embed){
      // Only the official player is embedded. No raw stream requests, preconnections or third-party SDKs.
      const url=new URL('https://player.bilibili.com/player.html');
      url.search=new URLSearchParams({bvid,poster:'1',autoplay:'0',danmaku:'0',t:String(Math.floor(seconds))});
      const frame=document.createElement('iframe');
      frame.allow='fullscreen; picture-in-picture';
      frame.allowFullscreen=true;
      frame.referrerPolicy='strict-origin-when-cross-origin';
      frame.title='电生 · 哔哩哔哩播放器';
      frame.src=url.href;
      get('screen').append(frame);
      return;
    }
    const v=film=document.createElement('video');
    v.playsInline=true;v.controls=true;v.preload='none';v.muted=mute;
    try{v.volume=volume;}catch{}
    v.setAttribute('aria-label','《电生》'+(role==='teaser'?'预告':'正片')+'，有声，含密集闪光');
    v.addEventListener('error',()=>{if(ticket===token)fail(v);});
    // WebKit may finish the first seek at its poster frame when a source is swapped while paused.
    // Validate the actual seek result. A new user action takes priority over this initial positioning.
    let desired=seconds, retry=0;
    const stopRestoring=()=>{desired=0;};
    const restore=()=>{
      if(film!==v||desired<=0||!v.readyState)return;
      v.currentTime=Math.min(desired,v.duration-.08);
    };
    v.addEventListener('loadedmetadata',restore,{once:true});
    v.addEventListener('seeked',()=>{
      if(film!==v||desired<=0)return;
      if(Math.abs(v.currentTime-desired)<.22){stopRestoring();return;}
      if(++retry<=2)setTimeout(restore,80*retry);
      else stopRestoring();
    });
    for(const ev of ['pointerdown','keydown','touchstart'])v.addEventListener(ev,stopRestoring,{once:true,passive:true});
    v.addEventListener('es:seek',stopRestoring,{once:true});
    v.addEventListener('timeupdate',()=>{
      if(film!==v||role!=='film')return;
      let chosen;
      for(const b of all('[data-frame]',dialog)){
        b.removeAttribute('aria-current');
        if(+b.dataset.frame/24<=v.currentTime+.02)chosen=b;
      }
      chosen?.setAttribute('aria-current','true');
    });
    v.addEventListener('ended',()=>{if(v===film)get('restart').hidden=false});
    v.addEventListener('playing',()=>{if(v===film){get('restart').hidden=true; get('help').hidden=true;}});
    get('screen').append(v);
    get('standalone').href=path(clips[current]);
    if(!resume)v.preload='metadata';
    v.src=path(clips[current]);
    if(resume)play(v);
  }
  document.addEventListener('click',ev=>{
    const el=ev.target.closest?.('[data-es-play]');
    if(!el||ev.defaultPrevented||ev.button||ev.shiftKey||ev.altKey||ev.ctrlKey||ev.metaKey)return;
    ev.preventDefault();
    const which=el.dataset.esPlay==='teaser'?'teaser':'film';
    const at=Math.max(0,Math.min(1479,Number(el.dataset.at)||0))/24;
    if(which==='film'&&external&&mode==='link'){goExternal(at);return;}
    if(!dialog)init();
    if(!dialog.showModal){
      if(which==='film'&&external)goExternal(at);
      else location.assign(path(clips[which==='teaser'?'teaser':small()?'lite':'hd']));
      return;
    }
    if(!dialog.open){
      trigger=el;last=document.title;visit=Date.now();
      try{history.pushState({haweoES:visit},'',location.href);}catch{}
      document.documentElement.classList.add('es-watching');dispatch(true);
      dialog.showModal();
      document.title='《电生》 · HAWEO';
    }
    show(which,at);
  });
  window.HAWEO_ES_UI={links:markLinks};
  markLinks();


  function mountStrip() {
    const cover = document.querySelector('.es-case');
    if (!cover) return;
    const slider=only(cover,'.es-range'),proxy=only(cover,'video'), rail=only(cover,'.es-timeline');
    const output=only(cover,'output'), hint=only(cover,'.es-status'), reset=only(cover,'.es-reset');
    const poster=+slider.defaultValue, label='拖动查看显形过程', count=+slider.max;
    let target=poster, raf=0, active=false, tries=0;
    function mark(n){
      const stamps=[0,Math.floor((992+n)/24),(992+n)%24].map(x=>String(x).padStart(2,'0'));
      output.value=stamps.join(':');
      rail.style.setProperty('--es-cursor',(100*n/count)+'%');
      slider.setAttribute('aria-valuetext','第 '+(n+1)+' 帧，共 '+(count+1)+' 帧，正片 '+stamps[1]+' 秒 '+stamps[2]+' 帧');
    }
    function home() {
      active=false;
      slider.value=target=poster;mark(target);
      cover.classList.remove('es-seeking');
      reset.hidden=true;hint.textContent=label;
    }
    function issue(){
      home();hint.textContent='取帧失败，请再试。';
      if(proxy.hasAttribute('src')){proxy.removeAttribute('src');proxy.load();}
    }
    function reveal(){
      if(!active||proxy.seeking||proxy.readyState<2)return;
      if(Math.abs(proxy.currentTime-(target+.18)/24)>.7/24){
        if(++tries>3)issue();
        else if(!raf)raf=requestAnimationFrame(seek);
        return;
      }
      cover.classList.add('es-seeking');reset.hidden=false;
      hint.textContent='第 '+(target+1)+' 帧 / 共 79 帧';
    }
    function seek(){
      raf=0;
      if(!active||!proxy.readyState)return;
      const at=(target+.18)/24;
      if(Math.abs(proxy.currentTime-at)>.003)proxy.currentTime=at;
      else reveal();
    }
    slider.oninput=()=>{
      target=+slider.value;tries=0;mark(target);
      if(target===poster){home();return;}
      active=true;
      if(!proxy.hasAttribute('src')){
        hint.textContent='正在取帧…';
        proxy.muted=true;proxy.preload='auto';proxy.src=path('media/exposure.mp4');
      } else if(!raf)raf=requestAnimationFrame(seek);
    };
    slider.onkeydown=e=>{if(e.key==='Escape')home();};
    reset.onclick=()=>{home();slider.focus({preventScroll:true})};
    proxy.addEventListener('error',()=>{if(proxy.hasAttribute('src'))issue()});
    proxy.addEventListener('loadedmetadata',seek);
    proxy.addEventListener('loadeddata',seek);
    proxy.addEventListener('seeked',reveal);
    mark(poster);
    const alternate=document.getElementById('v27-cover');
    if(alternate) {
      const switchCover=(es,focus)=>{
        cover.hidden=!es;alternate.hidden=es;
        if(!es)home();
        if(focus){
          const next=only(es?cover:alternate,es?'[data-es-other]':'[data-es-back]');
          next?.focus({preventScroll:true});
          window.scrollTo({top:0,behavior:'instant'});
        }
      };
      only(cover,'[data-es-other]').onclick=()=>switchCover(false,true);
      only(alternate,'[data-es-back]').onclick=()=>switchCover(true,true);
      if(location.hash==='#v27-cover')switchCover(false,false);
    }
  }
  mountStrip();
})();
