import { useState } from 'react';
import { ArrowUpRight, ChevronsLeftRight } from 'lucide-react';
import './aigc-portal.css';

export const studioPath = import.meta.env.BASE_URL + 'aigc/';

export function AigcPortal() {
  const [edge, setEdge] = useState(50);
  return (
    <section id="aigc" className="aigc-portal page-width" aria-labelledby="aigc-heading">
      <div className="section-heading">
        <h2 id="aigc-heading">AIGC<span>影像与交互</span></h2>
        <a className="text-link" href={studioPath}>进入专区 <ArrowUpRight size={19} aria-hidden="true" /></a>
      </div>
      <div className="double-frame" style={{ '--split': edge + '%', '--fraction': edge / 100 }}>
        <a href={studioPath + 'diansheng/'} className="cut-film">
          <img src={studioPath + 'diansheng/media/case.webp'}
            srcSet={studioPath + 'diansheng/media/case-m.webp 672w, ' + studioPath + 'diansheng/media/case.webp 1440w, ' + studioPath + 'diansheng/media/case-l.webp 2016w'}
            sizes="(max-width:760px) clamp(672px, 182.4vw, 912px), clamp(768px, 84vw, 1488px)" loading="lazy" decoding="async" alt="" width="1440" height="600" />
          <span><small>星纪元 ES · AI 概念短片</small><b>电生 <ArrowUpRight aria-hidden="true" /></b></span>
        </a>
        <a href={studioPath + 'yunnan/'} className="cut-book">
          <img src={studioPath + 'yunnan/assets/photos/blue-m.webp'}
            srcSet={studioPath + 'yunnan/assets/photos/blue-m.webp 960w, ' + studioPath + 'yunnan/assets/photos/blue-l.webp 1920w'}
            sizes="(min-width:1760px) 910px, 52vw" loading="lazy" decoding="async" alt="" width="1920" height="1265" />
          <span><small>实拍交互手记</small><b>晴时有雪 <ArrowUpRight aria-hidden="true" /></b></span>
        </a>
        <div className="cut-control">
          <input type="range" min="0" max="100" value={edge} aria-label="左右拖动，调整两幅画面的宽度"
            aria-valuetext={edge === 50 ? '两幅画面等宽' : (edge > 50 ? '电生更宽' : '晴时有雪更宽') + '，滑块位置 ' + edge + '%'}
            onChange={e => setEdge(Number(e.target.value))}
            onDoubleClick={() => setEdge(50)} onKeyDown={e => { if (e.key === 'Escape') setEdge(50); }} />
          <i aria-hidden="true"><ChevronsLeftRight size={22} /></i>
        </div>
      </div>
    </section>
  );
}
