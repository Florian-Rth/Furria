using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Results;
using Furria.Application.Authorization;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class DeleteClubPrintLogo : Endpoint<DeleteClubPrintLogoRequest>
{
    private readonly PrintLogoService _printLogoService;

    public DeleteClubPrintLogo(PrintLogoService printLogoService)
    {
        _printLogoService = printLogoService;
    }

    public override void Configure()
    {
        Delete("manage/clothing/club-logos/{printLogoId}");
        Definition.RequirePermission(FurriaPermissions.ClothingManage);
    }

    public override async Task HandleAsync(DeleteClubPrintLogoRequest req, CancellationToken ct)
    {
        var result = await _printLogoService.HideClubLogoAsync(req.PrintLogoId, ct);
        if (!result.IsSuccess)
        {
            await HttpContext.Response.SendFailureAsync(result.Error, ct);
            return;
        }

        await Send.NoContentAsync(ct);
    }
}

public sealed record DeleteClubPrintLogoRequest
{
    [RouteParam]
    public required int PrintLogoId { get; init; }
}

public sealed class DeleteClubPrintLogoValidator : Validator<DeleteClubPrintLogoRequest>
{
    public DeleteClubPrintLogoValidator()
    {
        RuleFor(request => request.PrintLogoId).GreaterThan(0);
    }
}
