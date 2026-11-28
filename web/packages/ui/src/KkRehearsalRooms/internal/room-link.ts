import type { ElementType } from 'react';
import type { KkLinkSearch } from '../../kk-link-search';

export interface RoomLink {
  component: ElementType;
  to: string;
  params?: Record<string, string>;
  search?: KkLinkSearch;
}
