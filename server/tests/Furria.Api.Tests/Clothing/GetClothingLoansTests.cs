using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Clothing;
using Furria.Tests.Common.Builder;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;

namespace Furria.Api.Tests.Clothing;

public sealed class GetClothingLoansTests : IClassFixture<ApiTestFixture>
{
    private const string Former = "frieda";

    private static readonly DateOnly Since = new(2025, 11, 11);

    private readonly ApiTestFixture _fixture;

    public GetClothingLoansTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_ListTheOpenLoansAndFlagThoseToTakeBack_When_TheWardenOpensTheLoans()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(ct);

        var loans = await LoansAsync(ctx, new(), ct);

        Assert.Equal(
            [("Frieda", false, true), ("Jonas", true, true), ("Mira", true, false)],
            loans.Select(loan =>
                (loan.Holder!.FirstName, loan.HolderIsActiveInClub, loan.IsToTakeBack)
            )
        );
    }

    [Fact]
    public async Task Should_ListOnlyTheLoansToTakeBack_When_TheWardenAsksForThem()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(ct);

        var loans = await LoansAsync(ctx, new() { ToTakeBack = true }, ct);

        Assert.Equal(["Frieda", "Jonas"], loans.Select(loan => loan.Holder!.FirstName));
    }

    [Fact]
    public async Task Should_ListOnlyTheGroupsHolders_When_TheWardenPicksAGroup()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(ct);

        var loans = await LoansAsync(ctx, new() { GroupId = ctx.Groups.Groups.IdOf(Guard) }, ct);

        Assert.Equal(["Mira"], loans.Select(loan => loan.Holder!.FirstName));
    }

    private static async Task<IReadOnlyList<ManagedClothingLoanDto>> LoansAsync(
        SeededContext ctx,
        GetClothingLoansRequest request,
        CancellationToken ct
    )
    {
        var client = await ctx.Identity.ClientForAsync(Warden, ct);
        var (response, result) = await client.GETAsync<
            GetClothingLoans,
            GetClothingLoansRequest,
            GetClothingLoansResponse
        >(request);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        return result.Loans;
    }

    private Task<SeededContext> BuildAsync(CancellationToken ct) =>
        _fixture.BuildAsync(
            builder =>
                WithSecondMember(WardenAndMember(builder))
                    .Identity(identity => identity.AddPerson(Former, "Frieda", "Früher"))
                    .Clothing(clothing =>
                        GuardUniform(clothing)
                            .AddClothingLoan("mira-loan", Member, Uniform38, Since)
                            .AddClothingLoan("jonas-loan", SecondMember, Uniform38, Since)
                            .AddClothingLoan("frieda-loan", Former, Uniform38, Since)
                            .AddClothingLoan(
                                "returned",
                                Member,
                                Uniform38,
                                Since,
                                endedOn: Since.AddDays(30)
                            )
                    ),
            ct
        );
}
