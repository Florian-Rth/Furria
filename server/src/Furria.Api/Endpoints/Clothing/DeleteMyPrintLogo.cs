using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Results;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class DeleteMyPrintLogo : Endpoint<DeleteMyPrintLogoRequest>
{
    private readonly PrintLogoService _printLogoService;

    public DeleteMyPrintLogo(PrintLogoService printLogoService)
    {
        _printLogoService = printLogoService;
    }

    public override void Configure()
    {
        Delete("clothing/logos/{printLogoId}");
        Definition.RequireAffiliation();
    }

    public override async Task HandleAsync(DeleteMyPrintLogoRequest req, CancellationToken ct)
    {
        if (User.PersonId() is not { } personId)
        {
            await Send.UnauthorizedAsync(ct);
            return;
        }

        var result = await _printLogoService.HideOwnLogoAsync(personId, req.PrintLogoId, ct);
        if (!result.IsSuccess)
        {
            await HttpContext.Response.SendFailureAsync(result.Error, ct);
            return;
        }

        await Send.NoContentAsync(ct);
    }
}

public sealed record DeleteMyPrintLogoRequest
{
    [RouteParam]
    public required int PrintLogoId { get; init; }
}

public sealed class DeleteMyPrintLogoValidator : Validator<DeleteMyPrintLogoRequest>
{
    public DeleteMyPrintLogoValidator()
    {
        RuleFor(request => request.PrintLogoId).GreaterThan(0);
    }
}
