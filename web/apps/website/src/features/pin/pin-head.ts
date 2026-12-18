import { HIDDEN_PAGES, hiddenPageHead } from '@/lib/seo/hidden-pages';
import type { RouteHead } from '@/lib/seo/route-head';

export const PIN_PAGE_HEAD: RouteHead = hiddenPageHead(HIDDEN_PAGES.pin);
