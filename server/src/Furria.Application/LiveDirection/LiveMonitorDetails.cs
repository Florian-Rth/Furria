namespace Furria.Application.LiveDirection;

public sealed record LiveMonitorDetails
{
    public required int MonitorId { get; init; }

    public required DateTimeOffset PairedAt { get; init; }
}
