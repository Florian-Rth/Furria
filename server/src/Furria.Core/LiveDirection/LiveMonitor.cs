namespace Furria.Core.LiveDirection;

public sealed class LiveMonitor
{
    public int Id { get; set; }

    public string? Code { get; set; }

    public required string KeyHash { get; set; }

    public DateTimeOffset? CodeExpiresAt { get; set; }

    public int? LiveEveningId { get; set; }

    public DateTimeOffset? PairedAt { get; set; }

    public LiveEvening? LiveEvening { get; set; }
}
