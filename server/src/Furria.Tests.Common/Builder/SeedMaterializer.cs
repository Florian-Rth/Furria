using Furria.Infrastructure.Persistence;
using Microsoft.Extensions.DependencyInjection;

namespace Furria.Tests.Common.Builder;

internal static class SeedMaterializer
{
    internal static async Task<SeededRegistry> MaterializeAsync(
        IServiceScopeFactory scopeFactory,
        SeedContextBuilder recorded,
        string password,
        CancellationToken ct
    )
    {
        await using var scope = scopeFactory.CreateAsyncScope();
        var dbContext = scope.ServiceProvider.GetRequiredService<AppDbContext>();

        var identity = await IdentitySeedMaterializer.InsertAsync(
            scope.ServiceProvider,
            dbContext,
            recorded.RecordedIdentity,
            password,
            ct
        );
        var groups = await GroupSeedMaterializer.InsertAsync(
            dbContext,
            recorded.RecordedGroups,
            identity.PersonIds,
            ct
        );
        var roles = await RoleSeedMaterializer.InsertAsync(
            dbContext,
            recorded.RecordedRoles,
            identity.PersonIds,
            ct
        );

        var club = await ClubSeedMaterializer.InsertAsync(
            dbContext,
            recorded.RecordedClub,
            identity.PersonIds,
            groups.GroupIds,
            roles.RoleIds,
            ct
        );

        var gallery = await GallerySeedMaterializer.InsertAsync(
            dbContext,
            recorded.RecordedGallery,
            identity.PersonIds,
            club.CalendarEntryIds.Concat(club.EventIds)
                .ToDictionary(entry => entry.Key, entry => entry.Value, StringComparer.Ordinal),
            scope.ServiceProvider.GetRequiredService<TimeProvider>().GetUtcNow(),
            ct
        );

        var news = await NewsSeedMaterializer.InsertAsync(
            dbContext,
            recorded.RecordedNews,
            new NewsSeedReferences(
                identity.PersonIds,
                groups.GroupIds,
                club.EventIds,
                gallery.AlbumIds
            ),
            scope.ServiceProvider.GetRequiredService<TimeProvider>().GetUtcNow(),
            ct
        );

        var beerList = await BeerListSeedMaterializer.InsertAsync(
            dbContext,
            recorded.RecordedBeerList,
            identity.PersonIds,
            scope.ServiceProvider.GetRequiredService<TimeProvider>().GetUtcNow(),
            ct
        );

        var groupMatcher = await GroupMatcherSeedMaterializer.InsertAsync(
            dbContext,
            recorded.RecordedGroupMatcher,
            groups.GroupIds,
            scope.ServiceProvider.GetRequiredService<TimeProvider>().GetUtcNow(),
            ct
        );

        var intakes = await IntakeSeedMaterializer.InsertAsync(
            dbContext,
            recorded.RecordedIntakes,
            identity.PersonIds,
            groups.GroupIds,
            scope.ServiceProvider.GetRequiredService<TimeProvider>().GetUtcNow(),
            ct
        );

        var clothing = await ClothingSeedMaterializer.InsertAsync(
            dbContext,
            recorded.RecordedClothing,
            groups.GroupIds,
            identity.PersonIds,
            scope.ServiceProvider.GetRequiredService<TimeProvider>().GetUtcNow(),
            ct
        );

        return new SeededRegistry(
            identity,
            groups,
            roles,
            club,
            gallery,
            news,
            beerList,
            groupMatcher,
            intakes,
            clothing
        );
    }
}
