using System.Data;
using System.Diagnostics.Contracts;
using Furria.Application.Results;
using Furria.Application.RunningOrders;
using Furria.Application.Studio;
using Furria.Core.Club;
using Furria.Core.Groups;
using Furria.Core.Ties;
using Furria.Infrastructure.Authorization;
using Furria.Infrastructure.Groups;
using Furria.Infrastructure.Persistence;
using Furria.Infrastructure.RunningOrders;
using Microsoft.EntityFrameworkCore;

namespace Furria.Infrastructure.Studio;

public sealed class ActStudioService
{
    private const string NoTieMessage = "Dieser Auftritt gehört nicht zu deinen Gruppen.";
    private const string NotCoEditorGranterMessage =
        "Mitbearbeiter ernennt nur die Leitung der Gruppe oder wer alle Tänze bearbeiten darf.";
    private const string NotInGroupMessage =
        "Mitbearbeiten kann nur, wer in der Gruppe des Auftritts ist.";
    private const string NoCoEditorMessage = "Diese Person bearbeitet den Auftritt nicht mit.";
    private const string UnknownGroupMessage = "Diese Gruppe gibt es nicht.";
    private const string NoPersonMessage = "Dieser Zugang gehört zu keiner Person.";
    private const string UnknownStepMessage = "Diesen Schritt gibt es im Auftritt nicht.";

    private readonly AppDbContext _dbContext;
    private readonly ActCatalogue _catalogue;
    private readonly ActStudioReader _reader;
    private readonly ActGlanceReader _glances;
    private readonly ActStudioGate _gate;
    private readonly ActAccess _actAccess;
    private readonly GroupTools _groupTools;
    private readonly PermissionAuthorizer _authorizer;
    private readonly TimeProvider _timeProvider;

    public ActStudioService(
        AppDbContext dbContext,
        ActCatalogue catalogue,
        ActStudioReader reader,
        ActGlanceReader glances,
        ActStudioGate gate,
        ActAccess actAccess,
        GroupTools groupTools,
        PermissionAuthorizer authorizer,
        TimeProvider timeProvider
    )
    {
        _dbContext = dbContext;
        _catalogue = catalogue;
        _reader = reader;
        _glances = glances;
        _gate = gate;
        _actAccess = actAccess;
        _groupTools = groupTools;
        _authorizer = authorizer;
        _timeProvider = timeProvider;
    }

    public async Task<Result<ActStudioDetails>> GetStudioAsync(
        int accountId,
        int actId,
        CancellationToken ct
    )
    {
        var studioAct = await _gate.StudioActAsync(actId, ct);
        if (!studioAct.IsSuccess)
            return Result<ActStudioDetails>.Carrying(studioAct);

        var act = studioAct.Value;
        var editorship = await _gate.EditorshipOfAsync(accountId, act, ct);
        var scope = await _actAccess.ScopeOfAsync(accountId, ct);
        var canEditSettings =
            scope is not null
            && scope.Covers(new ActPlace(act.Group?.GroupId, act.HasRehearsalRoom));
        var seesStudio = editorship.SeesStudio;
        var editable = ActStudioGate.IsEditable(act);
        if (!seesStudio && !canEditSettings && !await BelongsToGroupAsync(accountId, act, ct))
            return Result<ActStudioDetails>.Forbidden(NoTieMessage);

        await using var snapshot = await _dbContext.Database.BeginTransactionAsync(
            IsolationLevel.RepeatableRead,
            ct
        );

        return Result<ActStudioDetails>.Success(
            new ActStudioDetails
            {
                Act = act,
                Viewer = new ActStudioViewer
                {
                    InCast = editorship.InCast,
                    CanEditSettings = !act.IsClosed && canEditSettings,
                    CanEditStudio = editable && editorship.MayEditStudio,
                    CanGrantCoEditors = editable && editorship.MayGrantCoEditors,
                    PracticeStepId = seesStudio
                        ? await PracticeStepIdOfAsync(editorship.PersonId, act.ActId, ct)
                        : null,
                },
                CoEditors = seesStudio ? await CoEditorsOfAsync(act, ct) : [],
                GroupLeadIds = seesStudio ? await GroupLeadIdsOfAsync(act, ct) : [],
                Content = seesStudio ? await _reader.ContentOfAsync(act, ct) : null,
            }
        );
    }

