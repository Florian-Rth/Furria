using Furria.Core.Club;
using Furria.Core.Groups;

namespace Furria.Core.RunningOrders;

public sealed class ActKind : ITimestamped
{
    public int Id { get; set; }

    public string Name { get; set; } = "";

    public int? GroupKindId { get; set; }

    public RuleStrength? SpreadStrength { get; set; }

    public DateOnly? ArchivedOn { get; set; }

    public DateTimeOffset CreatedAt { get; set; }

    public DateTimeOffset UpdatedAt { get; set; }

    public GroupKind? GroupKind { get; set; }
}
