import type { KkScreenOrigin } from '@furria/ui/screen-declaration';
import { ACTS_TITLE } from '@/features/acts/acts-copy';
import { ACTS_PATH } from '@/features/session/app-sections';
import { ACT_KINDS_TITLE } from './act-kinds-copy';

export const ACT_KINDS_PATH = '/events/acts/kinds';
export const NEW_ACT_KIND_PATH = '/events/acts/kinds/new';
export const ACT_KIND_PATH = '/events/acts/kinds/$actKindId';
export const ACT_KIND_LANDING = 'act-kind';

export const ACTS_ORIGIN: KkScreenOrigin = { label: ACTS_TITLE, to: ACTS_PATH };

export const ACT_KINDS_ORIGIN: KkScreenOrigin = { label: ACT_KINDS_TITLE, to: ACT_KINDS_PATH };
