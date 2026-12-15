import type { KkIconName } from '@furria/ui/KkIcon';

export type ManagePanelId =
  | 'persons'
  | 'applications'
  | 'groups'
  | 'roles'
  | 'board'
  | 'clubRecord'
  | 'sessions'
  | 'venues'
  | 'keys'
  | 'groupMatcher'
  | 'clothing';

export type ManageBankId = 'belonging' | 'rights' | 'record' | 'goods';

export interface ManagePanelDefinition {
  id: ManagePanelId;
  bank: ManageBankId;
  title: string;
  icon: KkIconName;
  to: string;
}

export interface ManageBankDefinition {
  id: ManageBankId;
  title: string;
}

export const MANAGE_BANKS: readonly ManageBankDefinition[] = [
  { id: 'belonging', title: 'Wer dazugehört' },
  { id: 'rights', title: 'Wer darf was' },
  { id: 'record', title: 'Vereinsdaten' },
  { id: 'goods', title: 'Ausgabe' },
];

export const MANAGE_PANELS: readonly ManagePanelDefinition[] = [
  {
    id: 'persons',
    bank: 'belonging',
    title: 'Personen & Zugänge',
    icon: 'person',
    to: '/manage/persons',
  },
  {
    id: 'applications',
    bank: 'belonging',
    title: 'Beitrittsanträge',
    icon: 'mail',
    to: '/manage/applications',
  },
  { id: 'groups', bank: 'belonging', title: 'Gruppen', icon: 'group', to: '/manage/groups' },
  {
    id: 'roles',
    bank: 'rights',
    title: 'Rollen & Rechte',
    icon: 'permissions',
    to: '/manage/roles',
  },
  { id: 'board', bank: 'rights', title: 'Vorstand', icon: 'board', to: '/manage/board' },
  {
    id: 'clubRecord',
    bank: 'record',
    title: 'Vereinsdaten',
    icon: 'club',
    to: '/manage/club-record',
  },
  {
    id: 'sessions',
    bank: 'record',
    title: 'Sessionseinträge',
    icon: 'session',
    to: '/manage/sessions',
  },
  { id: 'venues', bank: 'record', title: 'Orte', icon: 'place', to: '/manage/venues' },
  { id: 'keys', bank: 'record', title: 'Schlüssel', icon: 'key', to: '/manage/keys' },
  {
    id: 'groupMatcher',
    bank: 'record',
    title: 'Jeck-Check',
    icon: 'checkCircle',
    to: '/manage/group-matcher',
  },
  {
    id: 'clothing',
    bank: 'goods',
    title: 'Kleiderwart',
    icon: 'wardrobe',
    to: '/manage/clothing',
  },
];
