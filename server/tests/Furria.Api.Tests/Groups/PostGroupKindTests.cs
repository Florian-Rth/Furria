using System.Net;
using System.Net.Http.Json;
using FastEndpoints;
using Furria.Api.Endpoints.Groups;
using Furria.Core.Groups;
using Furria.Tests.Common.Fixtures;
using Xunit;

namespace Furria.Api.Tests.Groups;

public sealed class PostGroupKindTests : IClassFixture<ApiTestFixture>
{
    private const string ConflictField = "conflict";
    private const string DuplicateNameMessage = "Diese Gruppenart gibt es schon.";
    private const string ActKindNameMessage = "Eine Art der Sessionsauftritte heißt schon so.";

    private readonly ApiTestFixture _fixture;

    public PostGroupKindTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    private static Task<TestResult<PostGroupKindResponse>> CreateKindAsync(
        HttpClient client,
        string name,
        IReadOnlyList<GroupTool>? tools = null
    ) =>
        client.POSTAsync<PostGroupKind, PostGroupKindRequest, PostGroupKindResponse>(
            new PostGroupKindRequest { Name = name, Tools = tools ?? [] }
        );

    [Fact]
    public async Task Should_CreateTheKindWithItsTools_When_TheRehearsalRoomIsSwitchedOn()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(_ => { }, ct);

        var client = await ctx.Identity.ManagingLoginClientAsync(ct);
        var (response, result) = await CreateKindAsync(client, "Tanz", [GroupTool.RehearsalRoom]);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        await ctx
            .Expected.GroupKind(result.GroupKindId)
            .ToHaveName("Tanz")
            .GroupKind(result.GroupKindId)
            .ToHaveTools(GroupTool.RehearsalRoom)
            .GroupKind(result.GroupKindId)
            .ToHaveActKind("Tanz")
            .AssertAsync(ct);
    }

    [Fact]
    public async Task Should_ReturnConflict_When_AnOwnActKindCarriesTheName()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(
            builder => builder.Groups(groups => groups.AddActKind("ehrung", "Ehrung")),
            ct
        );

        var client = await ctx.Identity.ManagingLoginClientAsync(ct);
        var (response, _) = await CreateKindAsync(client, "ehrung");

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        var failures = await ReadFailuresAsync(response, ct);
        Assert.Equal([ActKindNameMessage], failures[ConflictField]);
    }

    [Fact]
    public async Task Should_RejectTheTools_When_AToolIsNamedTwice()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(_ => { }, ct);

        var client = await ctx.Identity.ManagingLoginClientAsync(ct);
        var (response, _) = await CreateKindAsync(
            client,
            "Tanz",
            [GroupTool.RehearsalRoom, GroupTool.RehearsalRoom]
        );

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task Should_ReturnConflict_When_TheNameIsAlreadyInTheBand()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await _fixture.BuildAsync(
            builder => builder.Groups(groups => groups.AddGroupKind("garde", "Garde")),
            ct
        );

        var client = await ctx.Identity.ManagingLoginClientAsync(ct);
        var (response, _) = await CreateKindAsync(client, "garde");

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        var failures = await ReadFailuresAsync(response, ct);
        Assert.Equal([DuplicateNameMessage], failures[ConflictField]);
    }

    private static async Task<IDictionary<string, List<string>>> ReadFailuresAsync(
        HttpResponseMessage response,
        CancellationToken ct
    )
    {
        var payload = await response.Content.ReadFromJsonAsync<ErrorResponse>(ct);
        return payload?.Errors
            ?? throw new InvalidOperationException("The failure response carried no errors.");
    }
}
