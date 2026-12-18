import type { KkSelectOption } from '@furria/ui/KkSelectField';
import type { KkPrintRect } from '@furria/ui/print-stage-geometry';
import { useState } from 'react';
import type { PrintSide } from '@/features/clothing/print-schemas';
import { PrintPlacementSchema } from '@/features/clothing/print-schemas';
import { usePrintAreasSave } from '../print-api';
import type { PrintAreaDraft } from '../print-area-draft';
import {
  areAreasValid,
  areaDraftOf,
  areaFieldsOf,
  freeSidePlacementOf,
  newAreaDraftOf,
  SIDE_PLACEMENTS,
} from '../print-area-draft';
import { PLACEMENT_LABELS, PRINT_AREA_INVALID } from '../print-copy';
import type { ManagedClothingArticle } from '../schemas';

export interface PrintAreaControl {
  area: PrintAreaDraft;
  selected: boolean;
  placementOptions: readonly KkSelectOption[];
  select: () => void;
  setName: (name: string) => void;
  choosePlacement: (value: string) => void;
  setMaxWidth: (value: string) => void;
  setMaxHeight: (value: string) => void;
  moveRect: (rect: KkPrintRect) => void;
  remove: () => void;
}

export interface PrintAreasEditor {
  side: PrintSide;
  chooseSide: (side: PrintSide) => void;
  areas: readonly PrintAreaControl[];
  canAdd: boolean;
  add: () => void;
  dirty: boolean;
  error: string | undefined;
  saving: boolean;
  save: () => void;
}

const draftsOf = (areas: ManagedClothingArticle['printAreas']): readonly PrintAreaDraft[] =>
  areas.map((area, index) => areaDraftOf(area, index + 1));

export const usePrintAreasEditor = (article: ManagedClothingArticle): PrintAreasEditor => {
  const saving = usePrintAreasSave();
  const [heldAreas, setHeldAreas] = useState(article.printAreas);
  const [areas, setAreas] = useState<readonly PrintAreaDraft[]>(() => draftsOf(article.printAreas));
  const [side, setSide] = useState<PrintSide>('front');
  const [selectedKey, setSelectedKey] = useState<number | null>(null);
  const [nextKey, setNextKey] = useState(article.printAreas.length + 1);
  const [revision, setRevision] = useState(0);
  const [savedRevision, setSavedRevision] = useState(0);
  const [touched, setTouched] = useState(false);
  const dirty = revision !== savedRevision;
  const valid = areAreasValid(areas);
  const freePlacement = freeSidePlacementOf(areas, side);

  if (heldAreas !== article.printAreas) {
    setHeldAreas(article.printAreas);
    if (!dirty) {
      setAreas(draftsOf(article.printAreas));
      setNextKey(article.printAreas.length + 1);
      setSelectedKey(null);
    }
  }

  const markEdited = (): void => {
    setRevision((held) => held + 1);
  };

  const update = (key: number, edit: (area: PrintAreaDraft) => PrintAreaDraft): void => {
    setAreas((held) => held.map((area) => (area.key === key ? edit(area) : area)));
    markEdited();
  };

  const placementOptionsOf = (area: PrintAreaDraft): readonly KkSelectOption[] =>
    SIDE_PLACEMENTS[area.side]
      .filter(
        (placement) =>
          placement === area.placement || areas.every((other) => other.placement !== placement),
      )
      .map((placement) => ({ value: placement, label: PLACEMENT_LABELS[placement] }));

  const controlOf = (area: PrintAreaDraft): PrintAreaControl => ({
    area,
    selected: area.key === selectedKey,
    placementOptions: placementOptionsOf(area),
    select: () => {
      setSelectedKey(area.key);
    },
    setName: (name) => {
      update(area.key, (held) => ({ ...held, name }));
    },
    choosePlacement: (value) => {
      const placement = PrintPlacementSchema.safeParse(value);
      if (placement.success) {
        update(area.key, (held) => ({ ...held, placement: placement.data }));
      }
    },
    setMaxWidth: (value) => {
      update(area.key, (held) => ({ ...held, maxWidthMm: value }));
    },
    setMaxHeight: (value) => {
      update(area.key, (held) => ({ ...held, maxHeightMm: value }));
    },
    moveRect: (rect) => {
      update(area.key, (held) => ({ ...held, rect }));
    },
    remove: () => {
      setAreas((held) => held.filter((candidate) => candidate.key !== area.key));
      markEdited();
    },
  });

  return {
    side,
    chooseSide: (next) => {
      setSide(next);
      setSelectedKey(null);
    },
    areas: areas.filter((area) => area.side === side).map(controlOf),
    canAdd: freePlacement !== null,
    add: () => {
      if (freePlacement === null) {
        return;
      }
      setAreas((held) => [...held, newAreaDraftOf(side, freePlacement, nextKey)]);
      setSelectedKey(nextKey);
      setNextKey((key) => key + 1);
      markEdited();
    },
    dirty,
    error: touched && !valid ? PRINT_AREA_INVALID : undefined,
    saving: saving.isPending,
    save: () => {
      setTouched(true);
      if (!valid) {
        return;
      }
      const sentRevision = revision;
      void saving
        .mutateAsync({
          clothingArticleId: article.clothingArticleId,
          areas: areas.map(areaFieldsOf),
        })
        .then(
          () => {
            setSavedRevision(sentRevision);
          },
          () => undefined,
        );
    },
  };
};
