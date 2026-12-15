using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Results;
using Furria.Application.Authorization;
using Furria.Application.Clothing;
using Furria.Core.Clothing;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class PutPlotFoil : Endpoint<PutPlotFoilRequest>
{
    private readonly PlotFoilService _plotFoilService;

    public PutPlotFoil(PlotFoilService plotFoilService)
    {
        _plotFoilService = plotFoilService;
    }

    public override void Configure()
    {
        Put("manage/clothing/foils/{plotFoilId}");
        Definition.RequirePermission(FurriaPermissions.ClothingManage);
    }

    public override async Task HandleAsync(PutPlotFoilRequest req, CancellationToken ct)
    {
        var result = await _plotFoilService.UpdateAsync(
            new PlotFoilUpdateCommand
            {
                PlotFoilId = req.PlotFoilId,
                Settings = PrintRules.ToSettings(PutPlotFoilValidator.FieldsOf(req)),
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

public sealed record PutPlotFoilRequest
{
    [RouteParam]
    public required int PlotFoilId { get; init; }

    public required string Name { get; init; }

    public required string ColourHex { get; init; }

    public required PlotFoilMaterial Material { get; init; }

    public required bool IsInStock { get; init; }

    public required int SortOrder { get; init; }
}

public sealed class PutPlotFoilValidator : Validator<PutPlotFoilRequest>
{
    public PutPlotFoilValidator()
    {
        RuleFor(request => request.PlotFoilId).GreaterThan(0);
        this.FoilSettings(FieldsOf);
    }

    internal static PlotFoilFields FieldsOf(PutPlotFoilRequest request) =>
        new(
            request.Name,
            request.ColourHex,
            request.Material,
            request.IsInStock,
            request.SortOrder
        );
}
