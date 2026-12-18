import { readInstallTarget } from '@/features/app-install/install-environment';
import { saveRouteOf } from '@/features/gallery/download/media-download';

const REVOKE_AFTER_MS = 60_000;
const BLOCKED_SHARE = 'NotAllowedError';
const CANCELLED_SHARE = 'AbortError';

export type PlotSaveOutcome = 'saved' | 'needsTap';

const sharesFile = (file: File): boolean => {
  if (typeof navigator.canShare !== 'function') {
    return false;
  }
  try {
    return navigator.canShare({ files: [file] });
  } catch {
    return false;
  }
};

const downloadAnchor = (file: File): void => {
  const url = URL.createObjectURL(file);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = file.name;
  anchor.rel = 'noopener';
  anchor.click();
  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, REVOKE_AFTER_MS);
};

export const sharePlotFile = async (file: File): Promise<PlotSaveOutcome> => {
  try {
    await navigator.share({ files: [file], title: file.name });
    return 'saved';
  } catch (error) {
    const reason = error instanceof Error ? error.name : null;
    if (reason === BLOCKED_SHARE) {
      return 'needsTap';
    }
    if (reason !== CANCELLED_SHARE) {
      downloadAnchor(file);
    }
    return 'saved';
  }
};

export const savePlotFile = (file: File): Promise<PlotSaveOutcome> => {
  const route = saveRouteOf({ system: readInstallTarget().system, sharesFile: sharesFile(file) });
  if (route === 'share') {
    return sharePlotFile(file);
  }
  downloadAnchor(file);

  return Promise.resolve('saved');
};
