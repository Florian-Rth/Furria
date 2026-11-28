import { Link } from '@tanstack/react-router';
import type { ElementType } from 'react';
import type { RehearsalLink } from './rehearsal-links';

export interface RehearsalLinkProps extends RehearsalLink {
  component: ElementType;
}

export const linkPropsOf = (link: RehearsalLink): RehearsalLinkProps => ({
  component: Link,
  ...link,
});
