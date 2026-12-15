(() => {
  const root = document.documentElement;
  const photo = document.querySelector('[data-moment="picture-develops"]');
  const ready = () => {
    document.querySelector('.hero').classList.add('is-entered');
    root.classList.add('m-enter-done');
  };
  // file: viewers may block ES modules. All navigation, scrubbing and playback work without them.
  if (location.protocol === 'file:') {
    ready();
    return;
  }
  import('./assets/motion/motion.js').catch(ready);
  if (!photo) return;
  Promise.all([import('./assets/moments/lib.js'),import('./assets/moments/picture-develops/moment.js')])
    .then(([lib,{default:develop}]) => {
      photo.__moment = develop(photo,{look:'film',duration:1400},lib);
      photo.dataset.momentMounted = '1';
      root.dataset.momentsReady = '1';
    })
    .catch(() => photo.classList.add('mo-safe'));
})();