    public async Task<Result> SavePracticePositionAsync(
        int accountId,
        SavePracticePositionCommand command,
        CancellationToken ct
    )
    {
        var act = await _gate.StudioActAsync(command.ActId, ct);
        if (!act.IsSuccess)
            return Result.Carrying(act);

        var practiser = await _gate.PractiserOfAsync(accountId, act.Value, ct);
        if (!practiser.SeesStudio)
            return Result.Forbidden(NoTieMessage);
        if (practiser.PersonId is not { } personId)
            return Result.Forbidden(NoPersonMessage);

        var saved = await _dbContext.Database.ExecuteSqlInterpolatedAsync(
            $"""
            INSERT INTO practice_position (person_id, act_id, step_id)
            SELECT {personId}, step.act_id, step.id
            FROM act_step step
            WHERE step.id = {command.StepId} AND step.act_id = {command.ActId}
            FOR KEY SHARE OF step
            ON CONFLICT (person_id, act_id) DO UPDATE SET step_id = excluded.step_id
            """,
            ct
        );

        return saved == 0 ? Result.NotFound(UnknownStepMessage) : Result.Success();
    }

    public async Task<Result> GrantCoEditorAsync(
        int accountId,
        ActPersonCommand command,
        CancellationToken ct
    )
    {
        var act = await _gate.StudioActAsync(command.ActId, ct);
        if (!act.IsSuccess)
            return Result.Carrying(act);
        if (!await _gate.MayGrantCoEditorsAsync(accountId, act.Value, ct))
            return Result.Forbidden(NotCoEditorGranterMessage);
        if (ActStudioGate.ReadOnlyRefusalOf(act.Value) is { } refused)
            return refused;
        if (act.Value.Cast.All(member => member.PersonId != command.PersonId))
            return Result.Conflict(NotInGroupMessage);

        var grantedBy = await _authorizer.ActivePersonIdAsync(accountId, ct);
        var grantedAt = _timeProvider.GetUtcNow();
        await _dbContext.Database.ExecuteSqlInterpolatedAsync(
            $"""
            INSERT INTO act_co_editor (act_id, person_id, granted_by_person_id, granted_at)
            VALUES ({command.ActId}, {command.PersonId}, {grantedBy}, {grantedAt})
            ON CONFLICT (act_id, person_id) DO NOTHING
            """,
            ct
        );

        return Result.Success();
    }

    public async Task<Result> RevokeCoEditorAsync(
        int accountId,
        ActPersonCommand command,
        CancellationToken ct
    )
    {
        var act = await _gate.StudioActAsync(command.ActId, ct);
        if (!act.IsSuccess)
            return Result.Carrying(act);
        if (!await _gate.MayGrantCoEditorsAsync(accountId, act.Value, ct))
            return Result.Forbidden(NotCoEditorGranterMessage);
        if (ActStudioGate.ReadOnlyRefusalOf(act.Value) is { } refused)
            return refused;

        var revoked = await _dbContext
            .ActCoEditors.Where(editor =>
                editor.ActId == command.ActId && editor.PersonId == command.PersonId
            )
            .ExecuteDeleteAsync(ct);

        return revoked == 0 ? Result.NotFound(NoCoEditorMessage) : Result.Success();
    }

    public async Task<IReadOnlyList<MyActSummary>> GetMyActsAsync(
        int accountId,
        CancellationToken ct
    )
    {
        var personId = await _authorizer.ActivePersonIdAsync(accountId, ct);
        if (personId is null)
            return [];

        var today = ClubClock.Today(_timeProvider);
        var viewer = new ActGlanceViewer(
            personId.Value,
            await _authorizer.AdministeredGroupIdsAsync(accountId, ct),
            today,
            ClubSession.RelevantYearOf(today)
        );
        var rehearsalRoomGroupIds = _groupTools.GroupIdsWith(GroupTool.RehearsalRoom);
        var acts = await _catalogue.ActsOnAsync(
            act =>
                act.SessionYear == viewer.SessionYear
                && act.ArchivedAt == null
                && act.GroupId != null
                && rehearsalRoomGroupIds.Contains(act.GroupId.Value)
                && (
                    viewer.LedGroupIds.Contains(act.GroupId.Value)
                    || _dbContext
                        .GroupMemberships.Where(Conferring.GroupMemberships(today))
                        .Any(membership =>
                            membership.GroupId == act.GroupId
                            && membership.PersonId == viewer.PersonId
                        )
                ),
            today,
            ct
        );

        return await _glances.GlancesOfAsync(
            [.. acts.Where(act => Involves(act, viewer))],
            viewer,
            ct
        );
    }

