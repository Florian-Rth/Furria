import { KkRehearsalSettingsGroup } from './internal/layout/KkRehearsalSettingsGroup';
import { KkRehearsalSettingsHead } from './internal/layout/KkRehearsalSettingsHead';
import { KkRehearsalSettingsRoot } from './internal/layout/KkRehearsalSettingsRoot';
import { KkRehearsalSettingsSeat } from './internal/layout/KkRehearsalSettingsSeat';
import { KkRehearsalSettingsField } from './internal/ui/KkRehearsalSettingsField';
import { KkRehearsalSettingsHeadAction } from './internal/ui/KkRehearsalSettingsHeadAction';
import { KkRehearsalSettingsSeatButton } from './internal/ui/KkRehearsalSettingsSeatButton';
import { KkRehearsalSettingsSeatLabel } from './internal/ui/KkRehearsalSettingsSeatLabel';
import { KkRehearsalSettingsSwap } from './internal/ui/KkRehearsalSettingsSwap';
import { KkRehearsalSettingsTitle } from './internal/ui/KkRehearsalSettingsTitle';

export type { SeatTone as KkRehearsalSettingsSeatTone } from './internal/ui/KkRehearsalSettingsSeatLabel';

export const KkRehearsalSettings = Object.assign(KkRehearsalSettingsRoot, {
  Head: KkRehearsalSettingsHead,
  Title: KkRehearsalSettingsTitle,
  HeadAction: KkRehearsalSettingsHeadAction,
  Group: KkRehearsalSettingsGroup,
  Field: KkRehearsalSettingsField,
  Seat: KkRehearsalSettingsSeat,
  SeatButton: KkRehearsalSettingsSeatButton,
  SeatLabel: KkRehearsalSettingsSeatLabel,
  Swap: KkRehearsalSettingsSwap,
});
