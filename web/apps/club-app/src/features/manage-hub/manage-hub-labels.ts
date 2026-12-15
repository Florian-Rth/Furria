import type { KkIconName } from '@furria/ui/KkIcon';
import { STATEMENT_LIMIT } from '@/features/manage-group-matcher/schemas';
import { formatEuroCents } from '@/lib/money';
import type { ManageBankId, ManagePanelDefinition, ManagePanelId } from './manage-hub-panels';
import { MANAGE_BANKS, MANAGE_PANELS } from './manage-hub-panels';
import type {
  ManageAccountsPanel,
  ManageClothingPanel,
  ManageHub,
  ManageIntakesPanel,
  ManagePersonsPanel,
} from './schemas';

export const MANAGE_TITLE = 'Verein verwalten';
export const MANAGE_LOADING_LABEL = 'Die Verwaltung wird geladen';
export const MANAGE_EMPTY_NOTE = 'Es sind noch keine Daten erfasst.';
export const MANAGE_ERROR_TITLE = 'VERWALTUNG NICHT GELADEN';
export const MANAGE_RETRY_LABEL = 'Erneut laden';

const EMPTY_STATUS = 'Noch leer';
const ALL_RETURNED = 'Alle zurück';
const NO_UNDECIDED_APPLICATION = 'Keine offenen Anträge';
const SUMMARY_SEPARATOR = ' · ';

export type ManageRowStatusTone = 'gold' | 'neutral';

export interface ManageRowStatus {
  label: string;
  tone: ManageRowStatusTone;
}

export interface ManageRowModel {
  id: ManagePanelId;
  bank: ManageBankId;
  title: string;
  icon: KkIconName;
  to: string;
  isEmpty: boolean;
  summary: string | undefined;
  status: ManageRowStatus | undefined;
}

export interface ManageBankModel {
  id: ManageBankId;
  title: string;
  rows: readonly ManageRowModel[];
}

interface ManageRowFacts {
  isEmpty: boolean;
  summaryParts: readonly string[];
  attention: string | null;
}

interface ManageFactSource {
  hub: ManageHub;
  sessionLabel: string;
}

type ManageFactReader = (source: ManageFactSource) => ManageRowFacts | null;

const toCount = (count: number, singular: string, plural: string): string =>
  `${count} ${count === 1 ? singular : plural}`;

const toArchivedParts = (archivedCount: number): string[] =>
  archivedCount > 0 ? [`${archivedCount} archiviert`] : [];

const toVacancy = (vacantCount: number): string | null =>
  vacantCount > 0 ? `${vacantCount} unbesetzt` : null;

const toKeyParts = (holdingCount: number, holderCount: number): string[] =>
  holdingCount > 0
    ? [`${holdingCount} ausgegeben`, `bei ${toCount(holderCount, 'Person', 'Personen')}`]
    : [ALL_RETURNED];

const toApplicationParts = (undecidedCount: number, minorCount: number): string[] => {
  if (undecidedCount === 0) {
    return [NO_UNDECIDED_APPLICATION];
  }

  return minorCount > 0 ? [`${minorCount} minderjährig`] : [];
};

const toUndecided = (undecidedCount: number): string | null =>
  undecidedCount > 0 ? `${undecidedCount} offen` : null;

const toNameParts = (name: string | null): string[] => (name === null ? [] : [name]);

const toMissingFactsLabel = (missingFactCount: number): string | null => {
  if (missingFactCount === 0) {
    return null;
  }

  return missingFactCount === 1 ? '1 Angabe fehlt' : `${missingFactCount} Angaben fehlen`;
};

const toRegisterParts = (persons: ManagePersonsPanel | null): string[] =>
  persons === null
    ? []
    : [
        toCount(persons.personCount, 'Person', 'Personen'),
        toCount(persons.memberCount, 'Mitglied', 'Mitglieder'),
      ];

