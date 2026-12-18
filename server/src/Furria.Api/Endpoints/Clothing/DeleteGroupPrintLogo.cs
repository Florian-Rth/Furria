using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Results;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class DeleteGroupPrintLogo : Endpoint<DeleteGroupPrintLogoRequest>
{
    private readonly PrintLogoService _printLogoService;
    private readonly PrintLogoKeepers _keepers;

    public DeleteGroupPrintLogo(PrintLogoService printLogoService, PrintLogoKeepers keepers)
    {
        _printLogoService = printLogoService;
        _keepers = keepers;
    }

    public override void Configure()
    {
        Delete("groups/{groupId}/print-logos/{printLogoId}");
    }

    public override async Task HandleAsync(DeleteGroupPrintLogoRequest req, CancellationToken ct)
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

        var result = await _printLogoService.HideGroupLogoAsync(req.GroupId, req.PrintLogoId, ct);
        if (!result.IsSuccess)
        {
            await HttpContext.Response.SendFailureAsync(result.Error, ct);
            return;
        }

        await Send.NoContentAsync(ct);
    }
}

public sealed record DeleteGroupPrintLogoRequest
{
    [RouteParam]
    public required int GroupId { get; init; }

    [RouteParam]
    public required int PrintLogoId { get; init; }
}

public sealed class DeleteGroupPrintLogoValidator : Validator<DeleteGroupPrintLogoRequest>
{
    public DeleteGroupPrintLogoValidator()
    {
        RuleFor(request => request.GroupId).GreaterThan(0);
        RuleFor(request => request.PrintLogoId).GreaterThan(0);
    }
}
