using FastEndpoints;
using Furria.Api.Authorization;
using Furria.Application.RunningOrders;
using Furria.Core.RunningOrders;
using Furria.Infrastructure.RunningOrders;

namespace Furria.Api.Endpoints.ActKinds;

public sealed class GetActKinds : EndpointWithoutRequest<GetActKindsResponse>
{
    private readonly ActKindService _actKindService;

    public GetActKinds(ActKindService actKindService)
    {
        _actKindService = actKindService;
    }

    public override void Configure()
    {
        Get("act-kinds");
        Definition.RequireAnyPermission(RunningOrderKeys.Planners);
    }

    public override async Task HandleAsync(CancellationToken ct)
    {
        var kinds = await _actKindService.GetKindsAsync(ct);

        await Send.OkAsync(
            new GetActKindsResponse { ActKinds = [.. kinds.Select(ToDto)] },
            cancellation: ct
        );
    }

    private static ActKindSummaryDto ToDto(ActKindSummary kind) =>
        new()
        {
            ActKindId = kind.ActKindId,
            Name = kind.Name,
            GroupKindId = kind.GroupKindId,
            Spread = kind.Spread,
            ArchivedOn = kind.ArchivedOn,
        };
}

public sealed record GetActKindsResponse
{
    public required IReadOnlyList<ActKindSummaryDto> ActKinds { get; init; }
}

public sealed record ActKindSummaryDto
{
    public required int ActKindId { get; init; }

    public required string Name { get; init; }

    public required int? GroupKindId { get; init; }

    public required RuleStrength? Spread { get; init; }

    public required DateOnly? ArchivedOn { get; init; }
}
