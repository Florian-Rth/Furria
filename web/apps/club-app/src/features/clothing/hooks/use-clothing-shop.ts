import type { KkFilterOption } from '@furria/ui/filter-chip-entries';
import { useNavigate } from '@tanstack/react-router';
import { useClothingCatalogueQuery } from '../api';
import type { ClothingLoad } from '../clothing-load';
import { clothingLoadOf } from '../clothing-load';
import { CLOTHING_PATH } from '../clothing-paths';
import type { ClothingCatalogueArticle } from '../schemas';
import { ALL_FILTER, shopFilterOptionsOf, shownArticlesOf, shownFilterOf } from '../shop-view';

const NO_ARTICLES: readonly ClothingCatalogueArticle[] = [];

export interface ClothingShop {
  load: ClothingLoad;
  options: readonly KkFilterOption[];
  filter: string;
  selectFilter: (filter: string) => void;
  hasArticles: boolean;
  articles: readonly ClothingCatalogueArticle[];
}

export const useClothingShop = (requestedFilter: string | undefined): ClothingShop => {
  const navigate = useNavigate();
  const catalogue = useClothingCatalogueQuery();
  const all = catalogue.data?.articles ?? NO_ARTICLES;
  const options = shopFilterOptionsOf(all);
  const filter = shownFilterOf(requestedFilter, options);

  const selectFilter = (next: string): void => {
    void navigate({
      to: CLOTHING_PATH,
      search: next === ALL_FILTER ? {} : { filter: next },
      replace: true,
    });
  };

  return {
    load: clothingLoadOf(catalogue),
    options,
    filter,
    selectFilter,
    hasArticles: all.length > 0,
    articles: shownArticlesOf(all, filter),
  };
};
