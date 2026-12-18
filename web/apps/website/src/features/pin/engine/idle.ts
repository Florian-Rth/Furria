export interface IdleHandle {
  cancel: () => void;
}

export const onIdle = (run: () => void): IdleHandle => {
  if (typeof window.requestIdleCallback === 'function') {
    const handle = window.requestIdleCallback(run, { timeout: 400 });
    return { cancel: () => window.cancelIdleCallback(handle) };
  }
  const handle = window.setTimeout(run, 0);
  return { cancel: () => window.clearTimeout(handle) };
};
