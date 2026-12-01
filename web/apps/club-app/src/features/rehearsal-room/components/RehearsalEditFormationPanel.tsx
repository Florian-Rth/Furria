import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import type { FC } from 'react';
import { FORMATION_RAIL_LABEL, FORMATION_TOOLS_LABEL, HOLDER, WAY } from '../edit-copy';
import { useFormationMenu } from '../hooks/use-formation-menu';
import { useFormationTools } from '../hooks/use-formation-tools';
import { useSpotHolders } from '../hooks/use-spot-holders';
import { RehearsalEditCopyPicker } from './RehearsalEditCopyPicker';
import { RehearsalEditFacingPicker } from './RehearsalEditFacingPicker';
import { RehearsalEditFormationCaption } from './RehearsalEditFormationCaption';
import { RehearsalEditHolders } from './RehearsalEditHolders';
import { RehearsalEditSelection } from './RehearsalEditSelection';
import { RehearsalEditShapesPicker } from './RehearsalEditShapesPicker';
import { RehearsalEditStills } from './RehearsalEditStills';
import { RehearsalEditWalkTile } from './RehearsalEditWalkTile';

export const RehearsalEditFormationPanel: FC = () => {
  const tools = useFormationTools();
  const menu = useFormationMenu();
  const holders = useSpotHolders();
  const copy = tools.copyLocked ? null : <RehearsalEditCopyPicker />;
  const facing = menu.facing === null ? null : <RehearsalEditFacingPicker />;
  const holder =
    holders === null ? null : (
      <KkRehearsalEditor.Section label={HOLDER}>
        <RehearsalEditHolders holders={holders} />
      </KkRehearsalEditor.Section>
    );

  return (
    <KkRehearsalEditor.Tools label={FORMATION_TOOLS_LABEL}>
      <RehearsalEditFormationCaption tools={tools} />
      <KkRehearsalEditor.Rail label={FORMATION_RAIL_LABEL}>
        <RehearsalEditStills stills={tools.stills} />
      </KkRehearsalEditor.Rail>
      <RehearsalEditSelection />
      <KkRehearsalEditor.Row>
        <RehearsalEditWalkTile walk={tools.walk} />
        <KkRehearsalEditor.Tile
          icon="way"
          text={WAY}
          disabled={tools.wayLocked}
          onPress={tools.openWay}
        />
      </KkRehearsalEditor.Row>
      <RehearsalEditShapesPicker />
      {copy}
      {facing}
      {holder}
    </KkRehearsalEditor.Tools>
  );
};
