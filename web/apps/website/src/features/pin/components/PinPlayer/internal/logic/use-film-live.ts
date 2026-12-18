import { stopTextOf } from '../../../../pin-live-text';
import { useFilmPlayer } from './film-player-context';
import { filmHelperOf } from './use-film-helper';
import { useFinePointer } from './use-fine-pointer';

export const useFilmLive = (): string => {
  const { snapshot } = useFilmPlayer();
  const finePointer = useFinePointer();
  if (snapshot.mode === 'stopped' && snapshot.section !== null && snapshot.stopP !== null) {
    const stopText = stopTextOf(snapshot.section, snapshot.stopP);
    if (snapshot.stopKind !== 'gate') {
      return stopText;
    }
    const { text, sub } = filmHelperOf(snapshot, finePointer ? 'mouse' : 'touch');
    return [stopText, text, sub].filter((part) => part !== '').join(' ');
  }
  return '';
};
