import { KkNote } from '@furria/ui/KkNote';
import type { FC } from 'react';
import { LIVE_RECONNECTING } from '@/features/live/live-copy';

export const LiveReconnecting: FC = () => <KkNote tone="hint">{LIVE_RECONNECTING}</KkNote>;