    public async Task<Result<GroupDancesDetails>> GetGroupDancesAsync(
        int accountId,
        int groupId,
        CancellationToken ct
    )
    {
        if (!await _dbContext.Groups.AnyAsync(group => group.Id == groupId, ct))
            return Result<GroupDancesDetails>.NotFound(UnknownGroupMessage);
        if (!await _groupTools.HasAsync(groupId, GroupTool.RehearsalRoom, ct))
            return Result<GroupDancesDetails>.NotFound(ActStudioGate.NoRehearsalRoomMessage);

        var scope = await _actAccess.ScopeOfAsync(accountId, ct);
        var manages = scope?.Covers(new ActPlace(groupId, HasRehearsalRoom: true)) == true;
        var mayLook =
            manages || await _authorizer.IsGroupMemberOrAdminAsync(accountId, groupId, ct);
        if (!mayLook)
            return Result<GroupDancesDetails>.Forbidden(NoTieMessage);

        var personId = await _authorizer.ActivePersonIdAsync(accountId, ct);
        var dances = await _dbContext
            .Acts.AsNoTracking()
            .Where(act =>
                act.GroupId == groupId
                && act.SessionYear != null
                && (manages || act.ArchivedAt == null)
            )
            .Select(act => new GroupDanceSummary
            {
                ActId = act.Id,
                Name = act.Name,
                SessionYear = act.SessionYear!.Value,
                IsArchived = act.ArchivedAt != null,
                ViewerSpot = _dbContext
                    .Spots.Where(spot =>
                        spot.ActId == act.Id && spot.PersonId != null && spot.PersonId == personId
                    )
                    .Select(spot => (int?)spot.Number)
                    .FirstOrDefault(),
                StepCount = _dbContext.ActSteps.Count(step => step.ActId == act.Id),
                VideoCount = _dbContext.ActVideos.Count(video =>
                    video.ActId == act.Id && video.StartSourceMediaItemId != null
                ),
            })
            .ToListAsync(ct);

        return Result<GroupDancesDetails>.Success(
            BySession(dances, ClubSession.RelevantYearOf(ClubClock.Today(_timeProvider)))
        );
    }

    private async Task<bool> BelongsToGroupAsync(
        int accountId,
        ActSummary act,
        CancellationToken ct
    ) =>
        act.Group is { } group
        && await _authorizer.IsGroupMemberOrAdminAsync(accountId, group.GroupId, ct);

    private async Task<int?> PracticeStepIdOfAsync(
        int? personId,
        int actId,
        CancellationToken ct
    ) =>
        personId is { } id
            ? await _dbContext
                .PracticePositions.Where(position =>
                    position.PersonId == id && position.ActId == actId
                )
                .Select(position => (int?)position.StepId)
                .SingleOrDefaultAsync(ct)
            : null;

    private async Task<IReadOnlyList<int>> GroupLeadIdsOfAsync(
        ActSummary act,
        CancellationToken ct
    ) =>
        act.Group is { } group
            ? await _dbContext
                .GroupAdmins.AsNoTracking()
                .Where(Conferring.GroupAdmins(ClubClock.Today(_timeProvider)))
                .Where(admin => admin.GroupId == group.GroupId)
                .Select(admin => admin.PersonId)
                .Distinct()
                .Order()
                .ToListAsync(ct)
            : [];

    private async Task<IReadOnlyList<ActCoEditorDetails>> CoEditorsOfAsync(
        ActSummary act,
        CancellationToken ct
    )
    {
        var grants = await _dbContext
            .ActCoEditors.AsNoTracking()
            .Where(editor => editor.ActId == act.ActId)
            .ToDictionaryAsync(editor => editor.PersonId, editor => editor.GrantedAt, ct);

        return
        [
            .. act
                .Cast.Where(member => grants.ContainsKey(member.PersonId))
                .Select(member => new ActCoEditorDetails
                {
                    Person = member,
                    GrantedAt = grants[member.PersonId],
                }),
        ];
    }

    [Pure]
    private static GroupDancesDetails BySession(
        IReadOnlyList<GroupDanceSummary> dances,
        int relevantSessionYear
    ) =>
        new()
        {
            RelevantSessionYear = relevantSessionYear,
            Current =
            [
                .. dances
                    .Where(dance => IsCurrent(dance, relevantSessionYear))
                    .OrderBy(dance => dance.SessionYear)
                    .ThenBy(dance => dance.ActId),
            ],
            Earlier =
            [
                .. dances
                    .Where(dance => !IsCurrent(dance, relevantSessionYear))
                    .OrderByDescending(dance => dance.SessionYear)
                    .ThenBy(dance => dance.ActId),
            ],
        };

    [Pure]
    private static bool IsCurrent(GroupDanceSummary dance, int relevantSessionYear) =>
        !dance.IsArchived && dance.SessionYear >= relevantSessionYear;

    [Pure]
    private static bool Involves(ActSummary act, ActGlanceViewer viewer) =>
        (act.Group is { } group && viewer.LedGroupIds.Contains(group.GroupId))
        || act.Cast.Any(member => member.PersonId == viewer.PersonId);
}
