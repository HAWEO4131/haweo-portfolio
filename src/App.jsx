import { ArrowDown, ArrowRight, ArrowUp, ArrowUpRight, Check, Copy, Mail, Menu, Pause, Play, Plus, X } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { archiveProjects, posterPath, projectFilters, selectedProjects, showreel, videoPath } from './portfolio.js';
import { ProjectPreview, ProjectViewer, useReducedMotion } from './ProjectMedia.jsx';

gsap.registerPlugin(ScrollTrigger);

const navItems = [
  { label: '作品', href: '#works' },
  { label: '关于', href: '#profile' },
  { label: '合作', href: '#collaboration' },
  { label: '联系', href: '#contact' },
];

function WorkCard({ project, featured, onOpen, paused, reduced }) {
  return (
    <article className={featured ? 'work-card work-card-featured' : 'work-card'}>
      <button className="work-open" type="button" onClick={() => onOpen(project)} aria-label={'观看' + project.displayTitle} aria-haspopup="dialog">
        <span className="work-media">
          <ProjectPreview src={project.video} poster={project.poster} title={project.title} paused={paused} reduced={reduced} />
          <span className="work-play" aria-hidden="true"><Play size={20} fill="currentColor" /></span>
        </span>
        <span className="work-caption">
          <span className="work-name">{project.displayTitle}</span>
          <span className="work-type">{project.type}</span>
          <ArrowUpRight className="work-arrow" size={22} aria-hidden="true" />
        </span>
      </button>
    </article>
  );
}

