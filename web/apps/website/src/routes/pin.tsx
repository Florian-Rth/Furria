import { createFileRoute } from '@tanstack/react-router';
import type { FC } from 'react';
import { PinPage } from '@/features/pin/components/PinPage';
import { PIN_PAGE_HEAD } from '@/features/pin/pin-head';
import type { RouteHead } from '@/lib/seo/route-head';

const PinComponent: FC = () => <PinPage />;

export const Route = createFileRoute('/pin')({
  head: (): RouteHead => PIN_PAGE_HEAD,
  component: PinComponent,
});
