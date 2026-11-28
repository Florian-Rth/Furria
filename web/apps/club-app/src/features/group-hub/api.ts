import type { KkNoticeRequest } from '@furria/ui/KkNotice';
import type { UseMutationResult, UseQueryResult } from '@tanstack/react-query';
import { keepPreviousData, skipToken, useQuery } from '@tanstack/react-query';
import { requestActCreation } from '@/features/running-order/requests';
import type { ActCreation, CreatedAct } from '@/features/running-order/schemas';
import { useApiMutation } from '@/lib/api/api-mutation';
import { withFreshAccessToken } from '@/lib/api/session/session-store';
import { toIsoDay } from '@/lib/day';
import { queryKeys } from '@/lib/query/reads';
import { toWriteErrorMessage } from '@/lib/write-error';
import type { CalendarEntryWindow } from './group-calendar-entries';
import {
  GROUP_SETTINGS_SAVED_MESSAGE,
  toAdminAppointedMessage,
  toAdminEndedMessage,
  toGroupArchivedFromHubMessage,
  toMemberAddedAdminFailedMessage,
  toMemberAddedAsAdminMessage,
  toMemberAddedMessage,
  toMembershipEndedMessage,
  toSelfAdminEndedMessage,
} from './group-hub-labels';
import {
  requestAddGroupAdmin,
  requestAddGroupMembership,
  requestEndGroupAdmin,
  requestEndGroupMembership,
  requestGroupArchivalFromHub,
  requestGroupCalendar,
  requestGroupDances,
  requestGroupHub,
  requestGroupSettingsUpdate,
  requestMyGroups,
  requestPersonSearch,
  requestSetUsualTrainingTimes,
} from './requests';
import type {
  AddedGroupAdmin,
  GroupCalendarResponse,
  GroupDances,
  GroupHub,
  GroupSettingsForm,
  MyGroupsResponse,
  PersonSearchResponse,
} from './schemas';
import type { UsualTrainingTimePayload } from './usual-training-time-labels';
import { USUAL_TIMES_SAVED_MESSAGE } from './usual-training-time-labels';

export interface AdminAppointment {
  function: string | null;
}

export interface AddMemberInput {
  personId: number;
  personName: string;
  joinedOn: string;
  admin: AdminAppointment | null;
}

export interface EndMembershipInput {
  groupMembershipId: number;
  personName: string;
  endedOn: string;
}

export interface AddAdminInput {
  personId: number;
  personName: string;
  function: string | null;
  sinceOn: string;
}

export interface EndAdminInput {
  groupAdminId: number;
  personName: string;
  groupName: string;
  isSelf: boolean;
  endedOn: string;
}

export const useMyGroupsQuery = (): UseQueryResult<MyGroupsResponse, Error> =>
  useQuery({
    queryKey: queryKeys.myGroups,
    queryFn: () => withFreshAccessToken(requestMyGroups),
  });

export const useGroupHubQuery = (groupId: number | null): UseQueryResult<GroupHub, Error> => {
  const load =
    groupId === null
      ? skipToken
      : (): Promise<GroupHub> =>
          withFreshAccessToken((accessToken) => requestGroupHub(groupId, accessToken));

  return useQuery({ queryKey: queryKeys.groupHub(groupId), queryFn: load });
};

export const useGroupCalendarQuery = (
  groupId: number | null,
  window: CalendarEntryWindow,
): UseQueryResult<GroupCalendarResponse, Error> => {
  const load =
    groupId === null
      ? skipToken
      : (): Promise<GroupCalendarResponse> =>
          withFreshAccessToken((accessToken) => requestGroupCalendar(groupId, window, accessToken));

  return useQuery({
    queryKey: queryKeys.groupCalendar(groupId, window.from, window.to),
    queryFn: load,
  });
};

export const usePersonSearchQuery = (
  term: string | null,
): UseQueryResult<PersonSearchResponse, Error> => {
  const load =
    term === null
      ? skipToken
      : (): Promise<PersonSearchResponse> =>
          withFreshAccessToken((accessToken) => requestPersonSearch(term, accessToken));

  return useQuery({
    queryKey: queryKeys.personSearch(term ?? ''),
    queryFn: load,
    placeholderData: keepPreviousData,
  });
};

export const useUpdateGroupSettingsMutation = (
  groupId: number,
  renames: boolean,
): UseMutationResult<void, Error, GroupSettingsForm> =>
  useApiMutation({
    request: (form: GroupSettingsForm, accessToken) =>
      requestGroupSettingsUpdate(groupId, form, renames, accessToken),
    changes: ['group'],
    notice: { success: () => GROUP_SETTINGS_SAVED_MESSAGE },
  });

export interface ArchiveGroupFromHubInput {
  name: string;
}

export const useArchiveGroupFromHubMutation = (
  groupId: number,
): UseMutationResult<void, Error, ArchiveGroupFromHubInput> =>
  useApiMutation({
    request: (_input: ArchiveGroupFromHubInput, accessToken) =>
      requestGroupArchivalFromHub(groupId, accessToken),
    changes: ['group'],
    notice: { success: (input) => toGroupArchivedFromHubMessage(input.name) },
  });

