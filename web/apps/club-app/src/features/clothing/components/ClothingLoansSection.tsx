import { KkMeta } from '@furria/ui/KkMeta';
import { KkPanel } from '@furria/ui/KkPanel';
import { KkPanelSection } from '@furria/ui/KkPanelSection';
import type { FC } from 'react';
import { LOANS_SECTION_TITLE, NO_LOANS_TEXT } from '../clothing-copy';
import type { MyClothingLoan } from '../schemas';
import { ClothingLoanLine } from './ClothingLoanLine';

interface ClothingLoansSectionProps {
  loans: readonly MyClothingLoan[];
}

export const ClothingLoansSection: FC<ClothingLoansSectionProps> = ({ loans }) => {
  const lines = loans.map((loan) => <ClothingLoanLine key={loan.clothingLoanId} loan={loan} />);
  const content = loans.length === 0 ? <KkMeta>{NO_LOANS_TEXT}</KkMeta> : lines;

  return (
    <KkPanelSection title={LOANS_SECTION_TITLE}>
      <KkPanel variant="list">{content}</KkPanel>
    </KkPanelSection>
  );
};
