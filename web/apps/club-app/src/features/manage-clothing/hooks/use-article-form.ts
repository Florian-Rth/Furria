import type { KkChoiceChip } from '@furria/ui/KkChoiceChips';
import type { KkSelectOption } from '@furria/ui/KkSelectField';
import type { KkToggleChip } from '@furria/ui/KkToggleChips';
import { useState } from 'react';
import { CATEGORY_LABELS } from '@/features/clothing/clothing-copy';
import type {
  ClothingArticleKind,
  ClothingCategory,
  ClothingSilhouette,
} from '@/features/clothing/clothing-enums';
import {
  ClothingArticleKindSchema,
  ClothingCategorySchema,
  ClothingSilhouetteSchema,
} from '@/features/clothing/clothing-enums';
import { useGroupsQuery } from '@/features/groups/api';
import { toWriteFailure } from '@/features/write/write-failure';
import {
  AUDIENCE_LABELS,
  GROUPS_INVALID,
  KIND_LABELS,
  NAME_INVALID,
  PRICE_INVALID,
  SILHOUETTE_LABELS,
} from '../clothing-hub-copy';
import { ARTICLE_NAME_MAX, ARTICLE_PRICE_MAX_CENTS } from '../limits';
import { centsOfEuroText, euroTextOf } from '../price-text';
import type { ClothingArticleFields } from '../requests';
import type { ClothingAudience, ManagedClothingArticle } from '../schemas';
import { ClothingAudienceSchema } from '../schemas';

export interface ArticleFormValues {
  name: string;
  kind: ClothingArticleKind;
  category: ClothingCategory;
  silhouette: ClothingSilhouette;
  price: string;
  isPersonalisable: boolean;
  audience: ClothingAudience;
  groupIds: readonly number[];
}

const BLANK: ArticleFormValues = {
  name: '',
  kind: 'sale',
  category: 'tops',
  silhouette: 'tShirt',
  price: '',
  isPersonalisable: false,
  audience: 'allMembers',
  groupIds: [],
};

const valuesOf = (article: ManagedClothingArticle | null): ArticleFormValues =>
  article === null
    ? BLANK
    : {
        name: article.name,
        kind: article.kind,
        category: article.category,
        silhouette: article.silhouette,
        price: euroTextOf(article.basePriceCents),
        isPersonalisable: article.isPersonalisable,
        audience: article.audience,
        groupIds: article.groups.map((group) => group.groupId),
      };

const KIND_CHOICES: readonly KkChoiceChip[] = ClothingArticleKindSchema.options.map((kind) => ({
  id: kind,
  label: KIND_LABELS[kind],
}));
const AUDIENCE_CHOICES: readonly KkChoiceChip[] = ClothingAudienceSchema.options.map(
  (audience) => ({ id: audience, label: AUDIENCE_LABELS[audience] }),
);
const CATEGORY_OPTIONS: readonly KkSelectOption[] = ClothingCategorySchema.options.map(
  (category) => ({ value: category, label: CATEGORY_LABELS[category] }),
);
const SILHOUETTE_OPTIONS: readonly KkSelectOption[] = ClothingSilhouetteSchema.options.map(
  (silhouette) => ({ value: silhouette, label: SILHOUETTE_LABELS[silhouette] }),
);

export interface ArticleFormErrors {
  name: string | undefined;
  price: string | undefined;
  groups: string | undefined;
}

export interface ArticleForm {
  values: ArticleFormValues;
  errors: ArticleFormErrors;
  kindChoices: readonly KkChoiceChip[];
  kindLocked: boolean;
  audienceChoices: readonly KkChoiceChip[];
  categoryOptions: readonly KkSelectOption[];
  silhouetteOptions: readonly KkSelectOption[];
  groupChips: readonly KkToggleChip[];
  selectedGroups: readonly string[];
  setName: (name: string) => void;
  chooseKind: (kind: string) => void;
  chooseCategory: (category: string) => void;
  chooseSilhouette: (silhouette: string) => void;
  setPrice: (price: string) => void;
  setPersonalisable: (on: boolean) => void;
  chooseAudience: (audience: string) => void;
  toggleGroup: (groupId: string) => void;
  rejection: string | null;
  dirty: boolean;
  canSave: boolean;
  saving: boolean;
  save: () => void;
}

