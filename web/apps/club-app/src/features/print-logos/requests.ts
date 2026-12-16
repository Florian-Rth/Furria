import { apiFetch } from '@/lib/api/api-fetch';
import { NoContentSchema } from '@/lib/api/schemas';
import type { CreatedPrintLogo, GroupPrintLogoCounts, PrintLogoKind, PrintLogos } from './schemas';
import { CreatedPrintLogoSchema, GroupPrintLogoCountsSchema, PrintLogosSchema } from './schemas';

const MANAGE_BASE = '/api/manage/clothing';

export const requestGroupPrintLogos = (
  groupId: number | null,
  accessToken: string,
): Promise<PrintLogos> =>
  apiFetch(
    groupId === null
      ? `${MANAGE_BASE}/group-logos`
      : `${MANAGE_BASE}/group-logos?groupId=${groupId}`,
    { schema: PrintLogosSchema, accessToken },
  );

export const requestGroupPrintLogoCounts = (accessToken: string): Promise<GroupPrintLogoCounts> =>
  apiFetch(`${MANAGE_BASE}/group-logo-counts`, {
    schema: GroupPrintLogoCountsSchema,
    accessToken,
  });

export interface GroupPrintLogoBody {
  groupId: number;
  name: string;
  kind: PrintLogoKind;
  svgMarkup: string | null;
}

export const requestGroupPrintLogoCreation = (
  body: GroupPrintLogoBody,
  accessToken: string,
): Promise<CreatedPrintLogo> =>
  apiFetch(`/api/groups/${body.groupId}/print-logos`, {
    method: 'POST',
    body: { name: body.name, kind: body.kind, svgMarkup: body.svgMarkup },
    schema: CreatedPrintLogoSchema,
    accessToken,
  });

export interface GroupPrintLogoRef {
  groupId: number;
  printLogoId: number;
}

export const requestGroupPrintLogoHiding = (
  ref: GroupPrintLogoRef,
  accessToken: string,
): Promise<void> =>
  apiFetch(`/api/groups/${ref.groupId}/print-logos/${ref.printLogoId}`, {
    method: 'DELETE',
    schema: NoContentSchema,
    accessToken,
  });
