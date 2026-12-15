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
            .Where(line => lineIds.Contains(line.Id) && line.Order!.PersonId != null)
            .Where(LineReadiness.ReadyLine)
            .OrderBy(line => line.Id)
            .Select(line => new
            {
                line.ClothingOrderId,
                PersonId = line.Order!.PersonId!.Value,
                line.Variant!.Article!.Name,
            })
            .ToListAsync(ct);
        if (readyLines.Count == 0)
            return;

        var personIds = readyLines.Select(line => line.PersonId).Distinct().ToList();
        var accounts = await ListeningAccounts(
                _dbContext.Users.Where(account =>
                    account.PersonId != null && personIds.Contains(account.PersonId.Value)
                ),
                PushTopic.ClothingOrders
            )
            .Select(account => new { account.Id, PersonId = account.PersonId!.Value })
            .ToListAsync(ct);
        var now = _timeProvider.GetUtcNow();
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
        var wardenIds = PermissionHolderQuery.PersonIdsHolding(
            _dbContext,
            FurriaPermissions.ClothingManage,
            ClubClock.DayOf(now)
        );
        var accountIds = await ListeningAccounts(
                _dbContext.Users.Where(account =>
                    account.PersonId != null
                    && account.PersonId != order.PersonId
                    && wardenIds.Contains(account.PersonId.Value)
                ),
                PushTopic.ClothingDesk
            )
            .Select(account => account.Id)
            .ToListAsync(ct);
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
