import { KkButton } from '@furria/ui/KkButton';
import { KkTextField } from '@furria/ui/KkTextField';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import type { LiveMonitorCodeField } from '../hooks/use-live-monitors';
import { MONITOR_CODE_LABEL, MONITOR_CONNECT_LABEL } from '../live-direction-copy';

const CODE_MAX_LENGTH = 16;

interface LiveDirectionMonitorFormProps {
  code: LiveMonitorCodeField;
}

export const LiveDirectionMonitorForm: FC<LiveDirectionMonitorFormProps> = ({ code }) => (
  <Stack component="form" noValidate onSubmit={code.submit} sx={{ gap: 1.5, minWidth: 0 }}>
    <KkTextField
      name="code"
      label={MONITOR_CODE_LABEL}
      autoComplete="off"
      autoFocus
      maxLength={CODE_MAX_LENGTH}
      value={code.value}
      error={code.hasError}
      helperText={code.helperText}
      onChange={code.change}
    />
    <KkButton type="submit" fullWidth loading={code.busy} disabled={code.disabled}>
      {MONITOR_CONNECT_LABEL}
    </KkButton>
  </Stack>
);
