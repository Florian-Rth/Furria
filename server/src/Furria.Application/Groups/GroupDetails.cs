using Furria.Application.Media;
using Furria.Core.Club;
using Furria.Core.Groups;

namespace Furria.Application.Groups;

public sealed record GroupDetails
{
    public required int GroupId { get; init; }

    public required string Name { get; init; }

    public PictureDetails? Picture { get; init; }

    public required string Description { get; init; }

    public required bool IsRecruiting { get; init; }

    public required bool IsManagementGroup { get; init; }

    public required int? GroupKindId { get; init; }

    public required string? GroupKindName { get; init; }

    public required int? FoundedYear { get; init; }

    public required GroupTone? Tone { get; init; }

    public required ClubIcon? Icon { get; init; }

    public required bool HasRehearsalRoom { get; init; }

    public required IReadOnlyList<UsualTrainingTimeDetails> UsualTrainingTimes { get; init; }

    public required IReadOnlyList<HubAdministrator> Admins { get; init; }

    public required IReadOnlyList<HubMember> Members { get; init; }

    public required bool ViewerIsMember { get; init; }

    public required bool ViewerIsAdmin { get; init; }

    public required DateOnly? ViewerSince { get; init; }

    public required IReadOnlyList<HubMember> PastMembers { get; init; }

    public required IReadOnlyList<HubAdministrator> PastAdmins { get; init; }
}
