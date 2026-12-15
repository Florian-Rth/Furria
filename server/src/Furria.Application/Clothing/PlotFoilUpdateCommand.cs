namespace Furria.Application.Clothing;

public sealed record PlotFoilUpdateCommand
{
    public required int PlotFoilId { get; init; }

    public required PlotFoilSettings Settings { get; init; }
}
