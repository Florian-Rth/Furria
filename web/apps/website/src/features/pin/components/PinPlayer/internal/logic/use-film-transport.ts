import { useFilmPlayer } from './film-player-context';

export interface FilmTransport {
  canBack: boolean;
  paused: boolean;
  ended: boolean;
  canPause: boolean;
  onBack: () => void;
  onPause: () => void;
}

export const useFilmTransport = (): FilmTransport => {
  const { film, snapshot } = useFilmPlayer();
  const paused = snapshot.mode === 'paused';
  return {
    canBack: snapshot.canBack,
    paused,
    ended: snapshot.mode === 'ended',
    canPause: snapshot.canPause,
    onBack: film.back,
    onPause: paused ? film.resume : film.pause,
  };
};
