import { apiFetch } from '@/lib/api/api-fetch';
import { NoContentSchema } from '@/lib/api/schemas';
import type { CreatedPrintLogo, GroupPrintLogoCounts, PrintLogoKind, PrintLogos } from './schemas';
import { CreatedPrintLogoSchema, GroupPrintLogoCountsSchema, PrintLogosSchema } from './schemas';

const MANAGE_BASE = '/api/manage/clothing';
const CLUB_LOGOS = `${MANAGE_BASE}/club-logos`;

export type PrintLogoOwner = { kind: 'club' } | { kind: 'group'; groupId: number };

const listPathOf = (owner: PrintLogoOwner): string =>
  owner.kind === 'club' ? CLUB_LOGOS : `${MANAGE_BASE}/group-logos?groupId=${owner.groupId}`;

const keepPathOf = (owner: PrintLogoOwner): string =>
  owner.kind === 'club' ? CLUB_LOGOS : `/api/groups/${owner.groupId}/print-logos`;

export const requestPrintLogos = (
  owner: PrintLogoOwner,
  accessToken: string,
): Promise<PrintLogos> => apiFetch(listPathOf(owner), { schema: PrintLogosSchema, accessToken });

export const requestGroupPrintLogoCounts = (accessToken: string): Promise<GroupPrintLogoCounts> =>
  apiFetch(`${MANAGE_BASE}/group-logo-counts`, {
    schema: GroupPrintLogoCountsSchema,
    accessToken,
  });

export interface PrintLogoBody {
  owner: PrintLogoOwner;
  name: string;
  kind: PrintLogoKind;
  svgMarkup: string | null;
}

export const requestPrintLogoCreation = (
  body: PrintLogoBody,
  accessToken: string,
): Promise<CreatedPrintLogo> =>
  apiFetch(keepPathOf(body.owner), {
    method: 'POST',
    body: { name: body.name, kind: body.kind, svgMarkup: body.svgMarkup },
    schema: CreatedPrintLogoSchema,
    accessToken,
  });

export interface PrintLogoRef {
  owner: PrintLogoOwner;
  printLogoId: number;
}

export const requestPrintLogoHiding = (ref: PrintLogoRef, accessToken: string): Promise<void> =>
  apiFetch(`${keepPathOf(ref.owner)}/${ref.printLogoId}`, {
    method: 'DELETE',
    schema: NoContentSchema,
    accessToken,
  });
