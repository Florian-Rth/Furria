import type { KkChoiceChip } from '@furria/ui/KkChoiceChips';
import type { KkSelectOption } from '@furria/ui/KkSelectField';
import { useState } from 'react';
import { newRequestKey } from '@/features/clothing/request-key';
import { dayKeyOf } from '@/features/manage-beer-list/beer-time';
import { toWriteFailure } from '@/features/write/write-failure';
import type { PersonRef } from '@/lib/api/schemas';
import {
  useClothingLoanRecord,
  useManagedClothingArticleQuery,
  useManagedClothingArticlesQuery,
} from '../api';
import { useClothingHubContext } from '../clothing-hub-context';
import { variantLineOf } from '../clothing-hub-copy';

export interface LoanRecordPane {
  person: PersonRef | null;
  choosePerson: (person: PersonRef) => void;
  clearPerson: () => void;
  articleOptions: readonly KkSelectOption[];
  hasLoanArticles: boolean;
  articleValue: string;
  chooseArticle: (value: string) => void;
  variantChoices: readonly KkChoiceChip[] | null;
  variantValue: string | null;
  chooseVariant: (id: string) => void;
  sinceOn: string | null;
  today: string;
  chooseSince: (day: string | null) => void;
  rejection: string | null;
  canSubmit: boolean;
  submitting: boolean;
  submit: () => void;
}

interface KeyedPayload {
  signature: string;
  requestKey: string;
}

const todayKey = (): string => dayKeyOf(new Date().toISOString());

export const useLoanRecordPane = (): LoanRecordPane => {
  const hub = useClothingHubContext();
  const articlesQuery = useManagedClothingArticlesQuery(true);
  const record = useClothingLoanRecord();
  const [today] = useState(todayKey);
  const [person, setPerson] = useState<PersonRef | null>(null);
  const [articleId, setArticleId] = useState<number | null>(null);
  const [variantId, setVariantId] = useState<number | null>(null);
  const [sinceOn, setSinceOn] = useState<string | null>(today);
  const [rejection, setRejection] = useState<string | null>(null);
  const [keyed, setKeyed] = useState<KeyedPayload | null>(null);
  const articleQuery = useManagedClothingArticleQuery(articleId);
  const loanArticles = (articlesQuery.data?.articles ?? []).filter(
    (article) => article.kind === 'loan' && article.archivedAt === null,
  );
  const article = articleQuery.data ?? null;

  return {
    person,
    choosePerson: setPerson,
    clearPerson: () => {
      setPerson(null);
    },
    articleOptions: loanArticles.map((known) => ({
      value: String(known.clothingArticleId),
      label: known.name,
    })),
    hasLoanArticles: articlesQuery.data === undefined || loanArticles.length > 0,
    articleValue: articleId === null ? '' : String(articleId),
    chooseArticle: (value) => {
      setArticleId(value === '' ? null : Number(value));
      setVariantId(null);
    },
    variantChoices:
      article === null
        ? null
        : article.variants
            .filter((variant) => variant.isActive)
            .map((variant) => ({
              id: String(variant.clothingVariantId),
              label: variantLineOf(variant.colourName, variant.size),
            })),
    variantValue: variantId === null ? null : String(variantId),
    chooseVariant: (id) => {
      setVariantId(Number(id));
    },
    sinceOn,
    today,
    chooseSince: setSinceOn,
    rejection,
    canSubmit: person !== null && variantId !== null && sinceOn !== null && !record.isPending,
    submitting: record.isPending,
    submit: () => {
      if (person === null || variantId === null || sinceOn === null) {
        return;
      }
      setRejection(null);
      const signature = JSON.stringify([person.personId, variantId, sinceOn]);
      const requestKey =
        keyed !== null && keyed.signature === signature ? keyed.requestKey : newRequestKey();
      setKeyed({ signature, requestKey });
      record.mutate(
        { personId: person.personId, clothingVariantId: variantId, sinceOn, requestKey },
        {
          onSuccess: () => {
            hub.closePane();
          },
          onError: (error) => {
            setRejection(toWriteFailure(error, []).footer);
          },
        },
      );
    },
  };
};