interface ArticleFormOptions {
  article: ManagedClothingArticle | null;
  kindLocked: boolean;
  saving: boolean;
  send: (fields: ClothingArticleFields) => Promise<void>;
}

const errorsOf = (values: ArticleFormValues, shown: boolean): ArticleFormErrors => {
  const cents = centsOfEuroText(values.price);
  const name = values.name.trim();

  return {
    name: shown && (name === '' || name.length > ARTICLE_NAME_MAX) ? NAME_INVALID : undefined,
    price:
      shown && values.kind === 'sale' && (cents === null || cents > ARTICLE_PRICE_MAX_CENTS)
        ? PRICE_INVALID
        : undefined,
    groups:
      shown && values.audience === 'groups' && values.groupIds.length === 0
        ? GROUPS_INVALID
        : undefined,
  };
};

const fieldsOf = (values: ArticleFormValues): ClothingArticleFields | null => {
  const errors = errorsOf(values, true);

  if (errors.name !== undefined || errors.price !== undefined || errors.groups !== undefined) {
    return null;
  }

  return {
    name: values.name.trim(),
    kind: values.kind,
    category: values.category,
    silhouette: values.silhouette,
    basePriceCents: values.kind === 'loan' ? 0 : (centsOfEuroText(values.price) ?? 0),
    isPersonalisable: values.kind === 'loan' ? false : values.isPersonalisable,
    audience: values.audience,
    groupIds: values.audience === 'groups' ? values.groupIds : [],
  };
};

export const useArticleForm = ({
  article,
  kindLocked,
  saving,
  send,
}: ArticleFormOptions): ArticleForm => {
  const groupsQuery = useGroupsQuery();
  const [values, setValues] = useState<ArticleFormValues>(() => valuesOf(article));
  const [touched, setTouched] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [rejection, setRejection] = useState<string | null>(null);
  const update = (patch: Partial<ArticleFormValues>): void => {
    setValues((current) => ({ ...current, ...patch }));
    setDirty(true);
    setRejection(null);
  };
  const knownGroups = groupsQuery.data?.groups ?? [];
  const groupChips = [
    ...knownGroups.map((group) => ({ id: String(group.groupId), label: group.name })),
    ...(article?.groups ?? [])
      .filter((group) => !knownGroups.some((known) => known.groupId === group.groupId))
      .map((group) => ({ id: String(group.groupId), label: group.name })),
  ];
  const fields = fieldsOf(values);

  return {
    values,
    errors: errorsOf(values, touched),
    kindChoices: KIND_CHOICES.map((choice) => ({
      ...choice,
      disabled: kindLocked && choice.id !== values.kind,
    })),
    kindLocked,
    audienceChoices: AUDIENCE_CHOICES,
    categoryOptions: CATEGORY_OPTIONS,
    silhouetteOptions: SILHOUETTE_OPTIONS,
    groupChips,
    selectedGroups: values.groupIds.map(String),
    setName: (name) => {
      update({ name });
    },
    chooseKind: (kind) => {
      const parsed = ClothingArticleKindSchema.safeParse(kind);
      if (parsed.success && !kindLocked) {
        update({ kind: parsed.data });
      }
    },
    chooseCategory: (category) => {
      const parsed = ClothingCategorySchema.safeParse(category);
      if (parsed.success) {
        update({ category: parsed.data });
      }
    },
    chooseSilhouette: (silhouette) => {
      const parsed = ClothingSilhouetteSchema.safeParse(silhouette);
      if (parsed.success) {
        update({ silhouette: parsed.data });
      }
    },
    setPrice: (price) => {
      update({ price });
    },
    setPersonalisable: (isPersonalisable) => {
      update({ isPersonalisable });
    },
    chooseAudience: (audience) => {
      const parsed = ClothingAudienceSchema.safeParse(audience);
      if (parsed.success) {
        update({ audience: parsed.data });
      }
    },
    toggleGroup: (groupId) => {
      const id = Number(groupId);
      update({
        groupIds: values.groupIds.includes(id)
          ? values.groupIds.filter((known) => known !== id)
          : [...values.groupIds, id],
      });
    },
    rejection,
    dirty,
    canSave: !saving && (article === null || dirty),
    saving,
    save: () => {
      setTouched(true);
      if (fields === null) {
        return;
      }
      void send(fields).then(
        () => {
          setDirty(false);
        },
        (error: Error) => {
          setRejection(toWriteFailure(error, []).footer);
        },
      );
    },
  };
};
