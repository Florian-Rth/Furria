using FastEndpoints;
using Furria.Api.Authorization;
using Furria.Api.Results;
using Furria.Application.Authorization;
using Furria.Application.Clothing;
using Furria.Core.Clothing;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class PostClubPrintLogo
    : Endpoint<PostClubPrintLogoRequest, PostClubPrintLogoResponse>
{
    private readonly PrintLogoService _printLogoService;

    public PostClubPrintLogo(PrintLogoService printLogoService)
    {
        _printLogoService = printLogoService;
    }

    public override void Configure()
    {
        Post("manage/clothing/club-logos");
        Definition.RequirePermission(FurriaPermissions.ClothingManage);
    }

    public override async Task HandleAsync(PostClubPrintLogoRequest req, CancellationToken ct)
    {
        var result = await _printLogoService.CreateAsync(ToCommand(req), ct);
        if (!result.IsSuccess)
        {
            await HttpContext.Response.SendFailureAsync(result.Error, ct);
            return;
        }

        await Send.OkAsync(
            new PostClubPrintLogoResponse { PrintLogoId = result.Value },
            cancellation: ct
        );
    }

    private PrintLogoCommand ToCommand(PostClubPrintLogoRequest req) =>
        new()
        {
            OwnerGroupId = null,
            OwnerPersonId = null,
            Name = req.Name.Trim(),
            Kind = req.Kind,
            SvgMarkup = req.SvgMarkup,
            CreatedByPersonId = User.PersonId(),
        };
}

public sealed record PostClubPrintLogoRequest
{
    public required string Name { get; init; }

    public required PrintLogoKind Kind { get; init; }

    public string? SvgMarkup { get; init; }
}

public sealed class PostClubPrintLogoValidator : Validator<PostClubPrintLogoRequest>
{
    public PostClubPrintLogoValidator()
    {
        this.LogoSettings(request => new PrintLogoFields(
            request.Name,
            request.Kind,
            request.SvgMarkup
        ));
    }
}

public sealed record PostClubPrintLogoResponse
{
    public required int PrintLogoId { get; init; }
}
