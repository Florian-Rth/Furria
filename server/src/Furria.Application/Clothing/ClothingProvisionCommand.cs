namespace Furria.Application.Clothing;

public sealed record ClothingProvisionCommand
{
    public required int PersonId { get; init; }

    public required Guid RequestKey { get; init; }

    public required IReadOnlyList<int> ClothingVariantIds { get; init; }

    public required int? PaidCents { get; init; }

    public required int? ByPersonId { get; init; }
}
