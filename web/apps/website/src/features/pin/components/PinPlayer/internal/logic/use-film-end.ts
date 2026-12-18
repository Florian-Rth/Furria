import { useFilmPlayer } from './film-player-context';

export interface FilmEnd {
  shown: boolean;
  onReplay: () => void;
}

export const useFilmEnd = (): FilmEnd => {
  const { film, snapshot } = useFilmPlayer();
  return { shown: snapshot.atEnd, onReplay: film.restart };
};
