import { KkText } from '@furria/ui/KkText';
import type { FC } from 'react';
import { usePlotFonts } from '@/features/clothing/hooks/use-plot-fonts';
import { useClothingHubContext } from '../clothing-hub-context';
import { usePlotFoilsQuery, usePrintTemplatesQuery } from '../print-api';
import { NEW_TEMPLATE, TEMPLATE_GONE, TEMPLATE_PANE_TITLE } from '../print-copy';
import { ClothingPaneFrame } from './ClothingPaneFrame';
import { ClothingPaneLoad } from './ClothingPaneLoad';
import { ClothingTemplateForm } from './ClothingTemplateForm';

interface ClothingTemplatePaneProps {
  printTemplateId: number | null;
}

export const ClothingTemplatePane: FC<ClothingTemplatePaneProps> = ({ printTemplateId }) => {
  usePlotFonts();
  const hub = useClothingHubContext();
  const templates = usePrintTemplatesQuery(hub.allowed);
  const foils = usePlotFoilsQuery(hub.allowed);
  const retry = (): void => {
    void templates.refetch();
    void foils.refetch();
  };
  const title = printTemplateId === null ? NEW_TEMPLATE : TEMPLATE_PANE_TITLE;

  if (templates.data === undefined || foils.data === undefined) {
    return (
      <ClothingPaneFrame icon="shapes" title={title}>
        <ClothingPaneLoad
          error={templates.error ?? foils.error}
          retrying={templates.isFetching || foils.isFetching}
          onRetry={retry}
        />
      </ClothingPaneFrame>
    );
  }

  const held = templates.data.templates;
  const template = held.find((candidate) => candidate.printTemplateId === printTemplateId) ?? null;
  const nextSortOrder = held.reduce((highest, item) => Math.max(highest, item.sortOrder), 0) + 1;

  if (printTemplateId !== null && template === null) {
    return (
      <ClothingPaneFrame icon="shapes" title={title}>
        <KkText variant="body2" tone="secondary">
          {TEMPLATE_GONE}
        </KkText>
      </ClothingPaneFrame>
    );
  }

  return (
    <ClothingPaneFrame icon="shapes" title={template?.name ?? title}>
      <ClothingTemplateForm
        key={JSON.stringify(template)}
        template={template}
        foils={foils.data.foils}
        nextSortOrder={nextSortOrder}
      />
    </ClothingPaneFrame>
  );
};
