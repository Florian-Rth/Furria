using FastEndpoints;
using Furria.Api.Authorization;
using Furria.Api.Results;
using Furria.Application.Clothing;
using Furria.Core.Clothing;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class PostMyPrintLogo : Endpoint<PostMyPrintLogoRequest, PostMyPrintLogoResponse>
{
    private readonly PrintLogoService _printLogoService;

    public PostMyPrintLogo(PrintLogoService printLogoService)
    {
        _printLogoService = printLogoService;
    }

    public override void Configure()
    {
        Post("clothing/logos");
        Definition.RequireAffiliation();
    }

    public override async Task HandleAsync(PostMyPrintLogoRequest req, CancellationToken ct)
    {
        if (User.PersonId() is not { } personId)
        {
            await Send.UnauthorizedAsync(ct);
            return;
        }

        var result = await _printLogoService.CreateAsync(
            new PrintLogoCommand
            {
                OwnerGroupId = null,
                OwnerPersonId = personId,
                Name = req.Name.Trim(),
                Kind = req.Kind,
                SvgMarkup = req.SvgMarkup,
                CreatedByPersonId = personId,
            },
            ct
        );
        if (!result.IsSuccess)
        {
            await HttpContext.Response.SendFailureAsync(result.Error, ct);
            return;
        }

        await Send.OkAsync(
            new PostMyPrintLogoResponse { PrintLogoId = result.Value },
            cancellation: ct
        );
    }
}

public sealed record PostMyPrintLogoRequest
{
    public required string Name { get; init; }

    public required PrintLogoKind Kind { get; init; }

    public string? SvgMarkup { get; init; }
}

public sealed class PostMyPrintLogoValidator : Validator<PostMyPrintLogoRequest>
{
    public PostMyPrintLogoValidator()
    {
        this.LogoSettings(request => new PrintLogoFields(
            request.Name,
            request.Kind,
            request.SvgMarkup
        ));
    }
}

public sealed record PostMyPrintLogoResponse
{
    public required int PrintLogoId { get; init; }
}
