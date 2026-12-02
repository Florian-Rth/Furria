(() => {
  let replacesWorker = false;

  const reloadWindow = (client) => {
    if (typeof client.navigate === 'function') {
      client.navigate(client.url).catch(() => null);
    }
  };

  const reloadWindows = (windows) => {
    windows.forEach(reloadWindow);
  };

  self.addEventListener('install', () => {
    replacesWorker = self.registration.active !== null;
  });

  self.addEventListener('activate', (event) => {
    if (replacesWorker) {
      event.waitUntil(
        self.clients
          .claim()
          .then(() => self.clients.matchAll({ type: 'window' }))
          .then(reloadWindows),
      );
    }
  });
})();
