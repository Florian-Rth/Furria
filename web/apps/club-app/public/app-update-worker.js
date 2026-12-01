(() => {
  let replacesWorker = false;

  const reloadWindow = (client) =>
    typeof client.navigate === 'function' ? client.navigate(client.url).catch(() => null) : null;

  const reloadWindows = async () => {
    const windows = await self.clients.matchAll({ type: 'window' });
    await Promise.all(windows.map(reloadWindow));
  };

  self.addEventListener('install', () => {
    replacesWorker = self.registration.active !== null;
  });

  self.addEventListener('activate', (event) => {
    if (replacesWorker) {
      event.waitUntil(self.clients.claim().then(reloadWindows));
    }
  });
})();
