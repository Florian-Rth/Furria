namespace Furria.Application.Clothing;

public sealed record PrintTemplateSettings
{
    public required string Name { get; init; }

    public required int SortOrder { get; init; }

    public required bool IsActive { get; init; }

    public required IReadOnlyList<PrintTemplateSlotSettings> Slots { get; init; }
}