function App() {
  const shellRef = useRef(null);
  const galleryRef = useRef(null);
  const menuButtonRef = useRef(null);
  const [activeFilter, setActiveFilter] = useState('all');
  const [showArchive, setShowArchive] = useState(false);
  const [activeProject, setActiveProject] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [previewsPaused, setPreviewsPaused] = useState(false);
  const [copyStatus, setCopyStatus] = useState('');
  const reducedMotion = useReducedMotion();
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
      gsap.utils.toArray('.section-heading h2, .about-layout, .collaboration-block, .contact-heading').forEach((element) => {
        gsap.from(element, {
          y: 24,
          opacity: 0.35,
          duration: 0.65,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: element, start: 'top 96%', once: true },
        });
      });
      gsap.utils.toArray('[data-count-to]').forEach((element) => {
        const target = Number(element.dataset.countTo);
        const counter = { value: 0 };
        gsap.to(counter, {
          value: target,
          duration: 0.9,
          ease: 'power2.out',
          scrollTrigger: { trigger: element, start: 'top 95%', once: true },
          onUpdate: () => { if (counter.value > 0) element.textContent = String(Math.round(counter.value)); },
          onComplete: () => { element.textContent = String(target); },
        });
      });
    }, shellRef);
    return () => {
      ctx.revert();
      shellRef.current?.querySelectorAll('[data-count-to]').forEach((element) => {
        element.textContent = element.dataset.countTo;
      });
    };
  }, [reducedMotion]);

  useLayoutEffect(() => {
    if (reducedMotion) return undefined;
    const ctx = gsap.context(() => {
      gsap.utils.toArray('.work-card').forEach((card) => {
        gsap.from(card, {
          y: 28,
          opacity: 0.4,
          duration: 0.6,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: card, start: 'top 98%', once: true },
        });
        gsap.from(card.querySelector('.work-media .media-preview'), {
          clipPath: 'inset(0 0 7% 0)',
          duration: 0.7,
          ease: 'power3.out',
          clearProps: 'clipPath',
          scrollTrigger: { trigger: card, start: 'top 98%', once: true },
        });
      });
    }, galleryRef);
    // Filtering changes the height of the gallery and every trigger below it.
    const frame = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => { cancelAnimationFrame(frame); ctx.revert(); };
  }, [showArchive, activeFilter, reducedMotion]);

  const toggleArchive = () => {
    setShowArchive((value) => !value);
    setActiveFilter('all');
    document.getElementById('works')?.scrollIntoView({ behavior: reducedMotion ? 'instant' : 'smooth' });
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
          <ProjectPreview eager src={showreel.video} poster={showreel.poster} title="HAWEO Showreel" paused={pauseMedia} reduced={reducedMotion} />
          <div className="hero-shade" />
          <div className="hero-inner page-width">
            <div className="hero-title">
              <h1>HAWEO</h1>
              <p>三维影像、产品叙事与空间视觉。</p>
            </div>
            <button className="reel-button" type="button" onClick={() => setActiveProject(showreel)} aria-haspopup="dialog">
              <span className="reel-icon"><Play size={22} fill="currentColor" /></span>
              <span>播放作品集<span className="reel-label">Selected motion</span></span>
            </button>
            <div className="hero-bottom">
              <span>独立三维设计师 <span className="meta-divider">/</span> 成都 · 远程协作</span>
              <a href="#works">探索作品 <ArrowDown size={16} /></a>
              {!reducedMotion && <button className="icon-button preview-toggle" type="button" onClick={() => setPreviewsPaused((value) => !value)} aria-pressed={previewsPaused} aria-label={previewsPaused ? '继续动态预览' : '暂停动态预览'} title={previewsPaused ? '继续动态预览' : '暂停动态预览'}>{previewsPaused ? <Play size={17} /> : <Pause size={17} />}</button>}
            </div>
          </div>
        </section>

        <section id="works" className="works-section page-width">
          <span id="case-studies" className="anchor-alias" />
          <div className="section-heading">
            <h2>{showArchive ? '作品档案' : '精选作品'}<span>{showArchive ? 'Archive' : 'Selected works'}</span></h2>
            <span className="section-count" aria-live="polite">{String(visibleProjects.length).padStart(2, '0')} 件作品</span>
          </div>
          {showArchive && <div className="archive-controls">
            <div className="filter-bar" role="group" aria-label="作品分类">
              {projectFilters.map((filter) => <button type="button" key={filter.id} aria-pressed={activeFilter === filter.id} className={activeFilter === filter.id ? 'is-active' : ''} onClick={() => setActiveFilter(filter.id)}>{filter.label}</button>)}
            </div>
            <button type="button" className="text-button" onClick={toggleArchive}>返回精选 <ArrowUp size={16} /></button>
          </div>}
          <div className="work-grid" ref={galleryRef}>
            {visibleProjects.map((project, index) => <WorkCard key={project.id} project={project} featured={!showArchive && index === 0} onOpen={setActiveProject} paused={pauseMedia} reduced={reducedMotion} />)}
          </div>
          <div className="archive-footer">
            <span>{showArchive ? '影像、空间与创意实验。' : '还有一些关于光、材质与想象的探索。'}</span>
            <button className="text-button" type="button" onClick={toggleArchive}>{showArchive ? '收起档案' : '浏览全部作品 (' + archiveProjects.length + ')'}{showArchive ? <ArrowUp size={20} /> : <ArrowRight size={20} />}</button>
          </div>
        </section>

        <section id="profile" className="about-section page-width">
          <span id="specialties" className="anchor-alias" />
          <div className="section-heading"><h2>关于我<span>Behind the work</span></h2><span className="section-note">HAWEO / 3D Artist</span></div>
          <div className="about-layout">
            <div className="portrait-frame"><ProjectPreview src={videoPath('portrait_motion.mp4')} poster={posterPath('portrait_motion.mp4')} title="HAWEO 动态肖像" paused={pauseMedia} reduced={reducedMotion} /></div>
            <div className="about-copy">
              <h3>一名拥有 <span className="type-phrase">10 年</span><span className="type-phrase">商业视觉经验</span>的<span className="type-phrase">三维设计师。</span></h3>
              <p>关注产品的质感、运动的节奏，以及影像与空间的关系。从概念、分镜到三维制作与合成，让一个想法逐渐成为完整的画面。</p>
              <p>把 X-Particles 粒子特效融入创作，也持续探索 AIGC 与三维的结合。用 ComfyUI 搭建本地工作流，以 Codex、Claude Code 尝试新的创作工具。</p>
              <dl className="practice-list">
                <div><dt>影像</dt><dd>产品动画 / 材质灯光 / 粒子特效</dd></div>
                <div><dt>空间</dt><dd>展厅视觉 / 超宽屏 / 裸眼 3D</dd></div>
                <div><dt>探索</dt><dd>AIGC / 概念短片 / Vibe Coding</dd></div>
              </dl>
              <div className="experience-line">
                <div><strong><span data-count-to="10">10</span><span>年</span></strong><span>商业视觉经验</span></div>
                <div><strong><span data-count-to="14">14</span><span>K</span></strong><span>超宽屏交付经验</span></div>
              </div>
            </div>
          </div>
        </section>

        <section id="collaboration" className="collaboration-section">
          <div className="page-width collaboration-block">
            <div className="collaboration-intro"><h2>从一个想法开始。</h2><p>可以是一件产品、一处空间，<br />也可以是还没有成形的画面。</p><a className="text-link" href="#contact">聊聊你的想法 <ArrowUpRight size={19} /></a></div>
            <div className="collaboration-notes">
              <div><h3>产品与品牌影像</h3><p>用材质、光影与镜头，找到产品自己的表达。</p></div>
              <div><h3>空间与大屏</h3><p>从屏幕比例到现场观看，让影像成为空间的一部分。</p></div>
              <div><h3>概念与实验</h3><p>通过三维与 AI 探索风格，形成可以继续推进的视觉方向。</p></div>
              <details className="delivery-details" onToggle={() => ScrollTrigger.refresh()}><summary>合作与交付 <Plus size={20} aria-hidden="true" /></summary><div><p>想法与参考 → 风格与分镜 → 制作与交付</p><p>沟通时可以附上项目类型、参考画面、时间安排和播放规格。支持公对公合作与按项目开具发票。</p><a className="text-link" href={import.meta.env.BASE_URL + 'pricing/'}>预算参考 <ArrowUpRight size={16} /></a></div></details>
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
          <footer><a className="footer-brand" href="#top">HAWEO</a><span>© {new Date().getFullYear()} HAWEO</span><a href="https://beian.miit.gov.cn/" target="_blank" rel="noreferrer">蜀ICP备2026036829号-1</a><a className="back-top" href="#top" aria-label="回到顶部" title="回到顶部"><ArrowUp size={20} /></a></footer>
        </section>
      </main>
      {activeProject && <ProjectViewer key={activeProject.id} project={activeProject} onClose={() => setActiveProject(null)} />}
    </div>
  );
}

export default App;
