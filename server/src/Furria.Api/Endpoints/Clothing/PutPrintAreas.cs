using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Results;
using Furria.Application.Authorization;
using Furria.Application.Clothing;
using Furria.Core.Clothing;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class PutPrintAreas : Endpoint<PutPrintAreasRequest>
{
    private readonly PrintAreaService _printAreaService;

    public PutPrintAreas(PrintAreaService printAreaService)
    {
        _printAreaService = printAreaService;
    }

    public override void Configure()
    {
        Put("manage/clothing/articles/{clothingArticleId}/print-areas");
        Definition.RequirePermission(FurriaPermissions.ClothingManage);
    }

    public override async Task HandleAsync(PutPrintAreasRequest req, CancellationToken ct)
    {
        var result = await _printAreaService.ReplaceAsync(
            new PrintAreasCommand
            {
                ClothingArticleId = req.ClothingArticleId,
                Areas = [.. PutPrintAreasValidator.AreasOf(req).Select(PrintRules.Trimmed)],
            },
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

public sealed record PutPrintAreasRequest
{
    [RouteParam]
    public required int ClothingArticleId { get; init; }

    public required IReadOnlyList<PrintAreaDataDto> Areas { get; init; }
}

public sealed record PrintAreaDataDto
{
    public required string Name { get; init; }

    public required PrintSide Side { get; init; }

    public required PrintPlacement Placement { get; init; }

    public required double RectLeft { get; init; }

    public required double RectTop { get; init; }

    public required double RectWidth { get; init; }

    public required double RectHeight { get; init; }

    public required int MaxWidthMm { get; init; }

    public required int MaxHeightMm { get; init; }
}

public sealed class PutPrintAreasValidator : Validator<PutPrintAreasRequest>
{
    public PutPrintAreasValidator()
    {
        RuleFor(request => request.ClothingArticleId).GreaterThan(0);
        RuleFor(request => request.Areas).NotNull();
        this.Areas(AreasOf);
    }

    internal static IReadOnlyList<PrintAreaSettings> AreasOf(PutPrintAreasRequest request) =>
        [
            .. (request.Areas ?? []).Select(area => new PrintAreaSettings
            {
                Name = area.Name ?? "",
                Side = area.Side,
                Placement = area.Placement,
                RectLeft = area.RectLeft,
                RectTop = area.RectTop,
                RectWidth = area.RectWidth,
                RectHeight = area.RectHeight,
                MaxWidthMm = area.MaxWidthMm,
                MaxHeightMm = area.MaxHeightMm,
            }),
        ];
}
