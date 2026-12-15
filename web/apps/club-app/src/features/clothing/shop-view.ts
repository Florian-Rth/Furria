import type { KkFilterOption } from '@furria/ui/filter-chip-entries';
import { formatEuroCents } from '@/lib/money';
import { ALL_FILTER_LABEL, CATEGORY_LABELS, coloursLabel, forGroupLabel } from './clothing-copy';
import type { ClothingCategory } from './clothing-enums';
import { ClothingCategorySchema } from './clothing-enums';
import type { ClothingCatalogueArticle } from './schemas';

export const ALL_FILTER = 'all';
const GROUP_FILTER_PREFIX = 'group-';

const groupFilterOf = (groupId: number): string => `${GROUP_FILTER_PREFIX}${groupId}`;

export const shopFilterOptionsOf = (
  articles: readonly ClothingCatalogueArticle[],
): KkFilterOption[] => {
  const categories = ClothingCategorySchema.options.filter((category) =>
    articles.some((article) => article.category === category),
  );
  const groups = new Map(
    articles.flatMap((article) => article.forGroups).map((group) => [group.groupId, group.name]),
  );

  return [
    { id: ALL_FILTER, label: ALL_FILTER_LABEL },
    ...[...groups].map(([groupId, name]) => ({
      id: groupFilterOf(groupId),
      label: forGroupLabel(name),
    })),
    ...categories.map((category: ClothingCategory) => ({
      id: category,
      label: CATEGORY_LABELS[category],
    })),
  ];
};

export const shownFilterOf = (
  filter: string | undefined,
  options: readonly KkFilterOption[],
): string => (options.some((option) => option.id === filter) ? (filter ?? ALL_FILTER) : ALL_FILTER);

const matches = (article: ClothingCatalogueArticle, filter: string): boolean => {
  if (filter === ALL_FILTER) {
    return true;
  }
  if (filter.startsWith(GROUP_FILTER_PREFIX)) {
    return article.forGroups.some((group) => groupFilterOf(group.groupId) === filter);
  }

  return article.category === filter;
};

export const shownArticlesOf = (
  articles: readonly ClothingCatalogueArticle[],
  filter: string,
): ClothingCatalogueArticle[] => articles.filter((article) => matches(article, filter));

const FALLBACK_COLOUR = '#9AA0A8';

export interface ClothingCardView {
  colourHex: string;
  colourHexes: readonly string[];
  coloursLabel: string;
  price: string | null;
  groupsLabel: string | null;
  isLoan: boolean;
}

export const cardViewOf = (article: ClothingCatalogueArticle): ClothingCardView => ({
  colourHex: article.colours[0]?.colourHex ?? FALLBACK_COLOUR,
  colourHexes: article.colours.map((colour) => colour.colourHex),
  coloursLabel: coloursLabel(article.colours.length),
  price: article.kind === 'loan' ? null : formatEuroCents(article.fromPriceCents),
  groupsLabel:
    article.forGroups.length === 0
      ? null
      : forGroupLabel(article.forGroups.map((group) => group.name).join(', ')),
  isLoan: article.kind === 'loan',
});
