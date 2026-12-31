// Lays a few paper things beside a page made for one kind of reader. Wide screens only; reader/scene.js draws them.
(function () {
  var me = document.currentScript, scene = me.dataset.scene, box = null, wide = matchMedia('(min-width: 1360px)');
  function size() { if (box) box.style.setProperty('--u', Math.max(.6, Math.min(1.1, ((innerWidth - 1076) / 2 + 24) / 235)) + 'px') }
  function lay() {
    if (!wide.matches) { if (box) { Scene.stop(); box.remove(); box = null } return }
    if (box) return size(); box = document.createElement('div'); box.className = 'beside'; document.body.append(box); Scene.set(scene, box, 'reader/'); size();
  }
  wide.addEventListener('change', lay); addEventListener('resize', size); if (document.readyState === 'complete') lay(); else addEventListener('load', lay);
})();
