using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Results;
using Furria.Application.Clothing;
using Furria.Core.Clothing;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class PostGroupPrintLogo
    : Endpoint<PostGroupPrintLogoRequest, PostGroupPrintLogoResponse>
{
    private readonly PrintLogoService _printLogoService;
    private readonly PrintLogoKeepers _keepers;

    public PostGroupPrintLogo(PrintLogoService printLogoService, PrintLogoKeepers keepers)
    {
        _printLogoService = printLogoService;
        _keepers = keepers;
    }

    public override void Configure()
    {
        Post("groups/{groupId}/print-logos");
    }

    public override async Task HandleAsync(PostGroupPrintLogoRequest req, CancellationToken ct)
    {
        var accountId = User.AccountId();
        if (accountId is null)
        {
            await Send.UnauthorizedAsync(ct);
            return;
        }

        if (!await _keepers.MayKeepGroupLogosAsync(accountId.Value, req.GroupId, ct))
        {
            await Send.ForbiddenAsync(ct);
            return;
        }

        var result = await _printLogoService.CreateAsync(ToCommand(req), ct);
        if (!result.IsSuccess)
        {
            await HttpContext.Response.SendFailureAsync(result.Error, ct);
            return;
        }

        await Send.OkAsync(
            new PostGroupPrintLogoResponse { PrintLogoId = result.Value },
            cancellation: ct
        );
    }

    private PrintLogoCommand ToCommand(PostGroupPrintLogoRequest req) =>
        new()
        {
            OwnerGroupId = req.GroupId,
            OwnerPersonId = null,
            Name = req.Name.Trim(),
            Kind = req.Kind,
            SvgMarkup = req.SvgMarkup,
            CreatedByPersonId = User.PersonId(),
        };
}

public sealed record PostGroupPrintLogoRequest
{
    [RouteParam]
    public required int GroupId { get; init; }

    public required string Name { get; init; }

    public required PrintLogoKind Kind { get; init; }

    public string? SvgMarkup { get; init; }
}

public sealed class PostGroupPrintLogoValidator : Validator<PostGroupPrintLogoRequest>
{
    public PostGroupPrintLogoValidator()
    {
        RuleFor(request => request.GroupId).GreaterThan(0);
        this.LogoSettings(request => new PrintLogoFields(
            request.Name,
            request.Kind,
            request.SvgMarkup
        ));
    }
}

public sealed record PostGroupPrintLogoResponse
{
    public required int PrintLogoId { get; init; }
}
