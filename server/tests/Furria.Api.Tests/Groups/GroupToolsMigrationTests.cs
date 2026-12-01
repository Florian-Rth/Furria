using Furria.Core.Groups;
using Furria.Core.RunningOrders;
using Furria.Tests.Common;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.RunningOrders.RunningOrderSeeds;
using static Furria.Api.Tests.RunningOrders.RunningOrderSteps;

namespace Furria.Api.Tests.Groups;

[SeedsAliases]
public sealed class GroupToolsMigrationTests : IClassFixture<ApiTestFixture>
{
    private const string BeforeGroupTools = "20261130155027_AddActSongName";
    private const string Dancing = "tanz";
    private const string Speeches = "rede";
    private const string Singing = "gesang";
    private const string DanceCorps = "tanzcorps";
    private const string YouthCorps = "jugendcorps";
    private const string Kindless = "ohne-art";
    private const string Speakers = "redner";
    private const string Choir = "chor";

    private readonly ApiTestFixture _fixture;

    public GroupToolsMigrationTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_SwitchTheRehearsalRoomOnForKindsWithADance_When_TheToolsArrive()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(
            builder =>
            {
                PlannerWithGala(_fixture.Today)(builder);
                builder.Groups(groups =>
                    groups
                        .AddGroupKind(Dancing, "Tanz")
                        .AddGroupKind(Speeches, "Büttenrede")
                        .AddGroupKind(Singing, "Gesang")
                        .AddGroup(DanceCorps, "Tanzcorps", groupKindAlias: Dancing)
                        .AddGroup(YouthCorps, "Jugendcorps", groupKindAlias: Dancing)
                        .AddGroup(Kindless, "Ohne Art")
                        .AddGroup(Speakers, "Redner", groupKindAlias: Speeches)
                        .AddGroup(Choir, "Chor", groupKindAlias: Singing)
                );
            },
            ct
        );
        var planner = await ctx.Identity.ClientForAsync(Planner, ct);
        await CreateActAsync(planner, "Marsch", ctx.Groups.Groups.IdOf(DanceCorps), ActKind.Dance);
        await CreateActAsync(
            planner,
            "Jugendtanz",
            ctx.Groups.Groups.IdOf(YouthCorps),
            ActKind.Dance
        );
        await CreateActAsync(planner, "Solo", ctx.Groups.Groups.IdOf(Kindless), ActKind.Dance);
        await CreateActAsync(planner, "Rede", ctx.Groups.Groups.IdOf(Speakers), ActKind.Speech);
        await _fixture.MigrateDatabaseToAsync(BeforeGroupTools, ct);

        await _fixture.RunDatabaseMigratorAsync(ct);

        await ctx
            .Expected.GroupKind(ctx.Groups.GroupKinds.IdOf(Dancing))
            .ToHaveTools(GroupTool.RehearsalRoom)
            .GroupKind(ctx.Groups.GroupKinds.IdOf(Speeches))
            .ToHaveTools()
            .GroupKind(ctx.Groups.GroupKinds.IdOf(Singing))
            .ToHaveTools()
            .AssertAsync(ct);
    }
}
