import { ActStudioFilm } from '@furria/studio/ActStudioFilm';
import { ActStudioVideoLayer } from '@furria/studio/ActStudioVideoLayer';
import { ActStudioVideoPanel } from '@furria/studio/ActStudioVideoPanel';
import { MusicReadoutLive } from '@furria/studio/MusicReadoutLive';
import { StepCardsTransport } from '@furria/studio/StepCardsTransport';
import { StudioSaveButton } from '@furria/studio/StudioSaveButton';
import {
  MUSIC_PAGE_LIST,
  MUSIC_PAGE_VIDEO,
  STEP_CARDS_HISTORY,
  STEP_CARDS_REDO,
  STEP_CARDS_UNDO,
} from '@furria/studio/step-cards-copy';
import { scrubKeyActionsOf } from '@furria/studio/studio-key-actions';
import type { StudioScreen } from '@furria/studio/studio-screen';
import { useActStudioTakes } from '@furria/studio/use-act-studio-takes';
import { useStudioKeys } from '@furria/studio/use-studio-keys';
import { KkLaneBar } from '@furria/ui/KkLaneBar';
import { KkLaneButton } from '@furria/ui/KkLaneButton';
import { KkLaneDesk } from '@furria/ui/KkLaneDesk';
import { KkLanePhone } from '@furria/ui/KkLanePhone';
import type { FC } from 'react';

interface ActMusicViewProps {
  screen: StudioScreen;
}

export const ActMusicView: FC<ActMusicViewProps> = ({ screen }) => {
  const takes = useActStudioTakes(screen);
  const { history } = screen;
  useStudioKeys(scrubKeyActionsOf(screen, null), true);
  const undoLocked = !history.canUndo;
  const redoLocked = !history.canRedo;
  const readout = <MusicReadoutLive player={screen.playback.player} />;

  return (
    <KkLanePhone label={MUSIC_PAGE_VIDEO}>
      <KkLanePhone.Area area="head">
        <KkLaneBar label={MUSIC_PAGE_VIDEO}>
          <KkLaneBar.Group label={STEP_CARDS_HISTORY} grow>
            <KkLaneButton
              text={STEP_CARDS_UNDO}
              glyph="undo"
              textShown={false}
              disabled={undoLocked}
              onPress={history.undo}
            />
            <KkLaneButton
              text={STEP_CARDS_REDO}
              glyph="redo"
              textShown={false}
              disabled={redoLocked}
              onPress={history.redo}
            />
            <StudioSaveButton history={history} textShown={false} />
          </KkLaneBar.Group>
        </KkLaneBar>
      </KkLanePhone.Area>
      <KkLanePhone.Area area="cards">
        <KkLanePhone.Split kind="film">
          <KkLanePhone.Work>
            <ActStudioFilm screen={screen} takes={takes} />
            <ActStudioVideoLayer screen={screen} takes={takes} />
          </KkLanePhone.Work>
          <KkLaneDesk.Panel label={MUSIC_PAGE_LIST}>
            <ActStudioVideoPanel screen={screen} takes={takes} />
          </KkLaneDesk.Panel>
        </KkLanePhone.Split>
      </KkLanePhone.Area>
      <KkLanePhone.Area area="transport">
        <StepCardsTransport screen={screen} readout={readout} />
      </KkLanePhone.Area>
    </KkLanePhone>
  );
};
