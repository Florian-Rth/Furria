let registration: ServiceWorkerRegistration | null = null;

const ignoreFailedCheck = (): void => undefined;

export const connectAppUpdate = (next: ServiceWorkerRegistration): void => {
  registration = next;
};

export const checkForAppUpdate = (): void => {
  void registration?.update().catch(ignoreFailedCheck);
};
