namespace Furria.Application.LiveDirection;

public sealed record LiveMonitorPairingDetails
{
    public required string Code { get; init; }

    public required string Key { get; init; }

    public required DateTimeOffset CodeExpiresAt { get; init; }
}
