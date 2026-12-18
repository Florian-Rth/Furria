const LEAD_FLEX = '0 0 7rem';

export const MATRIX_LEAD = { flex: LEAD_FLEX, minWidth: 0 } as const;

export const MATRIX_LEAD_ROW = {
  flex: LEAD_FLEX,
  minWidth: 0,
  alignItems: 'center',
  gap: 0.75,
} as const;

export const MATRIX_SCROLL = { minWidth: 0, overflowX: 'auto' } as const;

export const MATRIX_CELL = {
  flex: '1 0 2.75rem',
  minWidth: '2.75rem',
  textAlign: 'center',
  alignItems: 'center',
} as const;

export const SIZE_LEAD = { flex: '0 0 3.5rem' } as const;

export const ROW_THUMB = { width: { xs: '3rem', sm: '3.5rem' }, flexShrink: 0 } as const;
