/* Six days, 13 projected strokes. The indexed frames share the original atlas projection.
   Distances below are display pixels and playback weights, never road mileage. */
(function (w) {
  const legs = [null,[0,1],[2,3],[4,5,6,7],[8],[9,10,11],[12]];
  const stopList = {
    all: [['cd','成都',-28,3,'end'],['lj','丽江',-11,-16,'end'],['sg','香格里拉',-9,-20,'start'],['pz','攀枝花',25,5,'start']],
    baisha: [['wen','文海',-2,-22,'middle'],['bs','白沙古镇',-1,40,'middle']],
    gorge: [['bs','白沙',22,7,'start'],['tiger','虎跳峡',-26,4,'end'],['sg','香格里拉',25,10,'start'],['garden','纳帕海',-26,-3,'end']],
    park: [['np','纳帕海',0,-16,'middle'],['sg','香格里拉',0,36,'middle'],['shudu','属都湖',-19,-16,'middle'],['park','普达措',0,35,'middle']],
    old: [['gull','纳帕海',28,5,'start'],['temple','松赞林寺',-30,4,'end'],['duke','独克宗古城',-29,3,'end']],
    return: [['sg','香格里拉',-5,-27,'start'],['lj','丽江',23,-9,'start'],['pz','攀枝花',0,36,'middle']]
  };
  const plates = ['all','all','baisha','gorge','park','old','all'];
  // Commemorative illustrations have no location meaning. They sit in the margins.
  const motifs = {
    all:[['soup',35,273,55,1,-6],['peak',32,216,56,2,2],['gorge',164,147,68,3,5],['snow',71,138,59,4,-7],['temple',261,231,72,5,4],['house',338,75,36,6,7]],
    baisha:[['soup',301,264,72,1,5],['peak',237,63,104,2,6],['oldtown',86,216,99,2,-6]],
    gorge:[['peak',293,205,79,2,4],['gorge',116,142,94,3,-7],['lake',249,101,83,3,3]],
    park:[['lake',85,67,85,3,-7],['snow',220,111,105,4,3],['yak',189,255,73,4,2]],
    old:[['snow',297,77,72,4,-4],['temple',101,230,94,5,-5],['gull',54,103,69,5,3]],
    return:[['temple',53,155,77,5,-4],['snow',245,51,83,4,4],['gull',195,123,85,5,-2],['gorge',85,253,78,3,-4]]
  };
  const planned = {all:[0,1,4,5,6,8,11,12],baisha:[2,3],gorge:[4,5,6,7],park:[6,7,8],old:[9,10],return:[5,6,9,10,11]};
  const label = ['川滇全程','去程','白沙一带','丽江至迪庆','普达措一带','香格里拉至攀枝花','返程'];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const url = k => (w.assetUrl || (s=>s))('assets/atlas/'+k+'.webp');
  const icon = (name,x,y,m,rot=0,cls='')=>`<image class="${cls}" x="${x-m/2}" y="${y-m*.42}" width="${m}" height="${m*.84}" transform="rotate(${rot} ${x} ${y})" href="${url(name)}" preserveAspectRatio="xMidYMid meet"/>`;
  let serial=0;
  class Atlas {
    constructor(el,opts={}) {
      this.el=el; this.id=++serial; this.opt=opts; this.day=-1; this.scene=null; this.frame=0;this.timer=0;
      this.book=el.querySelector('.map-stage');
      this.tabs=Array.from(el.querySelectorAll('[data-day]'));
      this.status=el.querySelector('.map-state');
      this.desc=el.querySelector('.map-desc');
      this.stop=el.querySelector('[data-run]');
      this.inset=el.querySelector('[data-inset]');
      this.click=e=>{
        let a=e.target.closest('[data-day],[data-run],[data-world],[data-inset]');
        if(!a)return;
        if(a.hasAttribute('data-inset')) {
          const plate=this.scene==='old'?'return':'old';
          this.cancel();this.display(5,plate,false);this.draw(plate,5,false);this.opt.selected?.(5);
        } else if (a.hasAttribute('data-run')) {
          if(this.animating||this.touring){this.finish();this.opt.selected?.(this.day);}
          else this.pick(this.day||1,true,false,!this.day);
        } else this.pick(a.hasAttribute('data-world')?0:+a.dataset.day,true);
      };
      this.el.addEventListener('click',this.click);
    }
    cancel(){
      cancelAnimationFrame(this.frame);clearTimeout(this.timer);
      this.animating=false;this.touring=false;
      if(this.stop)this.stop.setAttribute('aria-pressed','false');
    }
    finish(){this.pick(this.day<0?0:this.day,false,true)}
    release(){this.cancel();this.el.removeEventListener('click',this.click)}
    display(d,name,running) {
      this.tabs.forEach((b,i)=>{
        b.setAttribute('aria-pressed',i===d-1?'true':'false');
        b.classList.toggle('collected',d===0||i<d);
      });
      this.el.querySelector('[data-world]')?.setAttribute('aria-pressed',String(!d));
      if(this.stop){
        this.stop.querySelector('span').textContent=this.touring?'停在当天':running?'跳至终点':d?'重播当天':'播放全程';
        this.stop.setAttribute('aria-pressed',String(running||this.touring));
        this.stop.hidden=reduced.matches;
      }
      const t=w.TRIP.days[d-1];
      const title=d===5?(name==='old'?'古城与湖畔':'去攀枝花'):label[d];
      this.status.textContent=d?'12.'+String(t.date).padStart(2,'0')+'   /   '+title:label[0]+'   /   6 天 5 晚';
      if(this.inset) {
        this.inset.hidden=d!==5;
        this.inset.textContent=name==='old'?'看长途段 ↗':'看古城段 ↗';
        this.inset.setAttribute('aria-label',name==='old'?'查看从纳帕海到攀枝花的长途段':'放大查看古城、寺院和湖畔');
      }
      if(this.desc)this.desc.textContent=d===5?(name==='old'?'独克宗、松赞林寺、纳帕海。':'离开纳帕海，夜宿攀枝花。'):t?t.mapLine:'成都出发，经丽江、香格里拉和攀枝花回家。';
      this.opt.change?.(d);
    }
    draw(name,d,active) {
      const m=w.PLATES[name];
      let current=legs[d]||[];
      if(name==='return')current=[11];
      if(name==='old')current=[9,10];
      const shown=planned[name].filter(j=>m.legs[j]);
      const done=shown.filter(j=>!current.includes(j)&&(!d||j<current[0]));
      const next=shown.filter(j=>!done.includes(j)&&!current.includes(j));
      const paths=(ids,cls)=>ids.filter(j=>m.legs[j]).map(j=>`<path data-id="${j}" class="${cls}" d="${m.legs[j]}"/>`).join('');
      const labels=stopList[name].map(([k,s,dx,dy,align])=>{
        const [x,y]=m.p[k];return `<g class="map-pin"><circle cx="${x}" cy="${y}" r="4"/><text x="${x+dx}" y="${y+dy}" text-anchor="${align}">${s}</text></g>`;
      }).join('');
      const stickers=motifs[name].filter(([,x,y,width,n])=>!d||n<=d).map(([s,x,y,width,n,a])=>`<g class="sticker ${n===d&&active?'arrive':''}">${icon(s,x,y,width,a)}</g>`).join('');
      const seeds=stopList[name].map(([k,s])=>s);
      const car=`<g class="map-car" visibility="hidden"><image href="${url('es')}" x="-17" y="-10" width="34" height="20" preserveAspectRatio="xMidYMid meet"/></g>`;
      const old=this.book.querySelector('svg.plate');
      this.book.insertAdjacentHTML('beforeend',`<svg class="plate" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 318" role="img" aria-label="${label[d]}，${seeds.join('、')}。路线示意，北向上。">
        <rect width="360" height="318" fill="#ede4c9"/>
        <image width="360" height="318" opacity=".78" href="${url('plate-'+name)}"/>
        <path class="streams" d="${m.streams}"/><path class="lakes" d="${m.water}"/>
        <path class="fold" d="M120 0v318M240 0v318"/>
        <g class="compass" transform="translate(23 24)"><text text-anchor="middle" y="-5">N</text><path d="M0 0l5 16-5-4-5 4Z"/><path fill="#fff9e7" d="M0 3v8l3.5 3Z"/></g>
        <g class="roads">${paths(shown,'under')}${paths(next,'future')}${paths(done,'past')}${paths(current,'route')}</g>
        ${labels}${stickers}${car}
      </svg>`);
      const svg=this.book.lastElementChild;
      if(old){
        old.remove();
        if(!reduced.matches && this.scene!==name && active && svg.animate)svg.animate([{opacity:.48,transform:'scale(1.03)'},{opacity:1,transform:'none'}],{duration:310,easing:'ease-out'});
      }
      this.scene=name;
      const pen=svg.querySelector('.map-car');
      const ink=Array.from(svg.querySelectorAll('.route'));
      const lens=ink.map(s=>s.getTotalLength());
      if(!active){
        if(!d){
          for(const p of svg.querySelectorAll('.past')) if(Number(p.dataset.id)>=11)p.classList.add('home-line');
        }
        const k=({all:d===1?'bs':'cd',gorge:'garden',old:'gull',park:'park',baisha:'bs',return:'pz'})[name];
        const [x,y]=m.p[k];
        pen.setAttribute('transform',`translate(${x} ${y}) rotate(${d===1?172:d===6||!d?-39:0})`);
        pen.setAttribute('visibility','visible');
      }
      return {ink,lens,pen,stamps:svg.querySelectorAll('.arrive')};
    }
    pick(d,animate=true,quiet=false,trip=false) {
      this.cancel();
      this.day=d;
      const go=!!d&&animate&&!reduced.matches;
      const name=d===5&&!go?'return':plates[d];
      this.animating=go;this.touring=trip&&go;
      this.display(d,name,go);
      if(!quiet)this.opt.selected?.(d);
      if(!go){this.draw(name,d,false);return}
      const finish=()=>{
        this.animating=false;this.touring=trip&&d<6;this.display(d,this.scene,false);
        if(trip && d<6) this.timer=setTimeout(()=>this.pick(d+1,true,true,true),540);
      };
      const play=(plate,seconds,then)=>{
        const {ink,lens,pen,stamps}=this.draw(plate,d,true);
        const weights=lens.map(x=>Math.max(x,14)),total=weights.reduce((a,b)=>a+b,0);
        const begin=performance.now();
        let lastAngle;
        const frame=now=>{
          const t=Math.max(0,Math.min(1,(now-begin)/(seconds*1000)));
          let left=(t*t*(3-2*t))*total;
          let here=false;
          ink.forEach((p,j)=>{
            const len=lens[j],x=len*Math.min(1,Math.max(0,left/weights[j]));
            p.style.strokeDasharray=`${Math.max(.01,x)} ${len+1}`;
            if(!here && (left<=weights[j] || j===ink.length-1) && len>.05){
              const c=p.getPointAtLength(x),a=p.getPointAtLength(Math.max(0,x-6)),b=p.getPointAtLength(Math.min(len,x+6));
              let angle=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI;
              if(lastAngle!==undefined)angle=lastAngle+((angle-lastAngle+540)%360-180)*.32;
              lastAngle=angle;
              pen.setAttribute('visibility','visible');
              pen.setAttribute('transform',`translate(${c.x} ${c.y}) rotate(${angle})`);here=true;
            }
            left-=weights[j];
          });
          if(t>.52)stamps.forEach(s=>s.classList.add('stuck'));
          if(t<1)this.frame=requestAnimationFrame(frame);
          else then();
        };
        frame(begin);
      };
      if(d===5)play('old',1.87,()=>{this.timer=setTimeout(()=>{this.display(5,'return',true);play('return',1.55,finish)},560)});
      else play(name,([0,2.15,1.72,2.2,1.7,0,2.1])[d],finish);
    }
  }
  w.Atlas=Atlas;
})(window);
