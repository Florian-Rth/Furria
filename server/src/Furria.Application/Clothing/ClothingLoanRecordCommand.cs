namespace Furria.Application.Clothing;

public sealed record ClothingLoanRecordCommand
{
    public required int PersonId { get; init; }

    public required Guid RequestKey { get; init; }

    public required int ClothingVariantId { get; init; }

    public required DateOnly SinceOn { get; init; }

    public required int? RecordedByPersonId { get; init; }
}
