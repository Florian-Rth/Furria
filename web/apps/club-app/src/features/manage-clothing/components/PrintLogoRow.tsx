import { KkButton } from '@furria/ui/KkButton';
import { KkConfirmDialog } from '@furria/ui/KkConfirmDialog';
import { KkFactRow } from '@furria/ui/KkFactRow';
import type { FC } from 'react';
import { useState } from 'react';
import { LOGO_HIDE, LOGO_HIDE_CONFIRM, LOGO_RASTER, LOGO_VECTOR } from '../print-copy';
import type { PrintLogo } from '../print-schemas';
import { PrintLogoThumb } from './PrintLogoThumb';

const NO_FACTS: readonly [] = [];

interface PrintLogoRowProps {
  logo: PrintLogo;
  hiding: boolean;
  onHide: (printLogoId: number) => void;
}

export const PrintLogoRow: FC<PrintLogoRowProps> = ({ logo, hiding, onHide }) => {
  const [asking, setAsking] = useState(false);
  const ask = (): void => {
    setAsking(true);
  };
  const close = (): void => {
    setAsking(false);
  };
  const commit = (): void => {
    setAsking(false);
    onHide(logo.printLogoId);
  };
  const kind = logo.kind === 'vector' ? LOGO_VECTOR : LOGO_RASTER;
  const actions = (
    <KkButton variant="outlined" size="small" loading={hiding} onClick={ask}>
      {LOGO_HIDE}
    </KkButton>
  );

  return (
    <>
      <KkFactRow
        title={logo.name}
        span=""
        meta={kind}
        thumb={<PrintLogoThumb logo={logo} />}
        actions={actions}
      />
      <KkConfirmDialog
        open={asking}
        onClose={close}
        onConfirm={commit}
        tone="danger"
        eyebrow={LOGO_HIDE_CONFIRM.eyebrow}
        question={LOGO_HIDE_CONFIRM.question}
        explanation={LOGO_HIDE_CONFIRM.explanation}
        facts={NO_FACTS}
        confirmLabel={LOGO_HIDE_CONFIRM.confirmLabel}
        cancelLabel={LOGO_HIDE_CONFIRM.cancelLabel}
        closeLabel={LOGO_HIDE_CONFIRM.closeLabel}
      />
    </>
  );
};
