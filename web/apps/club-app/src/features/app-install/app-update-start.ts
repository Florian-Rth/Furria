import { registerSW } from 'virtual:pwa-register';
import { checkForAppUpdate, connectAppUpdate } from './app-update-store';

const UPDATE_CHECK_MS = 60 * 60 * 1000;

const checkWhenBackInFront = (): void => {
  if (document.visibilityState === 'visible') {
    checkForAppUpdate();
  }
};

const checkRegularly = (registration: ServiceWorkerRegistration | undefined): void => {
  if (registration === undefined) {
    return;
  }
  connectAppUpdate(registration);
  window.setInterval(checkForAppUpdate, UPDATE_CHECK_MS);
  document.addEventListener('visibilitychange', checkWhenBackInFront);
};

export const startAppUpdates = (): void => {
  registerSW({
    onRegisteredSW: (_url, registration) => {
      checkRegularly(registration);
    },
  });
};
