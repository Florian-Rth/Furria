namespace Furria.Application.Management;

public sealed record ManageHubClothing
{
    public required int ToHandOutCount { get; init; }

    public required int WaitingCount { get; init; }

    public required int InBatchCount { get; init; }

    public required int OpenOrderCount { get; init; }

    public required int OwedCents { get; init; }

    public required int LoansToTakeBackCount { get; init; }
}
