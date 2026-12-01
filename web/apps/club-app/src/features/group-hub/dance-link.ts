import { ACT_PAGE_PATH } from '@/features/acts/acts-origin';

export interface DanceLink {
  to: string;
  params: Record<string, string>;
  search: Record<string, string | number>;
}

export const danceLinkOf = (actId: number, groupId: number): DanceLink => ({
  to: ACT_PAGE_PATH,
  params: { actId: String(actId) },
  search: { from: 'group', group: groupId },
});
