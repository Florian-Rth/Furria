import { createFileRoute } from '@tanstack/react-router';
import { LiveScreen } from '@/features/live/components/LiveScreen';
import { LiveUnavailable } from '@/features/live/components/LiveUnavailable';
import { LIVE_PAGE_TITLE } from '@/features/live/live-copy';
import { followLiveLink } from '@/features/live/live-link';
import type { RouteHead } from '@/lib/seo/route-head';
import { NO_INDEX_META, pageTitle } from '@/lib/seo/route-head';

export const Route = createFileRoute('/_site/live')({
  loader: followLiveLink,
  head: (): RouteHead => ({ meta: [{ title: pageTitle(LIVE_PAGE_TITLE) }, NO_INDEX_META] }),
  errorComponent: LiveUnavailable,
  component: LiveScreen,
});
