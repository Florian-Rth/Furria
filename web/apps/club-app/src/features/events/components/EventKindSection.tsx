import { KkFormSection } from '@furria/ui/KkFormSection';
import { KkSelectField } from '@furria/ui/KkSelectField';
import { KkSwitchRow } from '@furria/ui/KkSwitchRow';
import type { FC } from 'react';
import { NOTIFY_LABEL } from '@/features/calendar/calendar-labels';
import { EVENING_KIND_HINTS, EVENING_KIND_OPTIONS } from '../event-board-copy';
import { EVENT_EDITOR_HELP_SPOTS } from '../event-editor-help-copy';
import { useClubNotifyReachLine } from '../hooks/use-club-notify-reach-line';
import type { EventEditorControl } from '../hooks/use-event-editor';

const SECTION_TITLE = 'Art';
const KIND_LABEL = 'Art';

interface EventKindSectionProps {
  control: EventEditorControl;
}

export const EventKindSection: FC<EventKindSectionProps> = ({ control }) => {
  const notify = control.notify;
  const reachLine = useClubNotifyReachLine(notify !== null);
  const notifySwitch =
    notify === null ? null : (
      <KkSwitchRow
        label={NOTIFY_LABEL}
        description={reachLine}
        checked={notify.checked}
        onChange={notify.set}
        stateChip={false}
        disabled={control.isSaving}
      />
    );

  return (
    <KkFormSection title={SECTION_TITLE} landing={EVENT_EDITOR_HELP_SPOTS.kind}>
      <KkSelectField
        name="kind"
        label={KIND_LABEL}
        required
        value={control.kind}
        options={EVENING_KIND_OPTIONS}
        onChange={control.setKind}
        presentation="choices"
        hint={EVENING_KIND_HINTS[control.kind]}
      />
      {notifySwitch}
    </KkFormSection>
  );
};
