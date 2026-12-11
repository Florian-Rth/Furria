using Furria.Core.LiveDirection;

namespace Furria.Infrastructure.LiveDirection;

public sealed record LivePushStage
{
    public required int LiveEveningId { get; init; }

    public required int? CalledActId { get; init; }

    public required IReadOnlyList<LiveNumberChange> NumberChanges { get; init; }

    public bool AnnouncesStart { get; init; }
}
