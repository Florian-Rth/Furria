namespace Furria.Application.Clothing;

public sealed record PrintTemplateSummary
{
    public required int PrintTemplateId { get; init; }

    public required string Name { get; init; }

    public required int SortOrder { get; init; }

    public required bool IsActive { get; init; }

    public required IReadOnlyList<PrintTemplateSlotSummary> Slots { get; init; }
}
