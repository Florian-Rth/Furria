using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Results;
using Furria.Application.Authorization;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class DeletePrintTemplate : Endpoint<DeletePrintTemplateRequest>
{
    private readonly PrintTemplateService _printTemplateService;

    public DeletePrintTemplate(PrintTemplateService printTemplateService)
    {
        _printTemplateService = printTemplateService;
    }

    public override void Configure()
    {
        Delete("manage/clothing/templates/{printTemplateId}");
        Definition.RequirePermission(FurriaPermissions.ClothingManage);
    }

    public override async Task HandleAsync(DeletePrintTemplateRequest req, CancellationToken ct)
    {
        var result = await _printTemplateService.DeleteAsync(req.PrintTemplateId, ct);
        if (!result.IsSuccess)
        {
            await HttpContext.Response.SendFailureAsync(result.Error, ct);
            return;
        }

        await Send.NoContentAsync(ct);
    }
}

public sealed record DeletePrintTemplateRequest
{
    [RouteParam]
    public required int PrintTemplateId { get; init; }
}

public sealed class DeletePrintTemplateValidator : Validator<DeletePrintTemplateRequest>
{
    public DeletePrintTemplateValidator()
    {
        RuleFor(request => request.PrintTemplateId).GreaterThan(0);
    }
}
