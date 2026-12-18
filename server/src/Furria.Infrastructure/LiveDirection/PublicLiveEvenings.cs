using System.Diagnostics.Contracts;
using Furria.Application.LiveDirection;
using Furria.Core.LiveDirection;
using Furria.Core.Website;
using Furria.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Furria.Infrastructure.LiveDirection;

internal static class PublicLiveEvenings
{
    internal static async Task<PublicLiveEveningDetails> PublicEveningOfAsync(
        this AppDbContext dbContext,
        PublicEveningHead head,
        IReadOnlyList<int> order,
        CancellationToken ct
    )
    {
        var acts = await dbContext
            .Acts.AsNoTracking()
            .Where(act => order.Contains(act.Id))
            .Select(act => new PublicAct(
                act.Id,
                act.Name,
                act.Group == null ? null : act.Group.Name
            ))
            .ToDictionaryAsync(act => act.ActId, ct);
        var lines = head.State is { } state
            ? LiveStateMachine.LinesOf(state, order)
            : LiveEveningOrders.NothingRunOf(order);

        return new PublicLiveEveningDetails
        {
            EventId = head.EventId,
            Title = head.Title,
            StartsAt = head.StartsAt,
            EventPath = WebsiteAddress.EventPathOf(head.EventId, head.Title),
            IsTrial = head.IsTrial,
            Phase = head.State?.Phase,
            Version = head.Version,
            Lines =
            [
                .. lines
                    .Where(line => acts.ContainsKey(line.ActId))
                    .Select(line => PublicLineOf(line, acts[line.ActId])),
            ],
        };
    }

    [Pure]
    private static PublicLiveLineDetails PublicLineOf(LiveLine line, PublicAct act) =>
        new()
        {
            ActId = act.ActId,
            Name = act.Name,
            GroupName = act.GroupName,
            State = line.State,
        };

    private sealed record PublicAct(int ActId, string Name, string? GroupName);
}
