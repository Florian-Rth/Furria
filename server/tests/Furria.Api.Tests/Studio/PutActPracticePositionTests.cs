using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Acts;
using Furria.Tests.Common;
using Furria.Tests.Common.Builder;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.RunningOrders.RunningOrderSeeds;
using static Furria.Api.Tests.Studio.StudioSeeds;
using static Furria.Api.Tests.Studio.StudioSteps;

namespace Furria.Api.Tests.Studio;

[SeedsAliases]
public sealed class PutActPracticePositionTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public PutActPracticePositionTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    private async Task<Dance> DanceAsync(CancellationToken ct)
    {
        var ctx = await _fixture.BuildAsync(
            builder =>
            {
                GardeWithDanceEditor(_fixture.Today)(builder);
                builder.Identity(identity => identity.AddAccount(Dora));
            },
            ct
        );
        var actId = await GardetanzAsync(ctx, ct);
        var admin = await ctx.Identity.ClientForAsync(GardeAdmin, ct);
        await SongOfAsync(_fixture, admin, actId, 180, ct);
        var stepIds = await StepsBetweenAsync(admin, actId, 30, 90);

        return new Dance(ctx, admin, actId, stepIds);
    }

    [Fact]
    public async Task Should_ResumeOnlyHerAtTheStep_When_ADancerSavesWhereSheIsPractising()
    {
        var ct = TestContext.Current.CancellationToken;
        var dance = await DanceAsync(ct);
        var anna = await dance.Ctx.Identity.ClientForAsync(Anna, ct);

        var response = await SavePositionAsync(anna, dance.ActId, dance.StepIds[1]);

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        Assert.Equal(dance.StepIds[1], await ResumedStepOfAsync(anna, dance.ActId));
        Assert.Null(await ResumedStepOfAsync(dance.Admin, dance.ActId));
    }

    [Fact]
    public async Task Should_KeepOneResumePerDance_When_SheMovesOnToAnotherStep()
    {
        var ct = TestContext.Current.CancellationToken;
        var dance = await DanceAsync(ct);
        var anna = await dance.Ctx.Identity.ClientForAsync(Anna, ct);
        await SavePositionAsync(anna, dance.ActId, dance.StepIds[0]);

        var response = await SavePositionAsync(anna, dance.ActId, dance.StepIds[2]);

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        await dance
            .Ctx.Expected.PracticePosition(dance.PersonIdOf(Anna), dance.ActId)
            .ToBeAt(dance.StepIds[2])
            .AssertAsync(ct);
    }

    [Theory]
    [InlineData(GardeAdmin)]
    [InlineData(Clara)]
    public async Task Should_ResumeHer_When_SheSeesTheDanceWithoutDancingIt(string login)
    {
        var ct = TestContext.Current.CancellationToken;
        var dance = await DanceAsync(ct);
        var client = await dance.Ctx.Identity.ClientForAsync(login, ct);

        var response = await SavePositionAsync(client, dance.ActId, dance.StepIds[2]);

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        await dance
            .Ctx.Expected.PracticePosition(dance.PersonIdOf(login), dance.ActId)
            .ToBeAt(dance.StepIds[2])
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_ReturnNotFound_When_TheRehearsalRoomWasSwitchedOff()
    {
        var ct = TestContext.Current.CancellationToken;
        var dance = await DanceAsync(ct);
        var anna = await dance.Ctx.Identity.ClientForAsync(Anna, ct);
        await SwitchRehearsalRoomAsync(dance.Ctx, on: false, ct);

        var response = await SavePositionAsync(anna, dance.ActId, dance.StepIds[1]);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        await dance
            .Ctx.Expected.PracticePosition(dance.PersonIdOf(Anna), dance.ActId)
            .ToNotExist()
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_RefuseTheStep_When_ItBelongsToAnotherDance()
    {
        var ct = TestContext.Current.CancellationToken;
        var dance = await DanceAsync(ct);
        var otherActId = await GardetanzAsync(dance.Ctx, ct, "Showtanz");
        var anna = await dance.Ctx.Identity.ClientForAsync(Anna, ct);

        var response = await SavePositionAsync(anna, otherActId, dance.StepIds[1]);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        await dance
            .Ctx.Expected.PracticePosition(dance.PersonIdOf(Anna), otherActId)
            .ToNotExist()
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_RefuseThePosition_When_SheIsNotYetInTheDancesGroup()
    {
        var ct = TestContext.Current.CancellationToken;
        var dance = await DanceAsync(ct);
        var dora = await dance.Ctx.Identity.ClientForAsync(Dora, ct);

        var response = await SavePositionAsync(dora, dance.ActId, dance.StepIds[1]);

        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
    }

    [Fact]
    public async Task Should_RefuseThePosition_When_TheLoginBelongsToNoPerson()
    {
        var ct = TestContext.Current.CancellationToken;
        var dance = await DanceAsync(ct);
        var managing = await dance.Ctx.Identity.ManagingLoginClientAsync(ct);

        var response = await SavePositionAsync(managing, dance.ActId, dance.StepIds[1]);

        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
        Assert.Null(await ResumedStepOfAsync(managing, dance.ActId));
    }

    [Fact]
    public async Task Should_SaveThePosition_When_TheDanceIsArchived()
    {
        var ct = TestContext.Current.CancellationToken;
        var dance = await DanceAsync(ct);
        var anna = await dance.Ctx.Identity.ClientForAsync(Anna, ct);
        await dance.Admin.PUTAsync<PutActArchived, PutActArchivedRequest>(
            new() { ActId = dance.ActId, Archived = true }
        );

        var response = await SavePositionAsync(anna, dance.ActId, dance.StepIds[1]);

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        await dance
            .Ctx.Expected.PracticePosition(dance.PersonIdOf(Anna), dance.ActId)
            .ToBeAt(dance.StepIds[1])
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_SaveThePosition_When_TheDancesSessionIsOver()
    {
        var ct = TestContext.Current.CancellationToken;
        var dance = await DanceAsync(ct);
        var nextSeason = _fixture.TimeProvider.GetUtcNow().AddYears(1);

        HttpResponseMessage? response = null;
        await _fixture.AtInstantAsync(
            nextSeason,
            async () =>
            {
                var anna = await dance.Ctx.Identity.ClientForAsync(Anna, ct);
                response = await SavePositionAsync(anna, dance.ActId, dance.StepIds[1]);
            }
        );

        Assert.Equal(HttpStatusCode.NoContent, response?.StatusCode);
        await dance
            .Ctx.Expected.PracticePosition(dance.PersonIdOf(Anna), dance.ActId)
            .ToBeAt(dance.StepIds[1])
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_StartFromTheBeginningAgain_When_HerStepIsRemoved()
    {
        var ct = TestContext.Current.CancellationToken;
        var dance = await DanceAsync(ct);
        var anna = await dance.Ctx.Identity.ClientForAsync(Anna, ct);
        await SavePositionAsync(anna, dance.ActId, dance.StepIds[1]);

        await dance.Admin.DELETEAsync<DeleteActStepById, DeleteActStepByIdRequest>(
            new() { ActId = dance.ActId, StepId = dance.StepIds[1] }
        );

        await dance
            .Ctx.Expected.PracticePosition(dance.PersonIdOf(Anna), dance.ActId)
            .ToNotExist()
            .AssertAsync(ct);
    }

    private static Task<HttpResponseMessage> SavePositionAsync(
        HttpClient client,
        int actId,
        int stepId
    ) =>
        client.PUTAsync<PutActPracticePosition, PutActPracticePositionRequest>(
            new() { ActId = actId, StepId = stepId }
        );

    private static async Task<int?> ResumedStepOfAsync(HttpClient client, int actId) =>
        (await StudioOfAsync(client, actId)).Viewer.PracticeStepId;

    private sealed record Dance(
        SeededContext Ctx,
        HttpClient Admin,
        int ActId,
        IReadOnlyList<int> StepIds
    )
    {
        public int PersonIdOf(string alias) => Ctx.Identity.People.IdOf(alias);
    }
}
