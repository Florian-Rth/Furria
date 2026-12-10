using Furria.Application.Authorization;
using Furria.Core.Club;
using Furria.Tests.Common.Builder;
using static Furria.Api.Tests.RunningOrders.RunningOrderSeeds;

namespace Furria.Api.Tests.LiveDirection;

internal static class LiveDirectionSeeds
{
    internal const string Regie = "rita";
    internal const string Kinderball = "kinderball";
    internal const string Hidden = "hausball";
    internal const string Cancelled = "abgesagt";
    internal const string PastBall = "altweiber";

    internal static Action<SeedContextBuilder> RegieWithGala(DateOnly today) =>
        PlannerWithGala(
            today,
            club =>
                club.AddEvent(
                        Kinderball,
                        "Kinderball",
                        EveningOf(today.AddDays(GalaInDays + 7)),
                        "buergerhaus"
                    )
                    .AddEvent(
                        Hidden,
                        "Hausball",
                        EveningOf(today.AddDays(GalaInDays + 14)),
                        "buergerhaus",
                        unpublished: true
                    )
                    .AddEvent(
                        Cancelled,
                        "Abgesagter Ball",
                        EveningOf(today.AddDays(GalaInDays + 21)),
                        "buergerhaus",
                        cancelledAt: EveningOf(today.AddDays(-1))
                    )
                    .AddEvent(
                        PastBall,
                        "Altweiberball",
                        EveningOf(today.AddDays(-20)),
                        "buergerhaus"
                    )
        )
        + (
            builder =>
                builder
                    .Identity(identity =>
                        identity.AddPerson(Regie, "Rita", "Regie").AddAccount(Regie)
                    )
                    .Roles(roles =>
                        roles.AddRoleWithHolder(
                            "regie",
                            "rita-regie",
                            "Regie",
                            Regie,
                            FurriaPermissions.EventsLiveDirection
                        )
                    )
        );

    private static DateTimeOffset EveningOf(DateOnly day) =>
        ClubClock.At(day, new TimeOnly(19, 11));
}
