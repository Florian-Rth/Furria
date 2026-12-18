using Furria.Application.Authorization;
using Furria.Core.Clothing;
using Furria.Core.Club;
using Furria.Core.Push;
using Furria.Infrastructure.Authorization;
using Furria.Infrastructure.Persistence;
using Furria.Infrastructure.Push;
using Microsoft.EntityFrameworkCore;

namespace Furria.Infrastructure.Clothing;

public sealed class ClothingPushes
{
    private readonly AppDbContext _dbContext;
    private readonly TimeProvider _timeProvider;

    public ClothingPushes(AppDbContext dbContext, TimeProvider timeProvider)
    {
        _dbContext = dbContext;
        _timeProvider = timeProvider;
    }

    public async Task StageReadyAsync(IEnumerable<int> clothingOrderLineIds, CancellationToken ct)
    {
        var lineIds = clothingOrderLineIds.Distinct().ToList();
        if (lineIds.Count == 0)
            return;

        var readyLines = await _dbContext
            .ClothingOrderLines.AsNoTracking()
            .Where(line =>
                lineIds.Contains(line.Id)
                && line.ReadyNotifiedAt == null
                && line.Order!.PersonId != null
            )
            .Where(LineReadiness.ReadyLine)
            .OrderBy(line => line.Id)
            .Select(line => new
            {
                line.Id,
                line.ClothingOrderId,
                PersonId = line.Order!.PersonId!.Value,
                line.Variant!.Article!.Name,
            })
            .ToListAsync(ct);
        if (readyLines.Count == 0)
            return;

        var now = _timeProvider.GetUtcNow();
        await MarkNotifiedAsync([.. readyLines.Select(line => line.Id)], now, ct);
        var personIds = readyLines.Select(line => line.PersonId).Distinct().ToList();
        var accounts = await ListeningAccounts(
                _dbContext.Users.Where(account =>
                    account.PersonId != null && personIds.Contains(account.PersonId.Value)
                ),
                PushTopic.ClothingOrders
            )
            .Select(account => new { account.Id, PersonId = account.PersonId!.Value })
            .ToListAsync(ct);
        foreach (var order in readyLines.GroupBy(line => (line.ClothingOrderId, line.PersonId)))
        {
            var names = order.Select(line => line.Name).ToList();
            _dbContext.OutboxPushes.AddRange(
                accounts
                    .Where(account => account.PersonId == order.Key.PersonId)
                    .Select(account =>
                        ClothingPushMessages.Ready(
                            order.Key.ClothingOrderId,
                            names,
                            account.Id,
                            now
                        )
                    )
            );
        }
        await _dbContext.SaveChangesAsync(ct);
    }

    public async Task StageNewOrderAsync(int clothingOrderId, CancellationToken ct)
    {
        var order = await _dbContext
            .ClothingOrders.AsNoTracking()
            .Where(row => row.Id == clothingOrderId && row.Person != null)
            .Select(row => new
            {
                row.PersonId,
                row.Person!.FirstName,
                row.Person.LastName,
                Pieces = row.Lines.Count,
            })
            .SingleOrDefaultAsync(ct);
        if (order is null)
            return;

        var now = _timeProvider.GetUtcNow();
        var accountIds = await DeskAccountIdsAsync(order.PersonId, now, ct);
        _dbContext.OutboxPushes.AddRange(
            accountIds.Select(accountId =>
                ClothingPushMessages.NewOrder(
                    clothingOrderId,
                    $"{order.FirstName} {order.LastName}",
                    order.Pieces,
                    accountId,
                    now
                )
            )
        );
        await _dbContext.SaveChangesAsync(ct);
    }

    public async Task StageBatchDeadlineAsync(int clothingBatchId, CancellationToken ct)
    {
        var batch = await _dbContext
            .ClothingBatches.AsNoTracking()
            .Where(row => row.Id == clothingBatchId)
            .Select(row => new
            {
                row.Title,
                Pieces = _dbContext.ClothingOrderLines.Count(line =>
                    line.ClothingBatchId == row.Id && line.State != ClothingOrderLineState.Cancelled
                ),
                Stock = row.StockQuantities.Sum(quantity => quantity.Quantity),
            })
            .SingleAsync(ct);
        var now = _timeProvider.GetUtcNow();
        var accountIds = await DeskAccountIdsAsync(null, now, ct);
        _dbContext.OutboxPushes.AddRange(
            accountIds.Select(accountId =>
                ClothingPushMessages.BatchDeadline(
                    clothingBatchId,
                    batch.Title,
                    batch.Pieces + batch.Stock,
                    accountId,
                    now
                )
            )
        );
        await _dbContext.SaveChangesAsync(ct);
    }

    private Task<int> MarkNotifiedAsync(
        IReadOnlyList<int> clothingOrderLineIds,
        DateTimeOffset now,
        CancellationToken ct
    ) =>
        _dbContext
            .ClothingOrderLines.Where(line => clothingOrderLineIds.Contains(line.Id))
            .ExecuteUpdateAsync(
                setters => setters.SetProperty(line => line.ReadyNotifiedAt, now),
                ct
            );

    private Task<List<int>> DeskAccountIdsAsync(
        int? exceptPersonId,
        DateTimeOffset now,
        CancellationToken ct
    )
    {
        var wardenIds = PermissionHolderQuery.PersonIdsHolding(
            _dbContext,
            FurriaPermissions.ClothingManage,
            ClubClock.DayOf(now)
        );
        return ListeningAccounts(
                _dbContext.Users.Where(account =>
                    account.PersonId != null
                    && account.PersonId != exceptPersonId
                    && wardenIds.Contains(account.PersonId.Value)
                ),
                PushTopic.ClothingDesk
            )
            .Select(account => account.Id)
            .ToListAsync(ct);
    }

    private IQueryable<Identity.Account> ListeningAccounts(
        IQueryable<Identity.Account> accounts,
        PushTopic topic
    ) =>
        accounts
            .AsNoTracking()
            .Where(account => !account.IsDisabled)
            .ListeningTo(_dbContext, topic)
            .OrderBy(account => account.Id);
}
