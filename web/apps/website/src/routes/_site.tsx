import { createFileRoute, Outlet } from '@tanstack/react-router';
import type { FC } from 'react';
import { NotFoundPage } from '@/components/NotFoundPage';
import { SiteChrome } from '@/components/SiteChrome';
import { ThemeColorMeta } from '@/components/ThemeColorMeta/ThemeColorMeta';

const SiteLayout: FC = () => (
  <SiteChrome>
    <ThemeColorMeta />
    <Outlet />
  </SiteChrome>
);

export const Route = createFileRoute('/_site')({
  component: SiteLayout,
  notFoundComponent: NotFoundPage,
});
