import type { FC } from 'react';
import { LiveMonitorEyebrow } from './LiveMonitorEyebrow';

interface LiveMonitorNextFlagProps {
  label: string;
  called: boolean;
}

export const LiveMonitorNextFlag: FC<LiveMonitorNextFlagProps> = ({ label, called }) => {
  const tone = called ? 'call' : 'muted';

  return <LiveMonitorEyebrow tone={tone}>{label}</LiveMonitorEyebrow>;
};
