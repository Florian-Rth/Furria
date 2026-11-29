using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Acts;
using Furria.Tests.Common;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Studio.StudioSteps;

namespace Furria.Api.Tests.Studio;

[SeedsAliases]
public sealed class DeleteActStepRemovalByIdTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public DeleteActStepRemovalByIdTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_BringBackTheStepsWithTheirParts_When_TheRemovalIsUndone()
    {
        var ct = TestContext.Current.CancellationToken;
        var dance = await CroppedDanceAsync(_fixture, ct);
        var before = (await StudioOfAsync(dance.Admin, dance.ActId)).Studio!;
        var (_, removalId) = await RemoveStepsAsync(dance.Admin, dance.ActId, dance.StepIds[1..]);

        var response = await UndoRemovalAsync(dance.Admin, dance.ActId, removalId);

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        var after = (await StudioOfAsync(dance.Admin, dance.ActId)).Studio!;
        Assert.Equal(before.Steps, after.Steps);
        Assert.Equal(PartRangesOf(before), PartRangesOf(after));
    }

    [Fact]
    public async Task Should_BringBackAPartUnderItsOwnId_When_AllItsStepsWereRemoved()
    {
        var ct = TestContext.Current.CancellationToken;
        var dance = await CroppedDanceAsync(_fixture, [(0, 0, "Auftakt"), (1, 2, "Finale")], ct);
        var before = (await StudioOfAsync(dance.Admin, dance.ActId)).Studio!;
        var (_, removalId) = await RemoveStepsAsync(dance.Admin, dance.ActId, dance.StepIds[1..]);

        await UndoRemovalAsync(dance.Admin, dance.ActId, removalId);

        Assert.Equal(
            PartRangesOf(before),
            PartRangesOf((await StudioOfAsync(dance.Admin, dance.ActId)).Studio!)
        );
    }

    [Fact]
    public async Task Should_FindNothingToUndo_When_ALaterRemovalTookItsPlace()
    {
        var ct = TestContext.Current.CancellationToken;
        var dance = await CroppedDanceAsync(_fixture, ct);
        var (_, earlier) = await RemoveStepsAsync(dance.Admin, dance.ActId, [dance.StepIds[2]]);
        var (_, later) = await RemoveStepsAsync(dance.Admin, dance.ActId, [dance.StepIds[1]]);

        var refused = await UndoRemovalAsync(dance.Admin, dance.ActId, earlier);
        await UndoRemovalAsync(dance.Admin, dance.ActId, later);

        Assert.Equal(HttpStatusCode.NotFound, refused.StatusCode);
        Assert.Equal(
            [dance.StepIds[0], dance.StepIds[1]],
            (await StudioOfAsync(dance.Admin, dance.ActId))
                .Studio!.Steps.Select(step => step.StepId)
                .Order()
        );
    }

    [Fact]
    public async Task Should_ComeBackWithTheirMusic_When_TheSongIsWidenedAfterTheUndo()
    {
        var ct = TestContext.Current.CancellationToken;
        var dance = await CroppedDanceAsync(_fixture, ct);
        var (_, removalId) = await RemoveStepsAsync(dance.Admin, dance.ActId, dance.StepIds[1..]);
        await UndoRemovalAsync(dance.Admin, dance.ActId, removalId);

        await CutSongAsync(dance.Admin, dance.ActId, dance.SongId, 0, 180);

        Assert.Equal(
            [(0, 30), (30, 90), (90, 180)],
            await StepSpansOfAsync(dance.Admin, dance.ActId)
        );
    }

    [Fact]
    public async Task Should_RefuseTheUndo_When_TheStepsChangedSince()
    {
        var ct = TestContext.Current.CancellationToken;
        var dance = await CroppedDanceAsync(_fixture, ct);
        var (_, removalId) = await RemoveStepsAsync(dance.Admin, dance.ActId, dance.StepIds[1..]);
        await CreateStepAsync(dance.Admin, dance.ActId, 30, 60);

        var response = await UndoRemovalAsync(dance.Admin, dance.ActId, removalId);

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        Assert.Equal(2, (await StudioOfAsync(dance.Admin, dance.ActId)).Studio!.Steps.Count);
    }

    [Fact]
    public async Task Should_UndoOnlyOnce_When_TheRemovalWasAlreadyUndone()
    {
        var ct = TestContext.Current.CancellationToken;
        var dance = await CroppedDanceAsync(_fixture, ct);
        var (_, removalId) = await RemoveStepsAsync(dance.Admin, dance.ActId, dance.StepIds[1..]);
        await UndoRemovalAsync(dance.Admin, dance.ActId, removalId);

        var response = await UndoRemovalAsync(dance.Admin, dance.ActId, removalId);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    private static Task<HttpResponseMessage> UndoRemovalAsync(
        HttpClient client,
        int actId,
        int removalId
    ) =>
        client.DELETEAsync<DeleteActStepRemovalById, DeleteActStepRemovalByIdRequest>(
            new() { ActId = actId, RemovalId = removalId }
        );

    private static (int, string, int, int, bool, string)[] PartRangesOf(StudioDto studio) =>
        [
            .. studio.Parts.Select(part =>
                (
                    part.PartId,
                    part.Name,
                    part.FirstStepId,
                    part.LastStepId,
                    part.Adrift,
                    string.Join(',', part.StepIds)
                )
            ),
        ];
}
