import { ArrowUpRight, ChevronLeft, ChevronRight, LoaderCircle, RotateCcw, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

export function useMediaQuery(condition) {
  const [matches, setMatches] = useState(() => window.matchMedia(condition).matches);
  useEffect(() => {
    const query = window.matchMedia(condition);
    const update = () => setMatches(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, [condition]);
  return matches;
}

export function ProjectPreview({ src, poster, title, eager = false, paused = false, reduced = false, posterOnly = false }) {
  const frameRef = useRef(null);
  const videoRef = useRef(null);
  const [inView, setInView] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      setInView(entry.isIntersecting && entry.intersectionRatio >= 0.08);
    }, { threshold: 0.08 });
    if (frameRef.current) observer.observe(frameRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;
    let disposed = false;
    const sync = () => {
      if (!inView || paused || reduced || posterOnly || failed || document.hidden || navigator.connection?.saveData) {
        video.pause();
        return;
      }
      if (video.getAttribute('src') !== src) video.src = src;
      video.play()?.catch(() => {
        // Autoplay may be blocked; the poster remains a valid viewing entry.
        if (!disposed) setReady(false);
      });
    };
    sync();
    document.addEventListener('visibilitychange', sync);
    return () => {
      disposed = true;
      video.pause();
      document.removeEventListener('visibilitychange', sync);
    };
  }, [src, inView, paused, reduced, posterOnly, failed]);

  return (
    <span className="media-preview" ref={frameRef}>
      <img src={poster} alt="" loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : 'auto'} decoding="async" />
      <video
        ref={videoRef}
        className={ready && !failed && !reduced && !posterOnly ? 'has-frame' : ''}
        aria-label={title}
        aria-hidden="true"
        tabIndex={-1}
        loop
        muted
        playsInline
        preload="none"
        onPlaying={() => setReady(true)}
        onError={() => { setFailed(true); setReady(false); }}
      />
    </span>
  );
}

const formatDuration = (seconds) => {
  if (!Number.isFinite(seconds) || seconds <= 0) return '';
  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
};

export function ProjectViewer({ project, sequence, onSelect, onClose }) {
  const dialogRef = useRef(null);
  const index = sequence.findIndex((item) => item.id === project.id);
  const canBrowse = index >= 0 && sequence.length > 1;
  const step = (direction) => onSelect(sequence[(index + direction + sequence.length) % sequence.length]);

  useEffect(() => {
    const dialog = dialogRef.current;
    const previousFocus = document.activeElement?.closest('button, a') || document.activeElement;
    const previousOverflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      dialog.querySelector('video')?.pause();
      dialog.close();
      document.body.style.overflow = previousOverflow;
      if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
    };
  }, []);

  return (
    <dialog
      className="project-viewer"
      ref={dialogRef}
      aria-labelledby="viewer-title"
      aria-describedby="viewer-description"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
      onKeyDown={(event) => {
        if (!canBrowse || event.target.closest('video') || event.altKey || event.ctrlKey || event.metaKey) return;
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        step(event.key === 'ArrowLeft' ? -1 : 1);
      }}
    >
      <div className="viewer-content">
        <header className="viewer-header">
          <div>
            <span className="viewer-kind">{project.type}</span>
            <h2 id="viewer-title" aria-live="polite">{project.displayTitle}</h2>
          </div>
          <div className="viewer-actions">
            {canBrowse && <div className="viewer-pager" role="group" aria-label="切换作品">
              <button className="icon-button" type="button" aria-label="上一部作品" title="上一部作品" onClick={() => step(-1)}><ChevronLeft size={20} /></button>
              <span>{String(index + 1).padStart(2, '0')} / {String(sequence.length).padStart(2, '0')}</span>
              <button className="icon-button" type="button" aria-label="下一部作品" title="下一部作品" onClick={() => step(1)}><ChevronRight size={20} /></button>
            </div>}
            <button className="icon-button" type="button" onClick={onClose} aria-label="关闭作品" title="关闭作品（Esc）" autoFocus>
              <X size={24} />
            </button>
          </div>
        </header>
        <ProjectPlayback key={project.id} project={project} />
      </div>
    </dialog>
  );
}

function ProjectPlayback({ project }) {
  const [failed, setFailed] = useState(false);
  const [waiting, setWaiting] = useState(true);
  const [attempt, setAttempt] = useState(0);
  const [duration, setDuration] = useState('');
  return (
    <>
      <div className="viewer-media">
        <video
          key={attempt}
          src={project.fullVideo || project.screeningVideo || project.video}
          poster={project.poster}
          controls
          playsInline
          autoPlay
          preload="metadata"
          aria-label={project.displayTitle}
          onLoadedMetadata={(event) => setDuration(formatDuration(event.currentTarget.duration))}
          onCanPlay={() => setWaiting(false)}
          onPlaying={() => setWaiting(false)}
          onWaiting={() => setWaiting(true)}
          onError={() => { setFailed(true); setWaiting(false); }}
        />
        {waiting && !failed && <span className="viewer-loading" role="status"><LoaderCircle size={20} /> 载入影片</span>}
        {failed && (
          <div className="viewer-error" role="alert">
            <p>影片暂时无法加载</p>
            <button className="text-button" type="button" onClick={() => { setFailed(false); setWaiting(true); setAttempt((value) => value + 1); }}>
              <RotateCcw size={18} /> 重新加载
            </button>
          </div>
        )}
      </div>
      <div className="viewer-details">
        <div>
          <p className="viewer-duration">{project.fullVideo ? '完整影片' : '展示片段'}{duration ? ` / ${duration}` : ''}</p>
          <p id="viewer-description">{project.summary}</p>
          {project.note && <p className="viewer-note">{project.note}</p>}
        </div>
        <a className="text-link" href={`mailto:522369446@qq.com?subject=${encodeURIComponent(`关于「${project.displayTitle}」的项目合作`)}`}>
          聊聊类似的创作 <ArrowUpRight size={18} />
        </a>
      </div>
    </>
  );
}
