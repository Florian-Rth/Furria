using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Results;
using Furria.Application.RunningOrders;
using Furria.Core.RunningOrders;
using Furria.Infrastructure.RunningOrders;

namespace Furria.Api.Endpoints.ActKinds;

public sealed class PutActKind : Endpoint<PutActKindRequest>
{
    private readonly ActKindService _actKindService;

    public PutActKind(ActKindService actKindService)
    {
        _actKindService = actKindService;
    }

    public override void Configure()
    {
        Put("act-kinds/{actKindId}");
        Definition.RequireAnyPermission(RunningOrderKeys.Planners);
    }

    public override async Task HandleAsync(PutActKindRequest req, CancellationToken ct)
    {
        var result = await _actKindService.UpdateAsync(ToCommand(req), ct);
        if (!result.IsSuccess)
        {
            await HttpContext.Response.SendFailureAsync(result.Error, ct);
            return;
        }

        await Send.NoContentAsync(ct);
    }

    private static ActKindUpdateCommand ToCommand(PutActKindRequest req) =>
        new()
        {
            ActKindId = req.ActKindId,
            Name = req.Name,
            Spread = req.Spread,
        };
}

public sealed record PutActKindRequest
{
    [RouteParam]
    public required int ActKindId { get; init; }

    public required string Name { get; init; }

    public required RuleStrength? Spread { get; init; }
}

public sealed class PutActKindValidator : Validator<PutActKindRequest>
{
    public PutActKindValidator()
    {
        RuleFor(request => request.ActKindId).GreaterThan(0);
        RuleFor(request => request.Name).NotEmpty().MaximumLength(ActKindLimits.NameLength);
        RuleFor(request => request.Spread).IsInEnum();
    }
}