export type AdminAppointmentOutcome = 'none' | 'appointed' | 'failed';

export interface MemberAdmission {
  groupMembershipId: number;
  adminAppointment: AdminAppointmentOutcome;
}

const requestAdminAppointment = async (
  groupId: number,
  input: AddMemberInput,
  accessToken: string,
): Promise<AdminAppointmentOutcome> => {
  if (input.admin === null) {
    return 'none';
  }

  try {
    await requestAddGroupAdmin(
      groupId,
      { personId: input.personId, function: input.admin.function, sinceOn: input.joinedOn },
      accessToken,
    );

    return 'appointed';
  } catch {
    return 'failed';
  }
};

const requestMembershipWithAdmin = async (
  groupId: number,
  input: AddMemberInput,
  accessToken: string,
): Promise<MemberAdmission> => {
  const added = await requestAddGroupMembership(
    groupId,
    { personId: input.personId, joinedOn: input.joinedOn },
    accessToken,
  );
  const adminAppointment = await requestAdminAppointment(groupId, input, accessToken);

  return { groupMembershipId: added.groupMembershipId, adminAppointment };
};

const toMemberAddedNotice = (input: AddMemberInput, result: MemberAdmission): KkNoticeRequest => {
  const today = toIsoDay(new Date());

  switch (result.adminAppointment) {
    case 'none':
      return {
        tone: 'success',
        message: toMemberAddedMessage(input.personName, input.joinedOn, today),
      };
    case 'appointed':
      return {
        tone: 'success',
        message: toMemberAddedAsAdminMessage(input.personName, input.joinedOn, today),
      };
    case 'failed':
      return {
        tone: 'error',
        message: toMemberAddedAdminFailedMessage(input.personName, input.joinedOn, today),
      };
  }
};

const toAdminEndedNotice = (input: EndAdminInput): KkNoticeRequest => {
  const today = toIsoDay(new Date());

  return input.isSelf
    ? { tone: 'info', message: toSelfAdminEndedMessage(input.groupName, input.endedOn, today) }
    : { tone: 'success', message: toAdminEndedMessage(input.personName, input.endedOn, today) };
};

export const useAddGroupMembershipMutation = (
  groupId: number,
): UseMutationResult<MemberAdmission, Error, AddMemberInput> =>
  useApiMutation({
    request: (input: AddMemberInput, accessToken) =>
      requestMembershipWithAdmin(groupId, input, accessToken),
    changes: ['groupMembership', 'groupAdmin'],
    notice: { success: toMemberAddedNotice },
  });

export const useEndGroupMembershipMutation = (
  groupId: number,
): UseMutationResult<void, Error, EndMembershipInput> =>
  useApiMutation({
    request: (input: EndMembershipInput, accessToken) =>
      requestEndGroupMembership(
        groupId,
        { groupMembershipId: input.groupMembershipId, endedOn: input.endedOn },
        accessToken,
      ),
    changes: ['groupMembership'],
    notice: {
      success: (input) =>
        toMembershipEndedMessage(input.personName, input.endedOn, toIsoDay(new Date())),
    },
  });

export const useAddGroupAdminMutation = (
  groupId: number,
): UseMutationResult<AddedGroupAdmin, Error, AddAdminInput> =>
  useApiMutation({
    request: (input: AddAdminInput, accessToken) =>
      requestAddGroupAdmin(
        groupId,
        { personId: input.personId, function: input.function, sinceOn: input.sinceOn },
        accessToken,
      ),
    changes: ['groupAdmin'],
    notice: {
      success: (input) =>
        toAdminAppointedMessage(input.personName, input.sinceOn, toIsoDay(new Date())),
    },
  });

export const useEndGroupAdminMutation = (
  groupId: number,
): UseMutationResult<void, Error, EndAdminInput> =>
  useApiMutation({
    request: (input: EndAdminInput, accessToken) =>
      requestEndGroupAdmin(
        groupId,
        { groupAdminId: input.groupAdminId, endedOn: input.endedOn },
        accessToken,
      ),
    changes: ['groupAdmin'],
    notice: { success: toAdminEndedNotice },
  });

export const useSetUsualTrainingTimesMutation = (
  groupId: number,
): UseMutationResult<void, Error, readonly UsualTrainingTimePayload[]> =>
  useApiMutation({
    request: (usualTimes: readonly UsualTrainingTimePayload[], accessToken) =>
      requestSetUsualTrainingTimes(groupId, usualTimes, accessToken),
    changes: ['usualTrainingTime'],
    notice: { success: () => USUAL_TIMES_SAVED_MESSAGE },
  });

export const useGroupDancesQuery = (groupId: number): UseQueryResult<GroupDances, Error> =>
  useQuery({
    queryKey: queryKeys.groupDances(groupId),
    queryFn: () => withFreshAccessToken((accessToken) => requestGroupDances(groupId, accessToken)),
  });

export const useDanceCreation = (): UseMutationResult<CreatedAct, Error, ActCreation> =>
  useApiMutation({
    request: requestActCreation,
    changes: ['act'],
    notice: { failure: toWriteErrorMessage },
  });