const toAppParts = (accounts: ManageAccountsPanel | null): string[] =>
  accounts === null ? [] : [`${accounts.withAccessCount} mit App`];

const toPersonsAttention = (
  accounts: ManageAccountsPanel | null,
  intakes: ManageIntakesPanel | null,
): string | null => {
  if (intakes !== null && intakes.needsReviewCount > 0) {
    return toCount(intakes.needsReviewCount, 'QR-Anmeldung zu prüfen', 'QR-Anmeldungen zu prüfen');
  }
  if (accounts === null) {
    return null;
  }
  if (accounts.openInvitationCount > 0) {
    return toCount(accounts.openInvitationCount, 'Einladung offen', 'Einladungen offen');
  }
  if (accounts.eligibleWithoutEmailCount > 0) {
    return `${accounts.eligibleWithoutEmailCount} ohne E-Mail`;
  }

  return null;
};

const toPersonsFacts = (
  persons: ManagePersonsPanel | null,
  accounts: ManageAccountsPanel | null,
  intakes: ManageIntakesPanel | null,
): ManageRowFacts | null => {
  if (persons === null && accounts === null) {
    return null;
  }

  return {
    isEmpty: persons?.personCount === 0,
    summaryParts: [...toRegisterParts(persons), ...toAppParts(accounts)],
    attention: toPersonsAttention(accounts, intakes),
  };
};

const toLoansToTakeBack = (count: number): string =>
  toCount(count, 'Leihgabe zurückholen', 'Leihgaben zurückholen');

const hasBothClothingCalls = (clothing: ManageClothingPanel): boolean =>
  clothing.toHandOutCount > 0 && clothing.loansToTakeBackCount > 0;

const toClothingParts = (clothing: ManageClothingPanel): string[] => [
  toCount(clothing.openOrderCount, 'Bestellung offen', 'Bestellungen offen'),
  ...(clothing.waitingCount > 0 ? [`${clothing.waitingCount} wartend`] : []),
  ...(clothing.inBatchCount > 0 ? [`${clothing.inBatchCount} in Sammelbestellung`] : []),
  ...(clothing.owedCents > 0 ? [`${formatEuroCents(clothing.owedCents)} offen`] : []),
  ...(hasBothClothingCalls(clothing) ? [toLoansToTakeBack(clothing.loansToTakeBackCount)] : []),
];

const toClothingAttention = (clothing: ManageClothingPanel): string | null => {
  if (clothing.toHandOutCount > 0) {
    return `${clothing.toHandOutCount} abholbereit`;
  }
  if (clothing.loansToTakeBackCount > 0) {
    return toLoansToTakeBack(clothing.loansToTakeBackCount);
  }

  return null;
};

