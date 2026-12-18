import { KkLogoPicker } from '@furria/ui/KkLogoPicker';
import type { FC } from 'react';
import { designLogoChoiceOf } from '@/features/clothing/design-garment';
import type { PrintLogo } from '@/features/print-logos/schemas';

const READABLE = { unreadable: new Set<number>(), hasVectorFoil: true } as const;

interface ClothingTemplateLogoChoiceProps {
  logo: PrintLogo;
  selected: boolean;
  onPick: (printLogoId: number) => void;
}

export const ClothingTemplateLogoChoice: FC<ClothingTemplateLogoChoiceProps> = ({
  logo,
  selected,
  onPick,
}) => {
  const choice = designLogoChoiceOf(logo, READABLE);
  const pick = (): void => {
    onPick(logo.printLogoId);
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
