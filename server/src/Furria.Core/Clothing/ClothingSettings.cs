using Furria.Core.Club;

namespace Furria.Core.Clothing;

public sealed class ClothingSettings : ITimestamped
{
    public const int TheOnlyId = 1;
    public const int MaxPrintRateCentsPerCm = 10_000;

    public int Id { get; set; } = TheOnlyId;

    public int PrintRateCentsPerCm { get; set; }

    public DateTimeOffset CreatedAt { get; set; }

    public DateTimeOffset UpdatedAt { get; set; }
}
