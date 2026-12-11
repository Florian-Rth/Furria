using Furria.Application.RunningOrders;
using Furria.Core.LiveDirection;

namespace Furria.Application.LiveDirection;

public sealed record MemberLiveLineDetails
{
    public required int ActId { get; init; }

    public required string Name { get; init; }

    public required ActKindReference? ActKind { get; init; }

    public required ActGroupReference? Group { get; init; }

    public required int Position { get; init; }

    public required bool IsOwn { get; init; }

    public required LiveLineState State { get; init; }
}
