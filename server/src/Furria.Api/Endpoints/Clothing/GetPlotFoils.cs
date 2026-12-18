using FastEndpoints;
using Furria.Api.Authorization;
using Furria.Application.Authorization;
using Furria.Application.Clothing;
using Furria.Core.Clothing;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class GetPlotFoils : EndpointWithoutRequest<GetPlotFoilsResponse>
{
    private readonly PlotFoilService _plotFoilService;

    public GetPlotFoils(PlotFoilService plotFoilService)
    {
        _plotFoilService = plotFoilService;
    }

    public override void Configure()
    {
        Get("manage/clothing/foils");
        Definition.RequirePermission(FurriaPermissions.ClothingManage);
    }

    public override async Task HandleAsync(CancellationToken ct)
    {
        var foils = await _plotFoilService.FoilsAsync(ct);
        await Send.OkAsync(
            new GetPlotFoilsResponse { Foils = [.. foils.Select(ToDto)] },
            cancellation: ct
        );
    }

    private static PlotFoilSummaryDto ToDto(PlotFoilSummary foil) =>
        new()
        {
            PlotFoilId = foil.PlotFoilId,
            Name = foil.Name,
            ColourHex = foil.ColourHex,
            Material = foil.Material,
            IsInStock = foil.IsInStock,
            SortOrder = foil.SortOrder,
            IsUsedByTemplates = foil.IsUsedByTemplates,
            IsRetired = foil.IsRetired,
        };
}

public sealed record GetPlotFoilsResponse
{
    public required IReadOnlyList<PlotFoilSummaryDto> Foils { get; init; }
}

public sealed record PlotFoilSummaryDto
{
    public required int PlotFoilId { get; init; }

    public required string Name { get; init; }

    public required string ColourHex { get; init; }

    public required PlotFoilMaterial Material { get; init; }

    public required bool IsInStock { get; init; }

    public required int SortOrder { get; init; }

    public required bool IsUsedByTemplates { get; init; }

    public required bool IsRetired { get; init; }
}
