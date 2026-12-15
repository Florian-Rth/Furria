import { KkLogoPicker } from '@furria/ui/KkLogoPicker';
import type { FC } from 'react';
import type { TemplateLogoChoice } from '../hooks/use-clothing-template-page';

interface ClothingLogoChoiceProps {
  choice: TemplateLogoChoice;
  selected: boolean;
  onPick: (printLogoId: number) => void;
}

export const ClothingLogoChoice: FC<ClothingLogoChoiceProps> = ({ choice, selected, onPick }) => {
  const pick = (): void => {
    onPick(choice.printLogoId);
  };

  return (
    <KkLogoPicker.Logo
      label={choice.label}
      image={choice.image}
      selected={selected}
      pendingLabel={choice.pendingLabel}
      onSelect={pick}
    />
  );
};
