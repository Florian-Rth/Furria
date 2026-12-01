const COUNT_SNAP_KEY = 'furria.editor.count-snap';
const COUNT_SNAP_ON = 'on';
const CHANGE_EVENT = 'furria:count-snap';

export const readCountSnap = (): boolean => {
  try {
    return window.localStorage.getItem(COUNT_SNAP_KEY) === COUNT_SNAP_ON;
  } catch {
    return false;
  }
};

export const storeCountSnap = (isOn: boolean): void => {
  try {
    if (isOn) {
      window.localStorage.setItem(COUNT_SNAP_KEY, COUNT_SNAP_ON);
    } else {
      window.localStorage.removeItem(COUNT_SNAP_KEY);
    }
  } catch {}
  window.dispatchEvent(new Event(CHANGE_EVENT));
};

export const subscribeToCountSnap = (onChange: () => void): (() => void) => {
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener('storage', onChange);

  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener('storage', onChange);
  };
};
