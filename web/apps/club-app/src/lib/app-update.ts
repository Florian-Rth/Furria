const ignoreFailedCheck = (): void => undefined;

const updateRegisteredWorker = async (): Promise<void> => {
  const registration = await navigator.serviceWorker.getRegistration();
  await registration?.update();
};

export const checkForAppUpdate = (): void => {
  if ('serviceWorker' in navigator) {
    void updateRegisteredWorker().catch(ignoreFailedCheck);
  }
};
