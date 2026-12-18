using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Results;
using Furria.Application.Authorization;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class PostPrintTemplate
    : Endpoint<PostPrintTemplateRequest, PostPrintTemplateResponse>
{
    private readonly PrintTemplateService _printTemplateService;

    public PostPrintTemplate(PrintTemplateService printTemplateService)
    {
        _printTemplateService = printTemplateService;
    }

    public override void Configure()
    {
        Post("manage/clothing/templates");
        Definition.RequirePermission(FurriaPermissions.ClothingManage);
    }

    public override async Task HandleAsync(PostPrintTemplateRequest req, CancellationToken ct)
    {
        var result = await _printTemplateService.CreateAsync(
            PrintRules.ToSettings(PostPrintTemplateValidator.FieldsOf(req)),
            ct
        );
        if (!result.IsSuccess)
        {
            await HttpContext.Response.SendFailureAsync(result.Error, ct);
            return;
        }

        await Send.OkAsync(
            new PostPrintTemplateResponse { PrintTemplateId = result.Value },
            cancellation: ct
        );
    }
}

public sealed record PostPrintTemplateRequest
{
    public required string Name { get; init; }

    public required int SortOrder { get; init; }

    public required bool IsActive { get; init; }

    public required IReadOnlyList<PrintTemplateSlotDataDto> Slots { get; init; }
}

public sealed class PostPrintTemplateValidator : Validator<PostPrintTemplateRequest>
{
    public PostPrintTemplateValidator()
    {
        RuleFor(request => request.Slots).NotNull();
        this.TemplateSettings(FieldsOf);
    }

    internal static PrintTemplateFields FieldsOf(PostPrintTemplateRequest request) =>
        new(request.Name, request.SortOrder, request.IsActive, request.Slots ?? []);
}

public sealed record PostPrintTemplateResponse
{
    public required int PrintTemplateId { get; init; }
}
