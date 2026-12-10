namespace Furria.Application.LiveDirection;

public sealed record LiveMonitorView
{
    public static readonly LiveMonitorView Unpaired = new()
    {
        Kind = LiveMonitorViewKind.Unpaired,
        Code = null,
        CodeExpiresAt = null,
        Evening = null,
    };

    public required LiveMonitorViewKind Kind { get; init; }

    public required string? Code { get; init; }

    public required DateTimeOffset? CodeExpiresAt { get; init; }

    public required PublicLiveEveningDetails? Evening { get; init; }
}
