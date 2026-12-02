import { registerSW } from 'virtual:pwa-register';

export const startAppUpdates = (): void => {
  registerSW();
};
