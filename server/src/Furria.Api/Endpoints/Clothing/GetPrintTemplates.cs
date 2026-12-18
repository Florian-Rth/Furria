using FastEndpoints;
using Furria.Api.Authorization;
using Furria.Application.Authorization;
using Furria.Core.Clothing;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class GetPrintTemplates : EndpointWithoutRequest<GetPrintTemplatesResponse>
{
    private readonly PrintTemplateService _printTemplateService;

    public GetPrintTemplates(PrintTemplateService printTemplateService)
    {
        _printTemplateService = printTemplateService;
    }

    public override void Configure()
    {
        Get("manage/clothing/templates");
        Definition.RequirePermission(FurriaPermissions.ClothingManage);
    }

    public override async Task HandleAsync(CancellationToken ct)
    {
        var templates = await _printTemplateService.TemplatesAsync(ct);
        var referenceAreas = await _printTemplateService.ReferenceAreasAsync(ct);
        await Send.OkAsync(
            new GetPrintTemplatesResponse
            {
                Templates = [.. templates.Select(PrintTemplateDto.From)],
                ReferenceAreas =
                [
                    .. referenceAreas.Select(area => new PrintReferenceAreaDto
                    {
                        Placement = area.Placement,
                        ArticleName = area.ArticleName,
                        ColourHex = area.ColourHex,
                        MaxWidthMm = area.MaxWidthMm,
                        MaxHeightMm = area.MaxHeightMm,
                    }),
                ],
            },
            cancellation: ct
        );
    }
}

public sealed record GetPrintTemplatesResponse
{
    public required IReadOnlyList<PrintTemplateDto> Templates { get; init; }

    public required IReadOnlyList<PrintReferenceAreaDto> ReferenceAreas { get; init; }
}

public sealed record PrintReferenceAreaDto
{
    public required PrintPlacement Placement { get; init; }

    public required string ArticleName { get; init; }

    public required string? ColourHex { get; init; }

    public required int MaxWidthMm { get; init; }

    public required int MaxHeightMm { get; init; }
}
