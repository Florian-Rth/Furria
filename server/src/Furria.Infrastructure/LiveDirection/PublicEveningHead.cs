using Furria.Core.LiveDirection;

namespace Furria.Infrastructure.LiveDirection;

internal sealed record PublicEveningHead(
    int EventId,
    string Title,
    DateTimeOffset StartsAt,
    LiveState? State,
    int? Version,
    bool IsTrial
);
