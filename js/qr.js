/**
 * QR 오버레이: Q 키로 화면 가운데에 크게 띄우고, Q / Esc / 클릭으로 닫는다.
 */
(() => {
  const ov = document.getElementById('qrOverlay');
  if (!ov) return;
  const toggle = (show = ov.hidden) => { ov.hidden = !show; };
  document.addEventListener('keydown', (e) => {
    if (e.key === 'q' || e.key === 'Q') { e.stopImmediatePropagation(); toggle(); }
    else if (e.key === 'Escape' && !ov.hidden) toggle(false);
  }, true);
  ov.addEventListener('click', () => toggle(false));
  window.QR = { toggle };
})();
