import { ArrowUpRight, LoaderCircle, RotateCcw, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

export function useReducedMotion() {
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return reduced;
}

export function ProjectPreview({ src, poster, title, eager = false, paused = false, reduced = false }) {
  const frameRef = useRef(null);
  const videoRef = useRef(null);
  const [inView, setInView] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      setInView(entry.isIntersecting);
      if (entry.isIntersecting) setLoaded(true);
    }, { threshold: 0.08 });
    if (frameRef.current) observer.observe(frameRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;
    let disposed = false;
    const sync = () => {
      if (!inView || paused || reduced || failed || document.hidden) {
        video.pause();
        return;
      }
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
  }, [inView, paused, reduced, failed, loaded]);

  return (
    <span className="media-preview" ref={frameRef}>
      <img src={poster} alt="" loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : 'auto'} decoding="async" />
      <video
        ref={videoRef}
        className={ready && !failed && !reduced ? 'has-frame' : ''}
        src={loaded && !reduced ? src : undefined}
        poster={poster}
        aria-label={title}
        aria-hidden="true"
        tabIndex={-1}
        loop
        muted
        playsInline
        preload={eager && !reduced ? 'auto' : 'none'}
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

export function ProjectViewer({ project, onClose }) {
  const dialogRef = useRef(null);
  const [failed, setFailed] = useState(false);
  const [waiting, setWaiting] = useState(true);
  const [attempt, setAttempt] = useState(0);
  const [duration, setDuration] = useState('');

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
    >
      <div className="viewer-content">
        <header className="viewer-header">
          <div>
            <span className="viewer-kind">{project.type}</span>
            <h2 id="viewer-title">{project.displayTitle}</h2>
          </div>
          <button className="icon-button" type="button" onClick={onClose} aria-label="关闭作品" title="关闭作品（Esc）" autoFocus>
            <X size={24} />
          </button>
        </header>
        <div className="viewer-media">
          <video
            key={attempt}
            src={project.fullVideo || project.video}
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
      </div>
    </dialog>
  );
}
