import type { FC } from 'react';
import type { PinFilmSnapshot } from '../engine/film/film-store';
import type { PinFilmFacet } from '../engine/pin-engine';
import { PIN_SPECS, PIN_SPECS_EYEBROW } from '../pin-content';
import { PinEndSpecs } from './PinEndSpecs';
import { PinExperience } from './PinExperience/PinExperience';
import { PinPlayer } from './PinPlayer/PinPlayer';

interface PinFilmChromeProps {
  film: PinFilmFacet;
  snapshot: PinFilmSnapshot;
  revealed: boolean;
  exploring: boolean;
  stills?: boolean;
}

export const PinFilmChrome: FC<PinFilmChromeProps> = ({
  film,
  snapshot,
  revealed,
  exploring,
  stills = false,
}) => (
  <PinPlayer film={film} snapshot={snapshot} revealed={revealed} exploring={exploring}>
    <PinPlayer.Top>
      <PinPlayer.Progress />
      <PinPlayer.TopRow end={<PinPlayer.ChapterButton />} />
    </PinPlayer.Top>
    <PinPlayer.EndCard
      replay={!stills}
      specs={<PinEndSpecs eyebrow={PIN_SPECS_EYEBROW} specs={PIN_SPECS} />}
      home={<PinExperience.HomeLink />}
    />
    <PinPlayer.Dock>
      <PinPlayer.HelperSlot>
        <PinPlayer.HelperLine />
      </PinPlayer.HelperSlot>
      <PinPlayer.Controls start={<PinPlayer.BackButton />} end={<PinPlayer.PauseButton />}>
        <PinPlayer.ActionPill />
      </PinPlayer.Controls>
    </PinPlayer.Dock>
    <PinPlayer.LiveRegion />
    <PinPlayer.PauseSheet />
    <PinPlayer.ChapterSheet />
  </PinPlayer>
);
