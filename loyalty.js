(() => {
  const pointsOutput = document.querySelector('[data-loyalty-points]');
  if (!pointsOutput) return;

  const storageKey = 'playz24-loyalty-preview-v1';
  const initialPoints = 50;
  const progressOutput = document.querySelector('[data-loyalty-progress]');
  const progressBar = document.querySelector('.loyalty-progress');
  const progressFill = document.querySelector('[data-loyalty-progress-fill]');
  const status = document.querySelector('[data-loyalty-status]');
  const claims = [...document.querySelectorAll('[data-reward-cost]')];
  let points = initialPoints;

  try {
    const storedPoints = localStorage.getItem(storageKey);
    const saved = Number(storedPoints);
    if (storedPoints !== null && Number.isSafeInteger(saved) && saved >= 0 && saved <= 10000) points = saved;
  } catch {
    // Keep the preview usable in browsers that block local storage.
  }

  const save = () => {
    try {
      localStorage.setItem(storageKey, String(points));
    } catch {
      // The preview still works for this page view when storage is unavailable.
    }
  };

  const render = () => {
    pointsOutput.textContent = String(points);
    const progress = Math.min(points, 100);
    progressOutput.textContent = String(progress);
    progressBar.setAttribute('aria-valuenow', String(progress));
    progressFill.style.width = `${progress}%`;
    claims.forEach((button) => {
      const cost = Number(button.dataset.rewardCost);
      button.disabled = points < cost;
      button.setAttribute('aria-disabled', String(button.disabled));
    });
  };

  document.querySelector('[data-loyalty-visit]')?.addEventListener('click', () => {
    points = Math.min(points + 25, 10000);
    save();
    render();
    status.textContent = 'Demo visit added. These points are only saved in this browser.';
  });

  document.querySelector('[data-loyalty-reset]')?.addEventListener('click', () => {
    points = initialPoints;
    save();
    render();
    status.textContent = 'Preview reset to 50 demo points.';
  });

  claims.forEach((button) => button.addEventListener('click', () => {
    const cost = Number(button.dataset.rewardCost);
    if (points < cost) return;
    points -= cost;
    save();
    render();
    status.textContent = 'Sample redemption recorded in this browser only. It is not valid at the cafe.';
  }));

  render();
})();
