using FastEndpoints;
using Furria.Api.Authorization;
using Furria.Application.Authorization;
using Furria.Core.Clothing;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class PostPlotFoil : Endpoint<PostPlotFoilRequest, PostPlotFoilResponse>
{
    private readonly PlotFoilService _plotFoilService;

    public PostPlotFoil(PlotFoilService plotFoilService)
    {
        _plotFoilService = plotFoilService;
    }

    public override void Configure()
    {
        Post("manage/clothing/foils");
        Definition.RequirePermission(FurriaPermissions.ClothingManage);
    }

    public override async Task HandleAsync(PostPlotFoilRequest req, CancellationToken ct)
    {
        var plotFoilId = await _plotFoilService.CreateAsync(
            PrintRules.ToSettings(PostPlotFoilValidator.FieldsOf(req)),
            ct
        );
        await Send.OkAsync(new PostPlotFoilResponse { PlotFoilId = plotFoilId }, cancellation: ct);
    }
}

public sealed record PostPlotFoilRequest
{
    public required string Name { get; init; }

    public required string ColourHex { get; init; }

    public required PlotFoilMaterial Material { get; init; }

    public required bool IsInStock { get; init; }

    public required int SortOrder { get; init; }
}

public sealed class PostPlotFoilValidator : Validator<PostPlotFoilRequest>
{
    public PostPlotFoilValidator()
    {
        this.FoilSettings(FieldsOf);
    }

    internal static PlotFoilFields FieldsOf(PostPlotFoilRequest request) =>
        new(
            request.Name,
            request.ColourHex,
            request.Material,
            request.IsInStock,
            request.SortOrder
        );
}

public sealed record PostPlotFoilResponse
{
    public required int PlotFoilId { get; init; }
}
