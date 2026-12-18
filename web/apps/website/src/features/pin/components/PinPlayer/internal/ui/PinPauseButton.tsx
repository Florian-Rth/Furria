import PauseIcon from '@mui/icons-material/Pause';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import type { FC } from 'react';
import { PIN_ACTION_LABELS, PIN_PLAYER_COPY } from '../../../../pin-player-copy';
import { useFilmTransport } from '../logic/use-film-transport';
import { PinRoundButton } from './PinRoundButton';

export const PinPauseButton: FC = () => {
  const { paused, ended, canPause, onPause } = useFilmTransport();
  const icon = paused ? <PlayArrowIcon /> : <PauseIcon />;
  const label = paused ? PIN_ACTION_LABELS.resume : PIN_PLAYER_COPY.pause;
  const disabled = !canPause;

  return (
    <PinRoundButton
      icon={icon}
      label={label}
      disabled={disabled}
      hidden={ended}
      onClick={onPause}
    />
  );
};
