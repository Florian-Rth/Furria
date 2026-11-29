import { KkRehearsalSettingsGroup } from './internal/layout/KkRehearsalSettingsGroup';
import { KkRehearsalSettingsHead } from './internal/layout/KkRehearsalSettingsHead';
import { KkRehearsalSettingsRoot } from './internal/layout/KkRehearsalSettingsRoot';
import { KkRehearsalSettingsSeat } from './internal/layout/KkRehearsalSettingsSeat';
import { KkRehearsalSettingsArchive } from './internal/ui/KkRehearsalSettingsArchive';
import { KkRehearsalSettingsEdit } from './internal/ui/KkRehearsalSettingsEdit';
import { KkRehearsalSettingsField } from './internal/ui/KkRehearsalSettingsField';
import { KkRehearsalSettingsFieldButton } from './internal/ui/KkRehearsalSettingsFieldButton';
import { KkRehearsalSettingsHeadAction } from './internal/ui/KkRehearsalSettingsHeadAction';
import { KkRehearsalSettingsRestore } from './internal/ui/KkRehearsalSettingsRestore';
import { KkRehearsalSettingsSeatLabel } from './internal/ui/KkRehearsalSettingsSeatLabel';
import { KkRehearsalSettingsSeatMark } from './internal/ui/KkRehearsalSettingsSeatMark';
import { KkRehearsalSettingsSwap } from './internal/ui/KkRehearsalSettingsSwap';
import { KkRehearsalSettingsTitle } from './internal/ui/KkRehearsalSettingsTitle';

export type { SeatTone as KkRehearsalSettingsSeatTone } from './internal/ui/KkRehearsalSettingsSeatLabel';

export const KkRehearsalSettings = Object.assign(KkRehearsalSettingsRoot, {
  Head: KkRehearsalSettingsHead,
  Title: KkRehearsalSettingsTitle,
  HeadAction: KkRehearsalSettingsHeadAction,
  Group: KkRehearsalSettingsGroup,
  Field: KkRehearsalSettingsField,
  FieldButton: KkRehearsalSettingsFieldButton,
  Seat: KkRehearsalSettingsSeat,
  SeatMark: KkRehearsalSettingsSeatMark,
  SeatLabel: KkRehearsalSettingsSeatLabel,
  Edit: KkRehearsalSettingsEdit,
  Swap: KkRehearsalSettingsSwap,
  Archive: KkRehearsalSettingsArchive,
  Restore: KkRehearsalSettingsRestore,
});
