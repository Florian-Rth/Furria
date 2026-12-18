import type { FC } from 'react';
import { NotFoundPage } from '@/components/NotFoundPage';
import { SiteChrome } from '@/components/SiteChrome';
import { ThemeColorMeta } from '@/components/ThemeColorMeta/ThemeColorMeta';

export const NotFoundScreen: FC = () => (
  <SiteChrome>
    <ThemeColorMeta />
    <NotFoundPage />
  </SiteChrome>
);
