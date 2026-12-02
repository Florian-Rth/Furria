(() => {
  const workers = navigator.serviceWorker;
  if (workers === undefined) {
    return;
  }

  const CHECK_EVERY_MS = 60 * 60 * 1000;
  let controlledBefore = workers.controller !== null;
  let reloading = false;

  const checkForUpdate = () => {
    workers
      .getRegistration()
      .then((registration) => registration?.update())
      .catch(() => null);
  };

  const checkWhenVisible = () => {
    if (document.visibilityState === 'visible') {
      checkForUpdate();
    }
  };

  const reload = () => {
    if (reloading) {
      return;
    }
    reloading = true;
    window.location.reload();
  };

  const reloadOnceActivated = (worker) => {
    if (worker.state === 'activated') {
      reload();
      return;
    }
    worker.addEventListener('statechange', () => {
      if (worker.state === 'activated') {
        reload();
      }
    });
  };

  const reloadIntoNewBuild = () => {
    if (!controlledBefore) {
      controlledBefore = true;
      return;
    }
    if (workers.controller !== null) {
      reloadOnceActivated(workers.controller);
    }
  };

  workers.addEventListener('controllerchange', reloadIntoNewBuild);
  document.addEventListener('visibilitychange', checkWhenVisible);
  window.addEventListener('online', checkForUpdate);
  window.addEventListener('vite:preloadError', checkForUpdate);
  window.setInterval(checkForUpdate, CHECK_EVERY_MS);
  checkForUpdate();
})();
