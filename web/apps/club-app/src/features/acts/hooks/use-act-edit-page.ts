import type { ActScreenSearch } from '../schemas';
import type { ActScreenPage } from './use-act-screen-page';
import { useActScreenPage } from './use-act-screen-page';

export interface ActEditPage extends ActScreenPage {
  title: string;
  redirectPath: string | null;
  finishEditing: () => void;
}

export const useActEditPage = (rawActId: string, search: ActScreenSearch): ActEditPage => {
  const page = useActScreenPage(rawActId, search, 'edit');
  const hubRedirect = page.access === 'hub' ? page.hubPath : null;

  return {
    ...page,
    title: page.load.name,
    redirectPath: page.access === 'practice' ? page.practicePath : hubRedirect,
    finishEditing: () => {
      page.swap({ kind: 'practice' });
    },
  };
};
