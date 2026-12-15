/* The catalogue and videos are local to this release. No player SDK, analytics or network API. */
(() => {
  'use strict';
  const one = (s, parent = document) => parent.querySelector(s);
  const all = (s, parent = document) => Array.from(parent.querySelectorAll(s));
  const make = (tag, cls, text) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    return el;
  };
  function icon(name) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    const use = document.createElementNS(ns, 'use');
    use.setAttribute('href', '#i-' + name);
    svg.setAttribute('aria-hidden', 'true');
    svg.append(use);
    return svg;
  }
  function picture(src, alt, subject) {
    const img = make('img');
    img.loading = 'lazy';
    img.decoding = 'async';
    img.alt = alt;
    img.dataset.source = 'client';
    img.dataset.subject = subject;
    img.src = src;
    return img;
  }
  const pad = n => String(n).padStart(2, '0');
  function clock(secs) {
    const n = Math.max(0, Math.round(secs));
    return pad(Math.floor(n / 60)) + ':' + pad(n % 60);
  }
  const { features, films } = window.HAWEO_WORKS;
  const inlineFilms = films.filter(f => !f.page);
  const byId = new Map(inlineFilms.map(f => [f.id, f]));
  const monitor = one('.monitor');
  const still = one('#still');
  const wideCoverSize = still.sizes;
  const compact = matchMedia('(max-width:920px)');
  const hero = one('.hero');
  const player = one('#cinema');
  const movie = one('#movie');
  const details = one('#format');
  const notice = one('#notice');
  let activeFilm, priorFocus, epoch = 0;
  let manual = one('#manual');

  function renderBooks() {
    const box = one('#stories');
    features.forEach((s, n) => {
      const entry = make('article', 'story' + (s.id === 'yunnan' ? ' book' : ''));
      entry.id = 'project-' + s.id;
      entry.setAttribute('aria-labelledby', entry.id + '-name');
      const left = make('div', 'story-info');
      const tag = make('div', 'day-mark');
      tag.append(make('b', '', pad(n+1)), make('span', '', s.type));
      const words = make('div', 'feature-copy');
      const title = make('h3', '', s.title);
      title.id = entry.id + '-name';
      words.append(title, make('p', '', s.description), make('p', 'authorship', s.credit));
      const open = make('a', 'enter btn btn--primary', s.action);
      open.href = s.href;
      open.append(icon('arrow'));
      const art = make('a','story-art' + (n ? ' m-zoom' : ''));
      art.href = s.href;
      art.setAttribute('aria-label', s.action + '《' + s.title + '》');
      const image = picture(s.cover, s.alt, s.title);
      image.width = 1600;
      image.height = 1000;
      if (s.compact) {
        // A near-square phone crop needs enough vertical resolution to fill the frame.
        image.sizes = '(max-width:680px) max(91vw, min(59svh, 129vw)), (max-width:920px) 98vw, (min-width:1800px) 1072px, 60vw';
        image.srcset = s.compact + ' 960w, ' + s.cover + ' 1920w';
      }
      if (!n) art.dataset.moment = 'picture-develops';
      art.append(image);
      left.append(tag, words, open);
      entry.append(left, art);
      box.append(entry);
    });
  }

  let lastStill = '', posterSwap = 0;
  const highlight = f => {
    if (!f || lastStill === f.id) return;
    lastStill = f.id;
    all('#reels a').forEach(a => a.classList.toggle('hot', a.dataset.open === f.id));
    monitor.dataset.open = f.id;
    monitor.toggleAttribute('data-has-page',!!f.page);
    one('use',monitor)?.setAttribute('href', f.page ? '#i-diagonal' : '#i-play');
    if(f.page)monitor.removeAttribute('aria-haspopup');else monitor.setAttribute('aria-haspopup','dialog');
    monitor.setAttribute('aria-label', '播放短片《' + f.title + '》');
    still.dataset.subject = f.id;
    if(f.page)monitor.setAttribute('aria-label', '查看《' + f.title + '》作品页');
    const ticket = ++posterSwap;
    // For the wider ES frame the height of this crop determines the number of source pixels.
    const sizes = f.large ? wideCoverSize : '(max-width:920px) 91vw, 53vw';
    const choices = f.compact ? f.compact + ' 672w, ' + f.poster +
      (f.large ? ' 1440w, ' + f.large + ' 2016w' : ' 1280w') : '';
    const apply = () => {
      if (ticket !== posterSwap) return;
      if (still.sizes !== sizes) still.sizes = sizes;
      if (f.compact) still.srcset = choices;
      else still.removeAttribute('srcset');
      still.src = f.poster;
      still.alt = f.alt;
    };
    if (!still.complete || !still.naturalWidth || still.getAttribute('src') === f.poster) apply();
    else {
      const img = new Image();
      if (choices) { img.sizes = sizes; img.srcset = choices; }
      img.src = f.poster;
      img.decode().then(apply, apply);
    }
  };
  const playIndex = one('#reels');
  function renderFilms() {
    films.forEach((f, index) => {
      const li = make('li');
      const link = make('a','film-link');
      link.href = f.page ? f.page + (location.protocol==='file:'?'index.html':'') : f.src;
      link.dataset.open = f.id;
      link.setAttribute('aria-label', '播放短片《' + f.title + '》，' + f.subject + '，' + clock(f.seconds));
      if (f.page) link.setAttribute('aria-label', '查看《'+f.title+'》作品页，含密集闪光');
      else link.setAttribute('aria-haspopup','dialog');
      const text = make('span','film-title');
      text.append(make('b','',f.title), make('small','', [f.subject,f.type].filter(Boolean).join('　/　')));
      const img = picture(f.thumb || f.poster, '', f.id + ' still');
      img.width = 272;
      img.height = 153;
      img.className = 'thumb';
      const time = make('time', '', clock(f.seconds));
      time.dateTime = 'PT' + f.seconds + 'S';
      link.append(make('span','n',pad(index+1)), img, text, time, icon(f.page ? 'diagonal' : 'play'));
      link.addEventListener('pointerenter', e => {
        if (e.pointerType === 'mouse' && !compact.matches) highlight(f);
      });
      link.addEventListener('focus', () => {if (!compact.matches) highlight(f);});
      li.append(link);
      playIndex.append(li);
    });
    highlight(films[0]);
    monitor.addEventListener('click', () => {
      const f=films.find(item=>item.id===monitor.dataset.open);
      if(f?.page) location.assign(f.page + (location.protocol==='file:'?'index.html':''));
    });
    one('#issue').textContent = 'HAWEO　/　' + pad(films.length + features.length) + ' 件作品';
    if (location.protocol === 'file:') {
      all('a[href^="../"]').forEach(a => {
        const url = new URL(a.href);
        if (url.pathname.endsWith('/')) {
          url.pathname += 'index.html';
          a.href = url.href;
        }
      });
      all('.story a').forEach(a => {
        if (a.getAttribute('href').endsWith('/')) a.href += 'index.html';
      });
    }
  }

  // The poster is the 53rd frame of the 24 fps master. Request a smaller seekable proxy only on input.
  function setupStrip() {
    const frame = one('#frames'), v = one('#scrub-video'), line = one('.timeline');
    const counter = one('.counter output'), helper = one('#hint'), undo = one('.undo');
    const state = one('#frame-state');
    const fps = 24, first = Number(frame.defaultValue);
    let wanted = first, raf, armed = false, failed = false, retries = 0;
    const showTime = n => {
      const tc = [Math.floor(n/1440), Math.floor(n/24)%60,n%24].map(pad).join(':');
      line.style.setProperty('--mark', (100 * n / Number(frame.max)) + '%');
      frame.setAttribute('aria-valuetext', Math.floor(n/fps) + ' 秒 ' + n%fps + ' 帧');
      counter.value = tc;
    };
    function reveal() {
      if (!armed || v.seeking || v.readyState < 2) return;
      // Some decoders report a completed seek at frame zero while first loading.
      // Retry only the most recent request, once the media pipeline has settled.
      if (Math.abs(v.currentTime - (wanted + .1) / fps) > .8 / fps) {
        if (!raf && retries < 2) { retries++; raf = requestAnimationFrame(seek); }
        else if (!raf) {
          reset();
          state.textContent = '暂时无法定位这个画面，请再次拖动分镜。';
        }
        return;
      }
      hero.classList.add('looking');
      undo.hidden = false;
      helper.textContent = '拖动分镜';
    }
    function seek() {
      raf = 0;
      if (!armed || failed || v.readyState === 0) return;
      const time = (wanted + .1) / fps;
      if (Math.abs(v.currentTime - time) > .005) v.currentTime = time;
      else reveal();
    }
    function reset() {
      armed = false;
      hero.classList.remove('looking');
      undo.hidden = true;
      frame.value = wanted = first;
      showTime(first);
      helper.textContent = '拖动分镜';
      state.textContent = '';
    }
    frame.addEventListener('input', () => {
      if (failed) return;
      wanted = +frame.value;
      retries = 0;
      showTime(wanted);
      if (wanted === first) { reset(); return; }
      armed = true;
      if (!v.hasAttribute('src')) {
        helper.textContent = '取帧中…';
        v.preload = 'auto';
        v.muted = true;
        v.src = 'media/frames.mp4';
      } else if (!raf) raf = requestAnimationFrame(seek);
    });
    v.addEventListener('loadedmetadata', seek);
    v.addEventListener('loadeddata', seek);
    v.addEventListener('seeked', reveal);
    v.addEventListener('error', () => {
      failed = true; reset(); frame.disabled = true;
      state.textContent = '此浏览器不能解码分镜，请直接播放短片。';
      helper.textContent = '请点播放';
    });
    undo.addEventListener('click', () => { reset(); frame.focus({preventScroll:true}); });
    frame.addEventListener('keydown', e => {if (e.key === 'Escape') reset();});
    showTime(first);
  }


  function syncCues() {
    let selected = null;
    const buttons = all('#cues button');
    for (const b of buttons) {
      b.removeAttribute('aria-current');
      if (movie.currentTime + .02 >= Number(b.dataset.at)) selected = b;
    }
    selected?.setAttribute('aria-current', 'true');
  }
  function showFailure() {
    if (!player.open) return;
    one('.fallback').hidden = false;
    one('#cues').hidden = true;
  }
  function requestPlay() {
    movie.play().catch(e => {
      if (e.name === 'NotSupportedError') showFailure();
    });
  }
  function screen(f, play) {
    activeFilm = f;
    highlight(f);
    ++epoch;
    notice.textContent = '';
    manual.hidden = true;
    one('.fallback').hidden = true;
    one('#standalone').href = f.src;
    one('#film-name').textContent = [f.title,f.subject].filter(Boolean).join('　/　');
    one('#synopsis').textContent = f.description;
    const cues = one('#cues');
    cues.replaceChildren();
    const marks = f.cues || [];
    for (const [t,label] of marks) {
      const b = make('button');
      b.type = 'button';
      b.dataset.at = t;
      b.append(make('span','',clock(t)),document.createTextNode(label));
      b.addEventListener('click', () => {
        movie.currentTime = t;
        syncCues();
        requestPlay();
      });
      cues.append(b);
    }
    cues.hidden = !marks.length;
    one('button.next').hidden = films.length < 2;
    one('button.copy').hidden = !location.protocol.startsWith('http');
    movie.pause();
    movie.style.removeProperty('--movie-ratio');
    movie.poster = f.poster;
    movie.src = f.src;
    movie.muted = !f.audio;
    movie.setAttribute('aria-label', '《' + f.title + '》');
    details.textContent = [clock(f.seconds), f.audio ? '有声' : '无声', f.type + '概念片'].join('　/　');
    if (!player.open) {
      priorFocus = document.activeElement;
      player.showModal();
    }
    player.scrollTop = 0;
    document.title = '《' + f.title + '》 · HAWEO AIGC';
    syncCues();
    if (play) requestPlay();
  }
  function dismiss() {
    if (!player.open) return;
    movie.pause();
    movie.removeAttribute('src');
    movie.load();
    player.close();
    activeFilm = null;
    document.title = pageTitle;
    ++epoch;
    if (priorFocus && priorFocus.isConnected) priorFocus.focus({preventScroll:true});
  }
  const pageTitle = document.title;
  const playerState = 'haweoFilm';
  const pickURL = f => {
    const url = new URL(location.href);
    url.hash = 'film-' + f.id;
    return url.href;
  };
  function openFilm(f) {
    const fromList = !player.open;
    const state = { ...history.state, [playerState]:fromList || !!history.state?.[playerState] };
    try {
      if (fromList) history.pushState(state,'',pickURL(f));
      else history.replaceState(state,'',pickURL(f));
    } catch (_) { /* A file viewer may disallow same-document history changes. */ }
    screen(f,true);
  }
  function closeFilm() {
    if (!player.open) return;
    if (history.state?.[playerState] && history.length > 1) {
      movie.pause();
      history.back();
    } else {
      if (location.hash.startsWith('#film-')) {
        try {history.replaceState(null,'',location.href.split('#')[0] + '#films');}
        catch (_) {location.hash = 'films';}
      }
      const selected = activeFilm;
      dismiss();
      highlight(selected);
      one('#films').scrollIntoView({behavior:'instant'});
      const link = one('[data-open].hot',playIndex);
      link?.focus({preventScroll:true});
      if (link && link.getBoundingClientRect().bottom > innerHeight) link.scrollIntoView({block:'nearest',behavior:'instant'});
    }
  }
  function reflectAddress() {
    const f = location.hash.startsWith('#film-') && byId.get(location.hash.slice(6));
    if (!f) dismiss();
    else if (activeFilm !== f) screen(f,false);
  }
  async function share() {
    if (!activeFilm) return;
    const stamp = epoch;
    const u = new URL(pickURL(activeFilm));
    u.search = '';
    const local = u.hostname === 'localhost' || u.hostname === '127.0.0.1' || u.hostname === '[::1]';
    try {
      await navigator.clipboard.writeText(u.href);
      if (epoch !== stamp) return;
      manual.hidden = true;
      notice.textContent = local ? '已复制本机预览链接，仅供本机使用。' : '已复制这部短片的链接。';
    } catch (_) {
      if (epoch !== stamp) return;
      manual.value = u.href;
      manual.hidden = false;
      manual.focus();
      manual.select();
      notice.textContent = local ? '请手动复制，仅供本机预览。' : '请选中并复制短片地址。';
    }
  }
  function connectPlayer() {
    if (!player.showModal) return;
    document.addEventListener('click', e => {
      const a = e.target.closest('[data-open]');
      if (!a || e.defaultPrevented || e.button || e.shiftKey || e.altKey || e.metaKey || e.ctrlKey) return;
      const f = byId.get(a.dataset.open);
      if (!f) return;
      e.preventDefault();
      if (!a.matches(':focus')) a.focus({preventScroll:true});
      openFilm(f);
    });
    one('button.next').addEventListener('click', () => {
      const i = inlineFilms.indexOf(activeFilm);
      openFilm(inlineFilms[(i+1) % inlineFilms.length]);
    });
    one('button.close').addEventListener('click',closeFilm);
    one('button.copy').addEventListener('click',share);
    player.addEventListener('cancel',e => {e.preventDefault();closeFilm();});
    player.addEventListener('click', e => { if (e.target === player) closeFilm(); });
    movie.addEventListener('timeupdate',syncCues);
    movie.addEventListener('seeked',syncCues);
    movie.addEventListener('error', () => {if (movie.hasAttribute('src')) showFailure();});
    movie.addEventListener('loadedmetadata', () => {
      movie.style.setProperty('--movie-ratio',movie.videoWidth + '/' + movie.videoHeight);
    });
    window.addEventListener('popstate',reflectAddress);
    window.addEventListener('hashchange',reflectAddress);
    document.addEventListener('visibilitychange', () => { if (document.hidden) movie.pause(); });
    window.addEventListener('pagehide', () => movie.pause());
    reflectAddress();
  }

  renderBooks();
  renderFilms();
  setupStrip();
  connectPlayer();
  if ('IntersectionObserver' in window) {
    // Keep only the section at the reading line active, also between page anchors.
    let observer;
    const sections = all('.section');
    function observeChapters() {
      const y = Math.floor(innerHeight * .36);
      observer?.disconnect();
      observer = new IntersectionObserver(() => {
        const visible = sections.find(s => {
          const r = s.getBoundingClientRect();
          return r.top <= y && r.bottom > y;
        });
        for (const link of all('.nav-link')) {
          if (visible && link.hash === '#' + visible.id) link.setAttribute('aria-current','location');
          else link.removeAttribute('aria-current');
        }
      }, {rootMargin:'-' + y + 'px 0px -' + (innerHeight-y-2) + 'px 0px'});
      sections.forEach(section => observer.observe(section));
    }
    observeChapters();
    window.addEventListener('resize',observeChapters);
  }
  document.documentElement.dataset.ready = '1';
})();
