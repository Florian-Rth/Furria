import { KkLogoPicker } from '@furria/ui/KkLogoPicker';
import type { FC } from 'react';
import type { TemplateLogoChoice } from '../hooks/use-clothing-template-page';

interface ClothingLogoChoiceProps {
  choice: TemplateLogoChoice;
  selected: boolean;
  onPick: (printLogoId: number) => void;
  onRemove: (printLogoId: number) => void;
}

export const ClothingLogoChoice: FC<ClothingLogoChoiceProps> = ({
  choice,
  selected,
  onPick,
  onRemove,
}) => {
  const pick = (): void => {
    onPick(choice.printLogoId);
  };
  const remove = (): void => {
    onRemove(choice.printLogoId);
  };
  const removal =
    choice.removeLabel === null ? null : { label: choice.removeLabel, onRemove: remove };

  return (
    <KkLogoPicker.Logo
      label={choice.label}
      image={choice.image}
      selected={selected}
      pendingLabel={choice.pendingLabel}
      remove={removal}
      onSelect={pick}
    />
  );
};
