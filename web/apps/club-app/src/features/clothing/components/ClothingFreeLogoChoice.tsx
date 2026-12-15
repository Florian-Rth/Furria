import { KkLogoPicker } from '@furria/ui/KkLogoPicker';
import type { FC } from 'react';
import type { FreeLogoChoice } from '../free-design-view';

interface ClothingFreeLogoChoiceProps {
  choice: FreeLogoChoice;
  onPick: (printLogoId: number) => void;
  onRemove: (printLogoId: number) => void;
}

export const ClothingFreeLogoChoice: FC<ClothingFreeLogoChoiceProps> = ({
  choice,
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
      selected={false}
      pendingLabel={choice.pendingLabel}
      remove={removal}
      onSelect={pick}
    />
  );
};
