using System.Diagnostics.Contracts;
using System.Linq.Expressions;
using Furria.Core.Clothing;
using Furria.Core.Club;
using Furria.Core.Ties;
using Furria.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Furria.Infrastructure.Clothing;

internal static class ClothingAudiences
{
    internal static async Task<List<int>> GroupIdsOfAsync(
        AppDbContext dbContext,
        int? personId,
        TimeProvider timeProvider,
        CancellationToken ct
    ) =>
        personId is null
            ? []
            : await dbContext
                .GroupMemberships.AsNoTracking()
                .Where(Conferring.GroupMemberships(ClubClock.Today(timeProvider)))
                .Where(membership => membership.PersonId == personId)
                .Select(membership => membership.GroupId)
                .Distinct()
                .ToListAsync(ct);

    [Pure]
    internal static Expression<Func<ClothingArticle, bool>> ShownTo(List<int> groupIds) =>
        article =>
            article.ArchivedAt == null
            && article.Variants.Any(variant => variant.IsActive)
            && (
                article.Audience == ClothingAudience.AllMembers
                || article.Groups.Any(link => groupIds.Contains(link.GroupId))
            );

    [Pure]
    internal static bool IsVisibleTo(ClothingArticle article, IReadOnlyCollection<int> groupIds) =>
        article.Audience == ClothingAudience.AllMembers
        || article.Groups.Any(link => groupIds.Contains(link.GroupId));
}
