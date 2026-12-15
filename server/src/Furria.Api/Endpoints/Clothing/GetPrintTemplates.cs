using FastEndpoints;
using Furria.Api.Authorization;
using Furria.Application.Authorization;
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
        await Send.OkAsync(
            new GetPrintTemplatesResponse
            {
                Templates = [.. templates.Select(PrintTemplateDto.From)],
            },
            cancellation: ct
        );
    }
}

public sealed record GetPrintTemplatesResponse
{
    public required IReadOnlyList<PrintTemplateDto> Templates { get; init; }
}
