import { KkFilterChips } from '@furria/ui/KkFilterChips';
import { KkPanel } from '@furria/ui/KkPanel';
import { KkSelectField } from '@furria/ui/KkSelectField';
import { KkSkeletonRow } from '@furria/ui/KkSkeletonRow';
import { KkText } from '@furria/ui/KkText';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { LOAN_FLAG_LABEL, LOANS_GROUP_LABEL, NO_LOANS } from '../clothing-hub-copy';
import { CLOTHING_HUB_SPOTS } from '../clothing-hub-help-copy';
import { useLoansTab } from '../hooks/use-loans-tab';
import { ClothingLoadFailure } from './ClothingLoadFailure';
import { ClothingLoanRow } from './ClothingLoanRow';
import { ClothingMoreButton } from './ClothingMoreButton';

const SKELETON_ROWS = 6;

export const ClothingLoansTab: FC = () => {
  const tab = useLoansTab();
  const more = tab.hasMore ? (
    <ClothingMoreButton loading={tab.loadingMore} onMore={tab.loadMore} />
  ) : null;
  const rows = (tab.loans ?? []).map((loan) => (
    <ClothingLoanRow key={loan.clothingLoanId} loan={loan} />
  ));
  const failure =
    tab.error === null ? null : (
      <ClothingLoadFailure error={tab.error} retrying={tab.retrying} onRetry={tab.retry} />
    );
  const loading =
    tab.loans === null && tab.error === null ? (
      <KkSkeletonRow count={SKELETON_ROWS} shape="select" />
    ) : null;
  const empty =
    tab.loans?.length === 0 ? (
      <KkText variant="body2" tone="secondary">
        {NO_LOANS}
      </KkText>
    ) : null;
  const list = rows.length === 0 ? null : <KkPanel variant="block">{rows}</KkPanel>;

  return (
    <Stack sx={{ gap: 2, minWidth: 0 }}>
      <Stack sx={{ gap: 1.5, minWidth: 0 }} data-kk-landing={CLOTHING_HUB_SPOTS.loanFilters}>
        <KkFilterChips
          label={LOAN_FLAG_LABEL}
          options={tab.flagOptions}
          value={tab.flagValue}
          onChange={tab.chooseFlag}
        />
        <KkSelectField
          name="loan-group"
          label={LOANS_GROUP_LABEL}
          value={tab.groupValue}
          options={tab.groupOptions}
          onChange={tab.chooseGroup}
        />
      </Stack>
      {loading}
      {failure}
      {empty}
      {list}
      {more}
    </Stack>
  );
};
