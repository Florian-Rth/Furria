import { KkPanel } from '@furria/ui/KkPanel';
import { KkPanelSection } from '@furria/ui/KkPanelSection';
import { KkText } from '@furria/ui/KkText';
import type { FC } from 'react';
import { useClothingHubContext } from '../clothing-hub-context';
import { CLOTHING_HUB_SPOTS } from '../clothing-hub-help-copy';
import { usePrintTemplatesQuery } from '../print-api';
import { NO_TEMPLATES, TEMPLATES_TITLE } from '../print-copy';
import { ClothingPaneLoad } from './ClothingPaneLoad';
import { ClothingTemplateRow } from './ClothingTemplateRow';

export const ClothingTemplatesSection: FC = () => {
  const hub = useClothingHubContext();
  const query = usePrintTemplatesQuery(hub.allowed);
  const retry = (): void => {
    void query.refetch();
  };
  const templates = query.data?.templates ?? [];
  const rows = templates.map((template) => (
    <ClothingTemplateRow key={template.printTemplateId} template={template} />
  ));
  const list =
    templates.length === 0 ? (
      <KkText variant="body2" tone="secondary">
        {NO_TEMPLATES}
      </KkText>
    ) : (
      <KkPanel>{rows}</KkPanel>
    );
  const body =
    query.data === undefined ? (
      <ClothingPaneLoad error={query.error} retrying={query.isFetching} onRetry={retry} />
    ) : (
      list
    );

  return (
    <KkPanelSection title={TEMPLATES_TITLE} landing={CLOTHING_HUB_SPOTS.templates}>
      {body}
    </KkPanelSection>
  );
};
