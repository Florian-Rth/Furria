import { createFileRoute } from '@tanstack/react-router';
import { LiveDirectionQrPage } from '@/features/live-direction/components/LiveDirectionQrPage';

export const Route = createFileRoute('/_app/live-direction_/qr-code')({
  component: LiveDirectionQrPage,
});
