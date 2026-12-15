(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const pad = i => String(i).padStart(2,'0');
  const local = location.protocol === 'file:';
  if (local) $('back').href = '../index.html#interactive';
  const { cover, days } = window.TRIP;
  const story = days.flatMap((day,i) => day.shots.map(shot => ({day:i + 1, shot})));
  const front = story.find(s => s.shot[0] === 'steppe');
  const all = days.map((d,i) => [pad(i+1),d.mapLine].join('  '));
  const itinerary = ['晴时有雪 · 云南六日自驾','2026.12.07 — 12.12　2,185.7 公里',...all].join('\n');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const viewer = $('viewer');
  const photo = $('photo');
  const large = $('large');
  const heading = document.querySelector('h1');
  let activeDay = -1, index = -1, fullIndex = -1;
  const paint = (el,shot,full = false) => {
    const [id,caption,alt,pos] = shot;
    const path = 'assets/photos/' + id;
    el.style.objectPosition = pos || '50% 50%';
    el.alt = alt;
    if (!full) el.srcset = path + '-m.webp 960w, ' + path + '-l.webp 1920w';
    el.src = path + (full ? '-l.webp' : '-m.webp');
  };
  function changePicture(n) {
    index = n;
    const ending = n === story.length;
    $('expand').hidden = ending;
    $('end').hidden = !ending;
    $('position').textContent = ending ? '尾页' : n < 0 ? '封面' : pad(n+1)+' / '+story.length;
    if (ending) {
      $('subject').textContent = '攀枝花至成都';
      return;
    }
    const { shot } = n < 0 ? front : story[n];
    $('subject').textContent = shot[1];
    $('expand').setAttribute('aria-label','放大照片，'+shot[1]);
    paint(photo,shot);
  }
  function selectDay(d) {
    if (d === activeDay) return;
    activeDay = d;
    const page = d ? days[d - 1] : cover;
    heading.textContent = page.title;
    heading.classList.toggle('special',!d || d===4);
    $('number').textContent = d ? 'DAY ' + pad(d) : '云南 · 2026';
    $('prose').textContent = page.prose;
    changePicture(!d ? -1 : !page.shots.length ? story.length : story.findIndex(s => s.day === d));
  }
  function tab(text,cls) {
    const span = document.createElement('span');
    if (cls) span.className = cls;
    span.textContent = text;
    return span;
  }
  days.forEach((day,i) => {
    const button = document.createElement('button');
    const icon = document.createElement('img');
    icon.src = 'assets/atlas/' + day.stamp + '.webp';
    icon.width = 56;icon.height = 44;icon.alt = '';
    button.dataset.day = i + 1;
    button.setAttribute('aria-label','第'+(i+1)+'天，'+day.mapLine);
    button.append(icon,tab(day.tab));
    $('days').append(button);
    const row = document.createElement('button');
    row.append(tab(pad(i+1),'route-no'),tab(day.mapLine),tab('↗','arr'));
    row.onclick = () => {
      $('itinerary').close();
      atlas.pick(i+1,true);
      window.scrollTo({ top:0,behavior:'instant' });
    };
    $('choose').append(row);
  });
  const atlas = new window.Atlas($('atlas'), {change:selectDay});
  atlas.pick(0,false);
  // Only reframe for a map action. Do not interrupt people paging through pictures.
  $('atlas').addEventListener('click',e => {
    if (!e.target.closest('[data-day],[data-run],[data-inset],[data-world]')) return;
    const panel = $('atlas').getBoundingClientRect();
    const bottom = document.querySelector('.map-stage').getBoundingClientRect().bottom;
    const viewport = window.visualViewport?.height || innerHeight;
    if (bottom <= viewport && panel.top >= 0) return;
    const amount = Math.min(panel.top - 10, bottom - viewport + 52);
    if (amount > 0 || panel.top < 0) window.scrollBy({
      top: panel.top < 0 ? panel.top - 10 : amount, behavior: reduce.matches ? 'instant' : 'smooth'
    });
  });
  function turn(n) {
    const day = n < 0 ? 0 : n === story.length ? 6 : story[n].day;
    if (activeDay !== day || atlas.touring || atlas.animating) atlas.pick(day,day!==activeDay && day!==0);
    if (n !== index) changePicture(n);
  }
  function step(amount) {
    if (viewer.open) {
      fullIndex = (fullIndex + amount + story.length) % story.length;
      fill();
    } else {
      const n = index + amount;
      turn(n < -1 ? story.length : n > story.length ? -1 : n);
    }
  }
  function fill() {
    const shot = story[fullIndex].shot;
    paint(large,shot,true);
    $('label').textContent = pad(fullIndex+1)+' / '+story.length+'　'+shot[1];
  }
  $('next').onclick = $('vnext').onclick = () => step(1);
  $('prev').onclick = $('vprev').onclick = () => step(-1);
  $('again').onclick = () => {turn(-1);$('expand').focus({preventScroll:true});};
  function settle() {
    if (atlas.animating || atlas.touring) atlas.finish();
  }
  $('expand').onclick = () => {
    settle();
    fullIndex = index < 0 ? story.indexOf(front) : index;
    fill();
    viewer.showModal();
  };
  viewer.addEventListener('close',() => {
    large.removeAttribute('src');
    if (index < 0 && fullIndex === story.indexOf(front)) return;
    if (index !== fullIndex) {
      atlas.pick(story[fullIndex].day,false);
      changePicture(fullIndex);
    }
  });
  document.addEventListener('keydown',e => {
    if (e.altKey || e.shiftKey || e.ctrlKey || e.metaKey || $('itinerary').open || $('about').open) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      step(e.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  for (const el of [$('expand'),large]) {
    let start, suppress = false;
    el.addEventListener('touchstart',e => {
      suppress = false;
      start = e.touches.length === 1 ? e.touches[0] : null;
    },{passive:true});
    el.addEventListener('touchend',e => {
      if (!start || e.touches.length) return;
      const dx = e.changedTouches[0].clientX - start.clientX;
      const dy = e.changedTouches[0].clientY - start.clientY;
      start = null;
      if (Math.abs(dx) > Math.max(40,1.3*Math.abs(dy))) {
        suppress = true;
        step(dx<0 ? 1 : -1);
      }
    },{passive:true});
    el.addEventListener('click',e => {
      if (suppress && e.detail) { e.stopImmediatePropagation(); suppress = false; }
    },true);
  }
  $('info').onclick = () => { settle(); $('about').showModal(); };
  $('route').onclick = () => {
    settle();
    $('copy').querySelector('span').textContent = '复制六日行程';
    $('fallback').hidden = true;
    $('itinerary').showModal();
    $('itinerary').scrollTop = 0;
  };
  $('copy').onclick = async () => {
    const label = $('copy').querySelector('span');
    try {
      await navigator.clipboard.writeText(itinerary);
      label.textContent = '已复制六日行程';
    } catch {
      const box = $('fallback');
      box.value = itinerary;box.hidden = false;
      box.focus();box.select();box.setSelectionRange(0,itinerary.length);
      let ok = false;
      try {ok = document.execCommand('copy');} catch {}
      label.textContent = ok ? '已复制六日行程' : '已选中行程，请手动复制';
      if (ok) box.hidden = true;
    }
  };
  for (const dialog of document.querySelectorAll('dialog')) {
    dialog.querySelector('.close').onclick = () => dialog.close();
    dialog.addEventListener('click',e => {
      if (e.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      if (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) dialog.close();
    });
  }
  const motionChange = () => atlas.pick(activeDay,false);
  if (reduce.addEventListener) reduce.addEventListener('change',motionChange);
  document.addEventListener('visibilitychange',() => {if (document.hidden) settle();});
})();
