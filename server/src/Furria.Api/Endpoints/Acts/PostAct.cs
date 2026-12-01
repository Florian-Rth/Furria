using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Results;
using Furria.Application.RunningOrders;
using Furria.Core.Club;
using Furria.Core.Studio;
using Furria.Infrastructure.RunningOrders;

namespace Furria.Api.Endpoints.Acts;

public sealed class PostAct : Endpoint<PostActRequest, PostActResponse>
{
    private readonly ActService _actService;
    private readonly ActAccess _actAccess;

    public PostAct(ActService actService, ActAccess actAccess)
    {
        _actService = actService;
        _actAccess = actAccess;
    }

    public override void Configure()
    {
        Post("acts");
    }

    public override async Task HandleAsync(PostActRequest req, CancellationToken ct)
    {
        var accountId = User.AccountId();
        if (accountId is null)
        {
            await Send.UnauthorizedAsync(ct);
            return;
        }

        var scope = await _actAccess.ScopeOfAsync(accountId.Value, ct);
        if (scope is null)
        {
            await Send.ForbiddenAsync(ct);
            return;
        }

        var result = await _actService.CreateAsync(scope, ToCommand(req), ct);
        if (!result.IsSuccess)
        {
            await HttpContext.Response.SendFailureAsync(result.Error, ct);
            return;
        }

        await Send.OkAsync(new PostActResponse { ActId = result.Value }, cancellation: ct);
    }

    private static CreateActCommand ToCommand(PostActRequest req) =>
        new()
        {
            Facts = new()
            {
                Name = req.Name,
                GroupId = req.GroupId,
                ActKindId = req.ActKindId,
                SessionYear = req.SessionYear,
                Wishes = [.. req.Wishes.Select(wish => wish.ToInput())],
            },
            SpotHolderIds = req.SpotHolderIds,
        };
}

public sealed record PostActRequest
{
    public required string Name { get; init; }

    public required int? GroupId { get; init; }

    public required int? ActKindId { get; init; }

    public required int? SessionYear { get; init; }

    public required IReadOnlyList<ActWishDataDto> Wishes { get; init; }

    public required IReadOnlyList<int> SpotHolderIds { get; init; }
}

public sealed class PostActValidator : Validator<PostActRequest>
{
    public PostActValidator()
    {
        RuleFor(request => request.Name)
            .Must(name => !string.IsNullOrWhiteSpace(name))
            .WithMessage(ActLimits.NameMissingMessage)
            .MaximumLength(ActLimits.NameLength);
        RuleFor(request => request.Wishes).NotNull();
        RuleFor(request => request.SessionYear)
            .GreaterThanOrEqualTo(ClubSession.EarliestSessionYear);
        RuleFor(request => request.ActKindId).GreaterThan(0);
        RuleFor(request => request.SpotHolderIds)
            .Cascade(CascadeMode.Stop)
            .NotNull()
            .Must(personIds => personIds.Count <= Spot.MostPerAct)
            .Must(personIds => personIds.Distinct().Count() == personIds.Count);
        RuleForEach(request => request.SpotHolderIds).GreaterThan(0);
    }
}

public sealed record PostActResponse
{
    public required int ActId { get; init; }
}
