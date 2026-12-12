(() => {
  const visual = document.getElementById('storyVisual');
  const canTilt = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!visual || !canTilt || reducedMotion) return;
  const frame = visual.querySelector('.story-photo-frame');
  if (!frame) return;
  let raf = 0;
  visual.addEventListener('pointermove', (event) => {
    const rect = visual.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - .5;
    const y = (event.clientY - rect.top) / rect.height - .5;
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      frame.style.transform = `rotateY(${(x * 5).toFixed(2)}deg) rotateX(${(-y * 4).toFixed(2)}deg) translateZ(16px)`;
    });
  });
  visual.addEventListener('pointerleave', () => {
    cancelAnimationFrame(raf);
    frame.style.transform = '';
  });
})();
