using System.Diagnostics.Contracts;
using Furria.Application.LiveDirection;
using Furria.Application.Results;
using Furria.Core.LiveDirection;
using Furria.Infrastructure.Identity;
using Furria.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace Furria.Infrastructure.LiveDirection;

public sealed class LiveMonitorService
{
    private const string CodeIndex = "ix_live_monitor_code";
    private const int CodeAttempts = 5;
    private const string UnknownEveningMessage = "Dieser Abend ist nicht mehr live.";
    private const string UnknownCodeMessage = "Diesen Code gibt es nicht oder er ist abgelaufen.";
    private const string UnknownMonitorMessage = "Dieser Monitor ist nicht mehr verbunden.";

    private readonly AppDbContext _dbContext;
    private readonly TimeProvider _timeProvider;

    public LiveMonitorService(AppDbContext dbContext, TimeProvider timeProvider)
    {
        _dbContext = dbContext;
        _timeProvider = timeProvider;
    }

    public async Task<LiveMonitorPairingDetails> CreateAsync(CancellationToken ct)
    {
        await SweepLapsedCodesAsync(ct);
        for (var attempt = 1; ; attempt++)
        {
            try
            {
                return await InsertAsync(ct);
            }
            catch (DbUpdateException exception)
                when (attempt < CodeAttempts && IsCodeCollision(exception))
            {
                _dbContext.ChangeTracker.Clear();
            }
        }
    }

    public Task<Result<int>> PairAsync(
        int liveEveningId,
        string presentedCode,
        CancellationToken ct
    ) =>
        _dbContext.UnderLiveDirectionLockAsync(
            () => PairLockedAsync(liveEveningId, presentedCode, ct),
            ct
        );

    public async Task<Result> RemoveAsync(int liveEveningId, int monitorId, CancellationToken ct)
    {
        var removed = await _dbContext
            .LiveMonitors.Where(monitor =>
                monitor.Id == monitorId && monitor.LiveEveningId == liveEveningId
            )
            .ExecuteDeleteAsync(ct);

        return removed == 0 ? Result.NotFound(UnknownMonitorMessage) : Result.Success();
    }

    public async Task<LiveMonitorView> ReadAsync(string presentedKey, CancellationToken ct)
    {
        if (OpaqueTokenSecret.HashOf(presentedKey) is not { } keyHash)
            return LiveMonitorView.Unpaired;

        var monitor = await _dbContext
            .LiveMonitors.AsNoTracking()
            .Where(monitor => monitor.KeyHash == keyHash)
            .Select(monitor => new MonitorRow(
                monitor.Code,
                monitor.CodeExpiresAt,
                monitor.LiveEvening == null
                    ? null
                    : new PairedEvening(
                        monitor.LiveEvening.Id,
                        monitor.LiveEvening.IsTrial,
                        monitor.LiveEvening.CalendarEntryId,
                        monitor.LiveEvening.CalendarEntry!.Title,
                        monitor.LiveEvening.CalendarEntry.StartsAt,
                        monitor.LiveEvening.Phase,
                        monitor.LiveEvening.StageActId,
                        monitor.LiveEvening.Version
                    )
            ))
            .SingleOrDefaultAsync(ct);

        return monitor switch
        {
            { Evening: { } evening } => await EveningViewAsync(evening, ct),
            { Code: { } code, CodeExpiresAt: { } expiresAt }
                when expiresAt > _timeProvider.GetUtcNow() => PairingViewOf(code, expiresAt),
            _ => LiveMonitorView.Unpaired,
        };
    }

    private async Task<LiveMonitorPairingDetails> InsertAsync(CancellationToken ct)
    {
        var key = OpaqueTokenSecret.Generate(out var keyHash);
        var monitor = new LiveMonitor
        {
            Code = LiveMonitorCode.Generate(),
            KeyHash = keyHash,
            CodeExpiresAt = _timeProvider.GetUtcNow() + LiveMonitorCode.Validity,
        };
        _dbContext.LiveMonitors.Add(monitor);
        await _dbContext.SaveChangesAsync(ct);

        return new LiveMonitorPairingDetails
        {
            Code = monitor.Code,
            Key = key,
            CodeExpiresAt = monitor.CodeExpiresAt.Value,
        };
    }

