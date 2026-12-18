import { KkPanel } from '@furria/ui/KkPanel';
import { KkPanelSection } from '@furria/ui/KkPanelSection';
import { KkSinceRow } from '@furria/ui/KkSinceRow';
import { Link } from '@tanstack/react-router';
import type { FC } from 'react';
import { usePermissions } from '@/features/session/hooks/use-permissions';
import { PERMISSION_KEYS } from '@/lib/api/schemas';
import { formatIsoDay } from '@/lib/membership-labels';
import { toLoanTitle } from '../person-loans';
import type { PersonClothingLoan } from '../schemas';

const TITLE = 'Leihgaben';
const SINCE_LABEL = 'seit';
const LOANS_PATH = '/manage/clothing/loans';

interface PersonLoansPanelProps {
  loans: readonly PersonClothingLoan[];
}

export const PersonLoansPanel: FC<PersonLoansPanelProps> = ({ loans }) => {
  const { has } = usePermissions();
  const linkProps = has(PERMISSION_KEYS.clothingManage) ? { component: Link, to: LOANS_PATH } : {};

  const rows = loans.map((loan) => (
    <KkSinceRow
      key={loan.clothingLoanId}
      icon="wardrobe"
      title={toLoanTitle(loan)}
      sinceLabel={SINCE_LABEL}
      sinceValue={formatIsoDay(loan.sinceOn)}
      {...linkProps}
    />
  ));

  return (
    <KkPanelSection title={TITLE}>
      <KkPanel>{rows}</KkPanel>
    </KkPanelSection>
  );
};
