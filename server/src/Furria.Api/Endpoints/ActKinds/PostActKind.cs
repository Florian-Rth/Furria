using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Results;
using Furria.Application.RunningOrders;
using Furria.Core.RunningOrders;
using Furria.Infrastructure.RunningOrders;

namespace Furria.Api.Endpoints.ActKinds;

public sealed class PostActKind : Endpoint<PostActKindRequest, PostActKindResponse>
{
    private readonly ActKindService _actKindService;

    public PostActKind(ActKindService actKindService)
    {
        _actKindService = actKindService;
    }

    public override void Configure()
    {
        Post("act-kinds");
        Definition.RequireAnyPermission(RunningOrderKeys.Planners);
    }

    public override async Task HandleAsync(PostActKindRequest req, CancellationToken ct)
    {
        var result = await _actKindService.CreateAsync(req.Name, req.Spread, ct);
        if (!result.IsSuccess)
        {
            await HttpContext.Response.SendFailureAsync(result.Error, ct);
            return;
        }

        await Send.OkAsync(ToResponse(result.Value), cancellation: ct);
    }

    private static PostActKindResponse ToResponse(int actKindId) => new() { ActKindId = actKindId };
}

public sealed record PostActKindRequest
{
    public required string Name { get; init; }

    public required RuleStrength? Spread { get; init; }
}

public sealed class PostActKindValidator : Validator<PostActKindRequest>
{
    public PostActKindValidator()
    {
        RuleFor(request => request.Name).NotEmpty().MaximumLength(ActKindLimits.NameLength);
        RuleFor(request => request.Spread).IsInEnum();
    }
}

public sealed record PostActKindResponse
{
    public required int ActKindId { get; init; }
}
