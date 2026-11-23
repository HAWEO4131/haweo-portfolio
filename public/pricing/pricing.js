import { complexityNames, estimateQuote } from './pricing-data.js';

const $ = (selector) => document.querySelector(selector);
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
const yuan = (value) => new Intl.NumberFormat('zh-CN', { style: 'currency', currency: 'CNY', maximumFractionDigits: 0 }).format(value);
const state = { category: 'product', duration: 30, complexity: 2 };
const tabs = [...document.querySelectorAll('[data-tab]')];
const durationInput = $('#duration');
const complexityInput = $('#complexity');

function updateQuote() {
  const { low, high, lowUnit, highUnit, quantity, profile, index } = estimateQuote(state.category, state.duration, state.complexity);
  const unit = profile.billing === 'minute' ? '分钟' : '秒';
  $('#durationValue').textContent = state.duration;
  $('#complexityValue').textContent = complexityNames[index];
  durationInput.setAttribute('aria-valuetext', `${state.duration} 秒`);
  complexityInput.setAttribute('aria-valuetext', complexityNames[index]);
  $('#quoteLow').textContent = yuan(low);
  $('#quoteHigh').textContent = yuan(high);
  $('#quoteTone').textContent = profile.tone[index];
  $('#quoteCycle').textContent = profile.cycle[index];
  $('#quoteUnit').textContent = `¥${lowUnit}-${highUnit} / ${unit}`;
  $('#quoteUse').textContent = profile.use;
  $('#quoteNote').textContent = profile.note;
  $('#complexityGuide').textContent = profile.complexityGuide[index];
  $('#billing-note').textContent = `按 ${quantity} ${unit}计费`;
  tabs.forEach((tab) => {
    const active = tab.dataset.tab === state.category;
    tab.classList.toggle('active', active);
    tab.setAttribute('aria-pressed', String(active));
  });
  const brief = `${profile.name}，${state.duration} 秒，复杂度：${complexityNames[index]}。\n页面预算参考：${yuan(low)} - ${yuan(high)}，实际费用待项目确认。\n\n项目用途：\n参考画面：\n预计交付时间：`;
  $('#quote-contact').href = `mailto:522369446@qq.com?subject=${encodeURIComponent('项目咨询 / ' + profile.name)}&body=${encodeURIComponent(brief)}`;
}

tabs.forEach((tab) => tab.addEventListener('click', () => { state.category = tab.dataset.tab; updateQuote(); }));
document.querySelectorAll('.category-link').forEach((link) => link.addEventListener('click', () => { state.category = link.dataset.category; updateQuote(); }));
durationInput.addEventListener('input', () => { state.duration = Number(durationInput.value); updateQuote(); });
complexityInput.addEventListener('input', () => { state.complexity = Number(complexityInput.value); updateQuote(); });
updateQuote();

const nav = $('#page-nav');
const menu = $('.menu-toggle');
function setMenu(open) {
  nav.dataset.open = String(open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? '关闭导航' : '打开导航');
  menu.querySelector('use').setAttribute('href', open ? '#i-close' : '#i-menu');
}
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && nav.dataset.open === 'true') { setMenu(false); menu.focus(); }
});
window.matchMedia('(min-width: 901px)').addEventListener('change', (event) => { if (event.matches) setMenu(false); });

const previews = [...document.querySelectorAll('.media video')];
const canHover = window.matchMedia('(hover: hover) and (pointer: fine)');
const visible = new Set();
const dialog = $('#project-viewer');
const viewerVideo = dialog.querySelector('video');
const previewToggle = $('#preview-toggle');
let previewsPaused = false;
let previousFocus;
let previousOverflow;

function syncPreview(video) {
  const posterOnly = canHover.matches && !video.closest('.work-open').matches(':hover, :focus-visible');
  if (posterOnly || reduced.matches) video.classList.remove('has-frame');
  if (!visible.has(video) || posterOnly || previewsPaused || reduced.matches || navigator.connection?.saveData || document.hidden || dialog.open) {
    video.pause();
    return;
  }
  if (!video.getAttribute('src')) video.src = video.dataset.src;
  video.play().catch(() => video.classList.remove('has-frame'));
}
const syncPreviews = () => previews.forEach(syncPreview);
const mediaObserver = new IntersectionObserver((entries) => {
  entries.forEach(({ target, isIntersecting, intersectionRatio }) => {
    if (isIntersecting && intersectionRatio >= 0.08) visible.add(target); else visible.delete(target);
    syncPreview(target);
  });
}, { threshold: 0.08 });
previews.forEach((video) => {
  const button = video.closest('.work-open');
  for (const event of ['pointerenter', 'pointerleave', 'focus', 'blur']) {
    button.addEventListener(event, () => syncPreview(video));
  }
  video.addEventListener('playing', () => video.classList.add('has-frame'));
  video.addEventListener('error', () => video.classList.remove('has-frame'));
  mediaObserver.observe(video);
});
document.addEventListener('visibilitychange', syncPreviews);
canHover.addEventListener('change', syncPreviews);
function syncMotionPreference() {
  previewToggle.hidden = reduced.matches || Boolean(navigator.connection?.saveData);
  if (reduced.matches) previews.forEach((video) => video.classList.remove('has-frame'));
  syncPreviews();
}
reduced.addEventListener('change', syncMotionPreference);
syncMotionPreference();
previewToggle.addEventListener('click', () => {
  previewsPaused = !previewsPaused;
  const label = previewsPaused ? '继续动态预览' : '暂停动态预览';
  previewToggle.setAttribute('aria-pressed', String(previewsPaused));
  previewToggle.setAttribute('aria-label', label);
  previewToggle.title = label;
  previewToggle.querySelector('use').setAttribute('href', previewsPaused ? '#i-play' : '#i-pause');
  syncPreviews();
});

document.querySelectorAll('.work-open').forEach((button) => button.addEventListener('click', () => {
  previousFocus = button;
  previousOverflow = document.body.style.overflow;
  $('#viewer-title').textContent = button.dataset.title;
  $('#viewer-error').hidden = true;
  $('.viewer-note').textContent = '展示片段';
  viewerVideo.poster = button.dataset.poster;
  viewerVideo.src = button.dataset.video;
  viewerVideo.setAttribute('aria-label', button.dataset.title);
  dialog.showModal();
  document.body.style.overflow = 'hidden';
  syncPreviews();
  viewerVideo.play().catch(() => {});
}));
$('#close-viewer').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
dialog.addEventListener('close', () => {
  viewerVideo.pause();
  viewerVideo.removeAttribute('src');
  viewerVideo.load();
  document.body.style.overflow = previousOverflow;
  previousFocus?.focus({ preventScroll: true });
  syncPreviews();
});
viewerVideo.addEventListener('error', () => { if (dialog.open) $('#viewer-error').hidden = false; });
viewerVideo.addEventListener('loadedmetadata', () => {
  const seconds = Math.floor(viewerVideo.duration);
  if (Number.isFinite(seconds)) $('.viewer-note').textContent = `展示片段 / ${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
});

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(({ target, isIntersecting }) => {
    if (isIntersecting) {
      if (!reduced.matches) target.classList.add('is-revealed');
      revealObserver.unobserve(target);
    }
  });
}, { threshold: 0.1 });
document.querySelectorAll('.section-head').forEach((heading) => revealObserver.observe(heading));
