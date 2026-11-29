using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Acts;
using Furria.Tests.Common;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Studio.StudioSteps;

namespace Furria.Api.Tests.Studio;

[SeedsAliases]
public sealed class PostActStepRemovalTests : IClassFixture<ApiTestFixture>
{
    private readonly ApiTestFixture _fixture;

    public PostActStepRemovalTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_DeleteTheStepsWithoutMusic_When_TheEditorRemovesThem()
    {
        var ct = TestContext.Current.CancellationToken;
        var dance = await CroppedDanceAsync(_fixture, ct);

        var (response, _) = await RemoveStepsAsync(dance.Admin, dance.ActId, dance.StepIds[1..]);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(
            [dance.StepIds[0]],
            (await StudioOfAsync(dance.Admin, dance.ActId)).Studio!.Steps.Select(step =>
                step.StepId
            )
        );
    }

    [Fact]
    public async Task Should_ShrinkThePartsTheyEnded_When_StepsAreRemoved()
    {
        var ct = TestContext.Current.CancellationToken;
        var dance = await CroppedDanceAsync(_fixture, ct);

        await RemoveStepsAsync(dance.Admin, dance.ActId, dance.StepIds[1..]);

        var part = Assert.Single((await StudioOfAsync(dance.Admin, dance.ActId)).Studio!.Parts);
        Assert.Equal((dance.StepIds[0], dance.StepIds[0]), (part.FirstStepId, part.LastStepId));
    }

    [Fact]
    public async Task Should_KeepEveryStep_When_OneOfTheStepsIsNotTheActs()
    {
        var ct = TestContext.Current.CancellationToken;
        var dance = await CroppedDanceAsync(_fixture, ct);

        var (response, _) = await RemoveStepsAsync(
            dance.Admin,
            dance.ActId,
            [dance.StepIds[2], dance.StepIds[2] + 1000]
        );

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        Assert.Equal(3, (await StudioOfAsync(dance.Admin, dance.ActId)).Studio!.Steps.Count);
    }
}
