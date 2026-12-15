import { ArrowDown, ArrowRight, ArrowUp, ArrowUpRight, Check, Copy, Mail, Menu, Pause, Play, Plus, X } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { archiveProjects, posterPath, projectFilters, selectedProjects, showreel, videoPath } from './portfolio.js';
import { AigcPortal, studioPath } from './AigcPortal.jsx';
import { ProjectPreview, ProjectViewer, useMediaQuery } from './ProjectMedia.jsx';

gsap.registerPlugin(ScrollTrigger);

const navItems = [
  { label: '作品', href: '#works' },
  { label: 'AIGC', href: studioPath },
  { label: '拆解', href: '#shot-notes' },
  { label: '合作', href: '#collaboration' },
  { label: '联系', href: '#contact' },
];

const shotNotes = [
  { second: '01', title: '先看边界', detail: '灰石框围住红色背板，转角的位置一眼可见。', alt: '石俑头像位于红色背板前，画面四周留有完整石框' },
  { second: '06', title: '把手推到前景', detail: '身体隐入烟尘，伸出的手掌最先显形。', alt: '石俑手掌从烟尘中探出，身体仍被遮住' },
  { second: '12', title: '让遮挡成立', detail: '手指搭在下沿，遮住石框，石俑就像探到了屏外。', alt: '石俑半身探出，手指盖住转角屏下沿' },
];

function WorkCard({ project, featured, onOpen, paused, reduced, hoverPreview }) {
  const [hovered, setHovered] = useState(false);
  const [focusVisible, setFocusVisible] = useState(false);
  return (
    <article className={featured ? 'work-card work-card-featured' : 'work-card'}>
      <button className="work-open" type="button" onClick={() => onOpen(project)}
        onPointerEnter={() => setHovered(true)} onPointerLeave={() => setHovered(false)}
        onFocus={(event) => setFocusVisible(event.currentTarget.matches(':focus-visible'))} onBlur={() => setFocusVisible(false)}
        aria-label={'观看' + project.displayTitle} aria-haspopup="dialog">
        <span className="work-media">
          <ProjectPreview src={project.video} poster={project.poster} title={project.title} paused={paused} reduced={reduced} posterOnly={hoverPreview && !hovered && !focusVisible} />
          <span className="work-play" aria-hidden="true"><Play size={20} fill="currentColor" /></span>
        </span>
        <span className="work-caption">
          <span className="work-name">{project.displayTitle}</span>
          <span className="work-type">{project.type}</span>
          {featured ? <>
            <span className="feature-summary">{project.summary}</span>
            <span className="feature-action">播放片段 <ArrowRight size={18} aria-hidden="true" /></span>
          </> : <ArrowUpRight className="work-arrow" size={22} aria-hidden="true" />}
        </span>
      </button>
    </article>
  );
}