    private async Task SweepLapsedCodesAsync(CancellationToken ct)
    {
        var lapsed = LapsedCodes(_timeProvider.GetUtcNow());
        if (await lapsed.AnyAsync(ct))
            await lapsed.ExecuteDeleteAsync(ct);
    }

    private IQueryable<LiveMonitor> LapsedCodes(DateTimeOffset now) =>
        _dbContext.LiveMonitors.Where(monitor => monitor.CodeExpiresAt <= now);

    private async Task<Result<int>> PairLockedAsync(
        int liveEveningId,
        string presentedCode,
        CancellationToken ct
    )
    {
        var eventId = await _dbContext
            .LiveEvenings.Where(evening => evening.Id == liveEveningId && evening.EndedAt == null)
            .Select(evening => (int?)evening.CalendarEntryId)
            .SingleOrDefaultAsync(ct);
        if (eventId is null)
            return Result<int>.NotFound(UnknownEveningMessage);

        if (LiveMonitorCode.CanonicalOf(presentedCode) is not { } code)
            return Result<int>.Validation(UnknownCodeMessage);

        var now = _timeProvider.GetUtcNow();
        var paired = await _dbContext
            .LiveMonitors.Where(monitor => monitor.Code == code && monitor.CodeExpiresAt > now)
            .ExecuteUpdateAsync(
                set =>
                    set.SetProperty(monitor => monitor.Code, (string?)null)
                        .SetProperty(monitor => monitor.CodeExpiresAt, (DateTimeOffset?)null)
                        .SetProperty(monitor => monitor.LiveEveningId, liveEveningId)
                        .SetProperty(monitor => monitor.PairedAt, now),
                ct
            );

        return paired == 0
            ? Result<int>.Validation(UnknownCodeMessage)
            : Result<int>.Success(eventId.Value);
    }

    private async Task<LiveMonitorView> EveningViewAsync(
        PairedEvening evening,
        CancellationToken ct
    ) =>
        new()
        {
            Kind = LiveMonitorViewKind.Evening,
            Code = null,
            CodeExpiresAt = null,
            Evening = await _dbContext.PublicEveningOfAsync(
                new PublicEveningHead(
                    evening.EventId,
                    evening.Title,
                    evening.StartsAt,
                    new LiveState(evening.Phase, evening.StageActId),
                    evening.Version
                ),
                evening.IsTrial
                    ? await TrialOrderAsync(evening.LiveEveningId, ct)
                    : await _dbContext.PlacedOrderOfAsync(evening.EventId, ct),
                ct
            ),
        };

    private async Task<IReadOnlyList<int>> TrialOrderAsync(
        int liveEveningId,
        CancellationToken ct
    ) =>
        await _dbContext
            .LiveEveningLines.AsNoTracking()
            .Where(line => line.LiveEveningId == liveEveningId)
            .OrderBy(line => line.Position)
            .Select(line => line.ActId)
            .ToListAsync(ct);

    [Pure]
    private static LiveMonitorView PairingViewOf(string code, DateTimeOffset expiresAt) =>
        new()
        {
            Kind = LiveMonitorViewKind.Pairing,
            Code = code,
            CodeExpiresAt = expiresAt,
            Evening = null,
        };

    [Pure]
    private static bool IsCodeCollision(DbUpdateException exception) =>
        exception.InnerException
            is PostgresException
            {
                SqlState: PostgresErrorCodes.UniqueViolation,
                ConstraintName: CodeIndex,
            };

    private sealed record MonitorRow(
        string? Code,
        DateTimeOffset? CodeExpiresAt,
        PairedEvening? Evening
    );

    private sealed record PairedEvening(
        int LiveEveningId,
        bool IsTrial,
        int EventId,
        string Title,
        DateTimeOffset StartsAt,
        LiveEveningPhase Phase,
        int? StageActId,
        int Version
    );
}
