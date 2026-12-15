using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Results;
using Furria.Application.Authorization;
using Furria.Application.Clothing;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class PutPrintTemplate : Endpoint<PutPrintTemplateRequest>
{
    private readonly PrintTemplateService _printTemplateService;

    public PutPrintTemplate(PrintTemplateService printTemplateService)
    {
        _printTemplateService = printTemplateService;
    }

    public override void Configure()
    {
        Put("manage/clothing/templates/{printTemplateId}");
        Definition.RequirePermission(FurriaPermissions.ClothingManage);
    }

    public override async Task HandleAsync(PutPrintTemplateRequest req, CancellationToken ct)
    {
        var result = await _printTemplateService.UpdateAsync(
            new PrintTemplateUpdateCommand
            {
                PrintTemplateId = req.PrintTemplateId,
                Settings = PrintRules.ToSettings(PutPrintTemplateValidator.FieldsOf(req)),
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

public sealed record PutPrintTemplateRequest
{
    [RouteParam]
    public required int PrintTemplateId { get; init; }

    public required string Name { get; init; }

    public required int SortOrder { get; init; }

    public required bool IsActive { get; init; }

    public required IReadOnlyList<PrintTemplateSlotDataDto> Slots { get; init; }
}

public sealed class PutPrintTemplateValidator : Validator<PutPrintTemplateRequest>
{
    public PutPrintTemplateValidator()
    {
        RuleFor(request => request.PrintTemplateId).GreaterThan(0);
        RuleFor(request => request.Slots).NotNull();
        this.TemplateSettings(FieldsOf);
    }

    internal static PrintTemplateFields FieldsOf(PutPrintTemplateRequest request) =>
        new(request.Name, request.SortOrder, request.IsActive, request.Slots ?? []);
}
