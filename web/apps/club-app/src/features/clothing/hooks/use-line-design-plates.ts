import type { UseQueryResult } from '@tanstack/react-query';
import { useMyLineDesignQuery } from '../api';
import type { DesignPlate } from '../design-plates';
import { documentPlatesOf } from '../design-plates';
import type { ClothingDesignDocumentResponse } from '../design-schemas';
import type { MyClothingLineRef } from '../requests';

export interface LineDesignPlates {
  plates: readonly DesignPlate[];
  failed: boolean;
  retrying: boolean;
  retry: () => void;
}

const NO_PLATES: readonly DesignPlate[] = [];

export const linePlatesOf = (
  query: UseQueryResult<ClothingDesignDocumentResponse, Error>,
): LineDesignPlates => ({
  plates: query.data === undefined ? NO_PLATES : documentPlatesOf(query.data.design),
  failed: query.isError,
  retrying: query.isFetching,
  retry: () => {
    void query.refetch();
  },
});

export const useMyLineDesignPlates = (ref: MyClothingLineRef): LineDesignPlates =>
  linePlatesOf(useMyLineDesignQuery(ref));
