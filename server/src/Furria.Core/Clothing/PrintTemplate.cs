using Furria.Core.Club;

namespace Furria.Core.Clothing;

public sealed class PrintTemplate : ITimestamped
{
    public const int NameLength = 60;
    public const int MaxSortOrder = 10_000;
    public const int MaxSlots = 12;

    public int Id { get; set; }

    public string Name { get; set; } = "";

    public int SortOrder { get; set; }

    public bool IsActive { get; set; }

    public DateTimeOffset? RetiredAt { get; set; }

    public DateTimeOffset CreatedAt { get; set; }

    public DateTimeOffset UpdatedAt { get; set; }

    public ICollection<PrintTemplateSlot> Slots { get; set; } = [];
}
