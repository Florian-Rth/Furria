using System.Diagnostics.Contracts;
using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Results;
using Furria.Application.Studio;
using Furria.Core.Studio;
using Furria.Infrastructure.Studio;

namespace Furria.Api.Endpoints.Acts;

public sealed class PutActSpots : Endpoint<PutActSpotsRequest>
{
    private readonly ActSpotService _spotService;

    public PutActSpots(ActSpotService spotService)
    {
        _spotService = spotService;
    }

    public override void Configure()
    {
        Put("acts/{actId}/spots");
    }

    public override async Task HandleAsync(PutActSpotsRequest req, CancellationToken ct)
    {
        var accountId = User.AccountId();
        if (accountId is null)
        {
            await Send.UnauthorizedAsync(ct);
            return;
        }

        var result = await _spotService.HoldAsync(
            accountId.Value,
            new HoldSpotsCommand { ActId = req.ActId, HolderIds = req.HolderIds },
            ct
        );
        if (!result.IsSuccess)
        {
            await HttpContext.Response.SendFailureAsync(result.Error, ct);
            return;
        }

        await Send.NoContentAsync(ct);
    }
}

public sealed record PutActSpotsRequest
{
    [RouteParam]
    public required int ActId { get; init; }

    public required IReadOnlyList<int?> HolderIds { get; init; }
}

public sealed class PutActSpotsValidator : Validator<PutActSpotsRequest>
{
    public PutActSpotsValidator()
    {
        RuleFor(request => request.ActId).GreaterThan(0);
        RuleFor(request => request.HolderIds)
            .Cascade(CascadeMode.Stop)
            .NotNull()
            .Must(holderIds => holderIds.Count <= Spot.MostPerAct)
            .Must(EachHoldsOneSpot);
        RuleForEach(request => request.HolderIds).GreaterThan(0);
    }

    [Pure]
    private static bool EachHoldsOneSpot(IReadOnlyList<int?> holderIds)
    {
        var held = holderIds.OfType<int>().ToList();

        return held.Distinct().Count() == held.Count;
    }
}
