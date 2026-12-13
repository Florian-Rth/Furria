import { createFileRoute } from '@tanstack/react-router';
import { LiveMonitorScreen } from '@/features/live/components/LiveMonitorScreen';
import { MONITOR_PAGE_TITLE } from '@/features/live/live-copy';
import type { RouteHead } from '@/lib/seo/route-head';
import { NO_INDEX_META, pageTitle } from '@/lib/seo/route-head';

export const Route = createFileRoute('/live/monitor')({
  head: (): RouteHead => ({ meta: [{ title: pageTitle(MONITOR_PAGE_TITLE) }, NO_INDEX_META] }),
  component: LiveMonitorScreen,
});
