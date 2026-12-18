import type { FC } from 'react';
import { useClothingHubContext } from '../clothing-hub-context';
import { useClothingSettingsQuery } from '../print-api';
import { RATE_TITLE } from '../print-copy';
import { ClothingPaneFrame } from './ClothingPaneFrame';
import { ClothingPaneLoad } from './ClothingPaneLoad';
import { ClothingPrintRateForm } from './ClothingPrintRateForm';

export const ClothingPrintRatePane: FC = () => {
  const hub = useClothingHubContext();
  const query = useClothingSettingsQuery(hub.allowed);
  const retry = (): void => {
    void query.refetch();
  };
  const body =
    query.data === undefined ? (
      <ClothingPaneLoad error={query.error} retrying={query.isFetching} onRetry={retry} />
    ) : (
      <ClothingPrintRateForm
        key={query.data.printRateCentsPerCm}
        heldCents={query.data.printRateCentsPerCm}
      />
    );

  return (
    <ClothingPaneFrame icon="ruler" title={RATE_TITLE}>
      {body}
    </ClothingPaneFrame>
  );
};
