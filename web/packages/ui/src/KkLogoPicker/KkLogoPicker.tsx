import { KkLogoPickerRoot } from './internal/layout/KkLogoPickerRoot';
import { KkLogoPickerAdd } from './internal/ui/KkLogoPickerAdd';
import { KkLogoPickerLogo } from './internal/ui/KkLogoPickerLogo';

export const KkLogoPicker = Object.assign(KkLogoPickerRoot, {
  Logo: KkLogoPickerLogo,
  Add: KkLogoPickerAdd,
});
