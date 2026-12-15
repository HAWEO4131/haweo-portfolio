import { ArrowDown, ArrowUpRight, Pause, Play } from 'lucide-react';
import { studioPath } from './AigcPortal.jsx';

export const esProject = {
  id: 'es-diansheng', category: 'aigc', type: 'AIGC',
  displayTitle: '电生 / 星纪元 ES', page: studioPath + 'diansheng/',
  poster: studioPath + 'diansheng/media/light-960.webp',
};

// The feature campaign and its type subset can be retired independently of the archive page.
export function ESFeature({ onShowreel, previewsPaused, reducedMotion, onTogglePreviews }) {
  const feature = esProject.page;
  return (
    <section className="es-home" aria-label="本期主推 · 星途星纪元 ES">
      <div className="es-still" aria-hidden="true">
        <picture>
          <source media="(max-aspect-ratio: 5/4) and (max-width: 1180px)" srcSet={feature + 'media/road-mobile.webp'} />
          <img width="2592" height="1080" fetchPriority="high" alt="" src={feature + 'media/road-1728.webp'}
            sizes="115vw" srcSet={[960,1728,2592].map(w => feature + 'media/road-' + w + '.webp ' + w + 'w').join(', ')} />
        </picture>
      </div>
      <div className="page-width es-copy">
        <div className="es-branding">
          <p className="es-by"><i aria-hidden="true"/> AIGC <span/> 独立概念短片</p>
          <h1><a href={feature} aria-label="电生，进入星途星纪元 ES 作品页"><img width="386" height="138" src={feature + 'film-title.svg'} alt="电生" /></a></h1>
          <p className="es-model">星途星纪元 ES</p>
        </div>
        <div className="es-entry">
          <div className="es-options">
            <button type="button" data-es-play="film" className="es-primary" aria-haspopup="dialog" aria-describedby="es-flash">
              <Play size={17} fill="currentColor" strokeWidth={1.6} /><span data-film-label>播放正片</span><time dateTime="PT61.667S">01:02</time>
            </button>
            <button type="button" data-es-play="teaser" className="es-secondary" aria-haspopup="dialog" aria-describedby="es-flash">12 秒预告</button>
          </div>
          <p className="es-warning" id="es-flash">含密集闪光，观看时请留意。</p>
        </div>
      </div>
      <div className="es-home-foot page-width">
        <a className="es-detail" href={feature}>作品与分镜 <ArrowUpRight size={17}/></a>
        <div className="es-id">独立三维设计师 <span className="meta-divider">/</span> 成都 · 远程协作</div>
        <button type="button" className="es-showreel" onClick={onShowreel} aria-haspopup="dialog">
          <Play size={13} fill="currentColor" />综合作品集 <span>00:12</span>
        </button>
        <a className="es-worklist" href="#works">精选作品 <ArrowDown size={16}/></a>
        {!reducedMotion && !navigator.connection?.saveData && <button className="icon-button preview-toggle" type="button" onClick={onTogglePreviews} aria-pressed={previewsPaused} aria-label={previewsPaused ? '继续下方动态预览' : '暂停下方动态预览'} title={previewsPaused ? '继续下方动态预览' : '暂停下方动态预览'}>{previewsPaused ? <Play size={17} /> : <Pause size={17} />}</button>}
      </div>
    </section>
  );
}
