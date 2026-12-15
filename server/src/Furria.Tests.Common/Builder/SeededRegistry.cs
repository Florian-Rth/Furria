namespace Furria.Tests.Common.Builder;

internal sealed record SeededRegistry(
    SeededIdentity Identity,
    SeededGroups Groups,
    SeededRoles Roles,
    SeededClub Club,
    SeededGallery Gallery,
    SeededNews News,
    SeededBeerList BeerList,
    SeededGroupMatcher GroupMatcher,
    SeededIntakes Intakes,
    SeededClothing Clothing
);