function App() {
  const shellRef = useRef(null);
  const galleryRef = useRef(null);
  const galleryHeadingRef = useRef(null);
  const menuButtonRef = useRef(null);
  const [activeFilter, setActiveFilter] = useState('all');
  const [showArchive, setShowArchive] = useState(false);
  const [activeProject, setActiveProject] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [previewsPaused, setPreviewsPaused] = useState(false);
  const [copyStatus, setCopyStatus] = useState('');
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const portraitPhone = useMediaQuery('(max-width: 760px) and (orientation: portrait)');
  const hoverPreview = useMediaQuery('(hover: hover) and (pointer: fine)');
  const heroFile = portraitPhone ? 'hero_mobile.mp4' : 'hero_showreel.mp4';
  const visibleProjects = showArchive
    ? archiveProjects.filter((project) => activeFilter === 'all' || project.category === activeFilter)
    : selectedProjects;
  const pauseMedia = previewsPaused || Boolean(activeProject);

  useEffect(() => {
    let mounted = true;
    // Local font metrics can change section heights after the initial render.
    document.fonts.ready.then(() => { if (mounted) ScrollTrigger.refresh(); });
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    const desktop = window.matchMedia('(min-width: 761px)');
    const handleDesktop = () => { if (desktop.matches) setMenuOpen(false); };
    window.addEventListener('keydown', handleEscape);
    desktop.addEventListener('change', handleDesktop);
    return () => {
      window.removeEventListener('keydown', handleEscape);
      desktop.removeEventListener('change', handleDesktop);
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!copyStatus) return undefined;
    const timer = window.setTimeout(() => setCopyStatus(''), 4000);
    return () => window.clearTimeout(timer);
  }, [copyStatus]);

  useLayoutEffect(() => {
    if (reducedMotion) return undefined;
    const ctx = gsap.context(() => {
      gsap.utils.toArray('.section-heading h2, .study-heading h2, .collaboration-block, .contact-heading').forEach((element) => {
        gsap.from(element, {
          y: 24,
          opacity: 0.35,
          duration: 0.65,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: element, start: 'top 96%', once: true },
        });
      });
    }, shellRef);
    return () => ctx.revert();
  }, [reducedMotion]);

  useLayoutEffect(() => {
    if (reducedMotion) return undefined;
    const ctx = gsap.context(() => {
      if (showArchive) return;
      gsap.utils.toArray('.work-caption').forEach((caption) => {
        gsap.from(caption, {
          y: 12,
          duration: 0.45,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: { trigger: caption, start: 'top 98%', once: true },
        });
      });
    }, galleryRef);
    // Filtering changes the height of the gallery and every trigger below it.
    const frame = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => { cancelAnimationFrame(frame); ctx.revert(); };
  }, [showArchive, activeFilter, reducedMotion]);

  useLayoutEffect(() => {
    // A shared fragment can arrive before React has mounted its target.
    const fragment = window.location.hash.slice(1);
    if (!fragment || performance.getEntriesByType('navigation')[0]?.type === 'back_forward') return;
    document.getElementById(fragment)?.scrollIntoView({ block: 'start', behavior: 'instant' });
  }, []);

  const toggleArchive = (fromFooter = false) => {
    setShowArchive((value) => !value);
    setActiveFilter('all');
    if (fromFooter) {
      galleryHeadingRef.current?.focus({ preventScroll: true });
      document.getElementById('works')?.scrollIntoView({ behavior: 'instant' });
    }
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText('522369446@qq.com');
      setCopyStatus('邮箱已复制');
    } catch {
      setCopyStatus('未能自动复制，请选中邮箱地址复制');
    }
  };

  return (
    <div className="site-shell" ref={shellRef}>
      <a className="skip-link" href="#works">跳到作品</a>
      <header className="site-header">
        <div className="header-inner">
          <a className="brand" href="#top" onClick={() => setMenuOpen(false)} aria-label="HAWEO 首页">HAWEO</a>
          <nav className="site-nav" aria-label="主导航">
            {navItems.map((item) => <a key={item.href} href={item.href}>{item.label}</a>)}
          </nav>
          <a className="header-contact" href="#contact">一起创作 <ArrowUpRight size={17} /></a>
          <button ref={menuButtonRef} className="icon-button menu-toggle" type="button" aria-label={menuOpen ? '关闭导航' : '打开导航'} aria-controls="mobile-nav" aria-expanded={menuOpen} onClick={() => setMenuOpen((value) => !value)}>
            {menuOpen ? <X size={23} /> : <Menu size={23} />}
          </button>
        </div>
        <nav className="mobile-nav" id="mobile-nav" aria-label="移动端导航" hidden={!menuOpen}>
          {navItems.map((item) => <a key={item.href} href={item.href} onClick={() => setMenuOpen(false)}>{item.label}<ArrowUpRight size={18} /></a>)}
        </nav>
      </header>

      <main id="top">
        <section className="hero" aria-label="HAWEO 动态影像作品集">
          <ProjectPreview key={heroFile} eager src={videoPath(heroFile)} poster={posterPath(heroFile)} title="HAWEO Showreel" paused={pauseMedia} reduced={reducedMotion} />
          <div className="hero-shade" />
          <div className="hero-inner page-width">
            <div className="hero-title">
              <h1>HAWEO</h1>
              <p>三维影像、产品叙事与空间视觉。</p>
            </div>
            <button className="reel-button" type="button" onClick={() => setActiveProject(showreel)} aria-haspopup="dialog">
              <span className="reel-icon"><Play size={22} fill="currentColor" /></span>
              <span>播放作品集<span className="reel-label">Showreel / 00:12</span></span>
            </button>
            <div className="hero-bottom">
              <span>独立三维设计师 <span className="meta-divider">/</span> 成都 · 远程协作</span>
              <a href="#works">探索作品 <ArrowDown size={16} /></a>
              {!reducedMotion && !navigator.connection?.saveData && <button className="icon-button preview-toggle" type="button" onClick={() => setPreviewsPaused((value) => !value)} aria-pressed={previewsPaused} aria-label={previewsPaused ? '继续动态预览' : '暂停动态预览'} title={previewsPaused ? '继续动态预览' : '暂停动态预览'}>{previewsPaused ? <Play size={17} /> : <Pause size={17} />}</button>}
            </div>
          </div>
        </section>

        <section id="works" className="works-section page-width">
          <span id="case-studies" className="anchor-alias" />
          <div className="section-heading works-heading">
            <h2 ref={galleryHeadingRef} tabIndex={-1}>{showArchive ? '作品档案' : '精选作品'}<span>{showArchive ? 'Archive' : 'Selected works'}</span></h2>
            <button className="text-button archive-switch" type="button" onClick={() => toggleArchive()} aria-controls="work-list" aria-expanded={showArchive}>
              {showArchive ? '返回精选' : '全部作品'} <span>{showArchive ? String(selectedProjects.length).padStart(2, '0') : archiveProjects.length}</span>
              {showArchive ? <ArrowUp size={17} /> : <ArrowRight size={17} />}
            </button>
          </div>
          {showArchive && <div className="archive-controls">
            <div className="filter-bar" role="group" aria-label="作品分类">
              {projectFilters.map((filter) => <button type="button" key={filter.id} aria-pressed={activeFilter === filter.id} className={activeFilter === filter.id ? 'is-active' : ''} onClick={() => setActiveFilter(filter.id)}>{filter.label}</button>)}
            </div>
            {activeFilter === 'aigc' && <a className="text-link" href={studioPath}>进入 AIGC 作品集 <ArrowUpRight size={16} aria-hidden="true" /></a>}
            <span className="section-count" aria-live="polite">{visibleProjects.length} 件作品</span>
          </div>}
          <div id="work-list" className="work-grid" ref={galleryRef}>
            {visibleProjects.map((project, index) => <WorkCard key={project.id} project={project} featured={!showArchive && index === 0} onOpen={setActiveProject} paused={pauseMedia} reduced={reducedMotion} hoverPreview={hoverPreview} />)}
          </div>
          <div className="archive-footer">
            <button className="text-button" type="button" onClick={() => toggleArchive(true)}>{showArchive ? '收起档案' : '浏览全部作品 (' + archiveProjects.length + ')'}{showArchive ? <ArrowUp size={20} /> : <ArrowRight size={20} />}</button>
          </div>
        </section>

        <AigcPortal />

        <section id="shot-notes" className="shot-study page-width" aria-labelledby="study-title">
          <span id="profile" className="anchor-alias" />
          <span id="specialties" className="anchor-alias" />
          <div className="study-heading">
            <div><p className="study-series">镜头拆解 <span lang="en">Shot study</span></p><h2 id="study-title">兵马俑的出屏错觉</h2></div>
            <p>同一机位，三个时刻。先记住画面下沿的石框，再看石俑的手落在哪里。</p>
          </div>
          <ol className="study-frames">
            {shotNotes.map(({ second, title, detail, alt }) => <li key={second}>
              <figure>
                <img src={import.meta.env.BASE_URL + 'assets/studies/terracotta-' + second + '.webp'} alt={alt} width="736" height="414" loading="lazy" decoding="sync" />
                <figcaption><time dateTime={'PT' + Number(second) + 'S'}>00:{second}</time><div><h3>{title}</h3><p>{detail}</p></div></figcaption>
              </figure>
            </li>)}
          </ol>
        </section>

        <section id="collaboration" className="collaboration-section">
          <div className="page-width collaboration-block">
            <div className="collaboration-intro"><h2>从一个想法开始。</h2><p>可以是一件产品、一处空间，<br />也可以是还没有成形的画面。</p><a className="text-link" href="#contact">聊聊你的想法 <ArrowUpRight size={19} /></a></div>
            <div className="collaboration-notes">
              <div><h3>产品与品牌影像</h3><p>用材质、光影与镜头，找到产品自己的表达。</p></div>
              <div><h3>空间与大屏</h3><p>从屏幕比例到现场观看，让影像成为空间的一部分。</p></div>
              <div><h3>概念与实验</h3><p>通过三维与 AI 探索风格，形成可以继续推进的视觉方向。</p></div>
              <details className="delivery-details" onToggle={() => ScrollTrigger.refresh()}><summary>合作与交付 <Plus size={20} aria-hidden="true" /></summary><div>
                <p>我有 10 年商业视觉制作经验，能独立完成分镜、三维动画与合成，做过 14K 超宽屏交付。</p>
                <p>项目中使用 X-Particles 做粒子特效，用本地 ComfyUI 做概念预演，也用 Codex 和 Claude Code 搭建制作工具。</p>
                <p>欢迎附上参考画面、时间安排和播放规格。支持公对公合作与按项目开具发票。</p>
                <a className="text-link" href={import.meta.env.BASE_URL + 'pricing/'}>预算参考 <ArrowUpRight size={16} /></a>
              </div></details>
            </div>
          </div>
        </section>

        <section id="contact" className="contact-section page-width">
          <div className="contact-heading"><h2>一起做点<br />好作品。</h2><span>LET'S MAKE<br />SOMETHING COOL.</span></div>
          <div className="contact-details">
            <div className="email-line"><a href="mailto:522369446@qq.com">522369446@qq.com</a><button className="icon-button" type="button" onClick={copyEmail} aria-label="复制邮箱" title="复制邮箱">{copyStatus === '邮箱已复制' ? <Check size={21} /> : <Copy size={21} />}</button></div>
            <span className="copy-status" role="status">{copyStatus}</span>
            <div className="contact-secondary"><a href="tel:13084345226">130 8434 5226</a><span>成都 / 远程协作</span><a className="text-link" href="mailto:522369446@qq.com">发送邮件 <Mail size={16} /></a></div>
          </div>
          <a className="side-project" href={import.meta.env.BASE_URL + 'longxiaogou/'}><strong>龙小狗</strong><span>作品、脑洞实验与网页</span><ArrowUpRight size={22} aria-hidden="true" /></a>
          <footer><a className="footer-brand" href="#top">HAWEO</a><span>© {new Date().getFullYear()} HAWEO</span><a href="https://beian.miit.gov.cn/" target="_blank" rel="noreferrer">蜀ICP备2026036829号-1</a><a className="back-top" href="#top" aria-label="回到顶部" title="回到顶部"><ArrowUp size={20} /></a></footer>
        </section>
      </main>
      {activeProject && <ProjectViewer project={activeProject} sequence={visibleProjects} onSelect={setActiveProject} onClose={() => setActiveProject(null)} />}
    </div>
  );
}

export default App;
