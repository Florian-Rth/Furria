using Furria.Application.Authorization;
using Furria.Tests.Common.Builder;
using static Furria.Api.Tests.RunningOrders.RunningOrderSeeds;

namespace Furria.Api.Tests.Studio;

internal static class StudioSeeds
{
    internal static Action<SeedContextBuilder> GardeWithDancers(DateOnly today) =>
        builder =>
        {
            PlannerWithGardeAdmin(today)(builder);
            builder.Identity(identity =>
                identity.AddAccount(Anna).AddAccount(Ben).AddAccount(Clara)
            );
        };

    internal static Action<SeedContextBuilder> GardeWithDanceReader(DateOnly today) =>
        builder =>
        {
            GardeWithDancers(today)(builder);
            builder.Roles(roles =>
                roles.AddRoleWithHolder(
                    "tanzsichtung",
                    "clara-tanzsichtung",
                    "Tanzsichtung",
                    Clara,
                    FurriaPermissions.ActsReadDances
                )
            );
        };
}
