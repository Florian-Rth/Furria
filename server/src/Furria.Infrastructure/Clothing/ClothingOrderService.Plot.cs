using System.Diagnostics.Contracts;
using Furria.Application.Results;
using Furria.Core.Clothing;
using Microsoft.EntityFrameworkCore;

namespace Furria.Infrastructure.Clothing;

public sealed partial class ClothingOrderService
{
    public Task<Result> MarkPlotStartedAsync(int clothingOrderLineId, CancellationToken ct) =>
        MarkPlotAsync(LineOf(clothingOrderLineId), StartPlot, ct);

    public Task<Result> MarkPrintedAsync(int clothingOrderLineId, CancellationToken ct) =>
        MarkPlotAsync(LineOf(clothingOrderLineId), Press, ct);

    public Task<Result> UndoPlotStartedAsync(int clothingOrderLineId, CancellationToken ct) =>
        MarkPlotAsync(LineOf(clothingOrderLineId), UnstartPlot, ct);

    public Task<Result> UndoPrintedAsync(int clothingOrderLineId, CancellationToken ct) =>
        MarkPlotAsync(LineOf(clothingOrderLineId), Unpress, ct);

    private IQueryable<ClothingOrderLine> LineOf(int clothingOrderLineId) =>
        _dbContext.ClothingOrderLines.Where(line => line.Id == clothingOrderLineId);

    private async Task<Result> MarkPlotAsync(
        IQueryable<ClothingOrderLine> lines,
        Func<ClothingOrderLine, DateTimeOffset, Result> mark,
        CancellationToken ct
    )
    {
        var target = await lines
            .Select(line => new { line.ClothingVariantId, line.ClothingOrderId })
            .SingleOrDefaultAsync(ct);
        if (target is null)
            return Result.NotFound(PrintMessages.UnknownPlotLine);

        await using var transaction = await _dbContext.Database.BeginTransactionAsync(ct);
        await _stockLedger.LockVariantsAsync([target.ClothingVariantId], ct);
        await _stockLedger.LockOrderAsync(target.ClothingOrderId, ct);
        var line = await lines.SingleAsync(ct);
        var wasReady = line.ReadyAt is not null;
        var marked = mark(line, _timeProvider.GetUtcNow());
        if (!marked.IsSuccess)
            return marked;

        await _dbContext.SaveChangesAsync(ct);
        if (!wasReady && line.ReadyAt is not null)
            await _pushes.StageReadyAsync([line.Id], ct);
        await transaction.CommitAsync(ct);
        return Result.Success();
    }

    private static Result StartPlot(ClothingOrderLine line, DateTimeOffset now)
    {
        var plottable = PlottableCheck(line);
        if (!plottable.IsSuccess)
            return plottable;

        line.PlotStartedAt ??= now;
        return Result.Success();
    }

    private static Result Press(ClothingOrderLine line, DateTimeOffset now)
    {
        var plottable = PlottableCheck(line);
        if (!plottable.IsSuccess)
            return plottable;
        if (!line.HoldsUnit)
            return Result.Conflict(PrintMessages.PrintNeedsUnit);
        if (line.PrintedAt is not null)
            return Result.Success();

        line.PlotStartedAt ??= now;
        line.PrintedAt = now;
        LineReadiness.Settle(line, now);
        return Result.Success();
    }

    private static Result UnstartPlot(ClothingOrderLine line, DateTimeOffset _)
    {
        var plottable = PlottableCheck(line);
        if (!plottable.IsSuccess)
            return plottable;
        if (line.PrintedAt is not null)
            return Result.Conflict(PrintMessages.UndoPrintedFirst);

        line.PlotStartedAt = null;
        return Result.Success();
    }

    private static Result Unpress(ClothingOrderLine line, DateTimeOffset _)
    {
        var plottable = PlottableCheck(line);
        if (!plottable.IsSuccess)
            return plottable;

        line.PrintedAt = null;
        LineReadiness.Unsettle(line);
        return Result.Success();
    }

    [Pure]
    private static Result PlottableCheck(ClothingOrderLine line)
    {
        if (line.ClothingDesignId is null)
            return Result.Conflict(PrintMessages.LineNotPersonalised);

        return line.State == ClothingOrderLineState.Open
            ? Result.Success()
            : Result.Conflict(PrintMessages.PlotLineNotOpen);
    }
}
