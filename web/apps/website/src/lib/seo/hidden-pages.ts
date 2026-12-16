import type { PageHeadInput, RouteHead } from './route-head';
import { absoluteUrlOf, NO_INDEX_META, pageTitle, SITE_META, shareImageMeta } from './route-head';

export interface HiddenShareImage {
  path: string;
  alt: string;
  width: number;
  height: number;
}

export interface HiddenPageInput extends PageHeadInput {
  shareTitle: string;
  shareImage: HiddenShareImage;
}

export const HIDDEN_PAGES = {
  pin: {
    path: '/pin',
    title: pageTitle('Der Besen'),
    shareTitle: 'Der Besen.',
    description:
      '4,3 Zentimeter. 83 Teile. 24 Karat. Der Anstecker des FCC zur Session 2026/27 und wie er entstand.',
    shareImage: {
      path: '/pin-share-v1.jpg',
      alt: 'Der Anstecker des FCC: ein goldener Besen mit roten und weißen Farbfeldern.',
      width: 1200,
      height: 630,
    },
  },
} as const satisfies Record<string, HiddenPageInput>;

export const hiddenPageHead = ({
  path,
  title,
  shareTitle,
  description,
  shareImage,
}: HiddenPageInput): RouteHead => ({
  meta: [
    { title },
    NO_INDEX_META,
    { name: 'description', content: description },
    ...SITE_META,
    { property: 'og:url', content: absoluteUrlOf(path) },
    { property: 'og:title', content: shareTitle },
    { property: 'og:description', content: description },
    ...shareImageMeta(shareImage.path, shareImage.alt),
    { property: 'og:image:width', content: String(shareImage.width) },
    { property: 'og:image:height', content: String(shareImage.height) },
  ],
});