const PANEL_FACTS: Record<ManagePanelId, ManageFactReader> = {
  persons: ({ hub }) => toPersonsFacts(hub.persons, hub.accounts, hub.intakes),
  applications: ({ hub }) =>
    hub.applications === null
      ? null
      : {
          isEmpty: false,
          summaryParts: toApplicationParts(
            hub.applications.undecidedCount,
            hub.applications.minorCount,
          ),
          attention: toUndecided(hub.applications.undecidedCount),
        },
  groups: ({ hub }) =>
    hub.groups === null
      ? null
      : {
          isEmpty: hub.groups.groupCount + hub.groups.archivedCount === 0,
          summaryParts: [
            toCount(hub.groups.groupCount, 'Gruppe', 'Gruppen'),
            ...toArchivedParts(hub.groups.archivedCount),
          ],
          attention: null,
        },
  roles: ({ hub }) =>
    hub.roles === null
      ? null
      : {
          isEmpty: hub.roles.roleCount === 0,
          summaryParts: [toCount(hub.roles.roleCount, 'Rolle', 'Rollen')],
          attention: toVacancy(hub.roles.vacantCount),
        },
  board: ({ hub }) =>
    hub.board === null
      ? null
      : {
          isEmpty: hub.board.officeCount === 0,
          summaryParts: [
            toCount(hub.board.officeCount, 'Funktion', 'Funktionen'),
            toCount(hub.board.seatCount, 'Sitz besetzt', 'Sitze besetzt'),
          ],
          attention: toVacancy(hub.board.vacantOfficeCount),
        },
  clubRecord: ({ hub }) =>
    hub.clubRecord === null
      ? null
      : {
          isEmpty: false,
          summaryParts: toNameParts(hub.clubRecord.name),
          attention: toMissingFactsLabel(hub.clubRecord.missingFactCount),
        },
  sessions: ({ hub, sessionLabel }) =>
    hub.sessions === null
      ? null
      : {
          isEmpty: hub.sessions.entryCount === 0,
          summaryParts: [toCount(hub.sessions.entryCount, 'Eintrag', 'Einträge')],
          attention: hub.sessions.hasCurrentEntry ? null : `${sessionLabel} fehlt`,
        },
  venues: ({ hub }) =>
    hub.venues === null
      ? null
      : {
          isEmpty: hub.venues.venueCount + hub.venues.archivedCount === 0,
          summaryParts: [
            toCount(hub.venues.venueCount, 'Ort', 'Orte'),
            ...toArchivedParts(hub.venues.archivedCount),
          ],
          attention: null,
        },
  keys: ({ hub }) =>
    hub.keys === null
      ? null
      : {
          isEmpty: hub.keys.issuedCount === 0,
          summaryParts: toKeyParts(hub.keys.holdingCount, hub.keys.holderCount),
          attention: null,
        },
  groupMatcher: ({ hub }) =>
    hub.groupMatcher === null
      ? null
      : {
          isEmpty: hub.groupMatcher.statementCount === 0,
          summaryParts: [`${hub.groupMatcher.statementCount} / ${STATEMENT_LIMIT} Aussagen`],
          attention: null,
        },
  clothing: ({ hub }) =>
    hub.clothing === null
      ? null
      : {
          isEmpty: false,
          summaryParts: toClothingParts(hub.clothing),
          attention: toClothingAttention(hub.clothing),
        },
};

const toStatus = (facts: ManageRowFacts): ManageRowStatus | undefined => {
  if (facts.isEmpty) {
    return { label: EMPTY_STATUS, tone: 'neutral' };
  }
  if (facts.attention !== null) {
    return { label: facts.attention, tone: 'gold' };
  }

  return undefined;
};

const toSummary = (facts: ManageRowFacts): string | undefined =>
  facts.isEmpty || facts.summaryParts.length === 0
    ? undefined
    : facts.summaryParts.join(SUMMARY_SEPARATOR);

const toRow = (panel: ManagePanelDefinition, facts: ManageRowFacts): ManageRowModel => ({
  id: panel.id,
  bank: panel.bank,
  title: panel.title,
  icon: panel.icon,
  to: panel.to,
  isEmpty: facts.isEmpty,
  summary: toSummary(facts),
  status: toStatus(facts),
});

export const toManageRows = (hub: ManageHub, sessionLabel: string): ManageRowModel[] => {
  const source: ManageFactSource = { hub, sessionLabel };

  return MANAGE_PANELS.flatMap((panel) => {
    const facts = PANEL_FACTS[panel.id](source);

    if (facts === null) {
      return [];
    }

    return [toRow(panel, facts)];
  });
};

export const toManageBanks = (rows: readonly ManageRowModel[]): ManageBankModel[] =>
  MANAGE_BANKS.flatMap((bank) => {
    const bankRows = rows.filter((row) => row.bank === bank.id);

    if (bankRows.length === 0) {
      return [];
    }

    return [{ id: bank.id, title: bank.title, rows: bankRows }];
  });

export const isBoardEmpty = (rows: readonly ManageRowModel[]): boolean =>
  rows.length > 0 && rows.every((row) => row.isEmpty);
