using System.Net;
using FastEndpoints;
using Furria.Api.Endpoints.Start;
using Furria.Application.Management;
using Furria.Application.Start;
using Furria.Core.Clothing;
using Furria.Tests.Common.Builder;
using Furria.Tests.Common.Fixtures;
using Xunit;
using static Furria.Api.Tests.Clothing.ClothingCast;

namespace Furria.Api.Tests.Start;

public sealed class GetStartClothingTests : IClassFixture<ApiTestFixture>
{
    private const string Former = "frieda";

    private readonly ApiTestFixture _fixture;

    public GetStartClothingTests(ApiTestFixture fixture)
    {
        _fixture = fixture;
    }

    [Fact]
    public async Task Should_CountTheLinesToHandOutAndTheLoansToTakeBack_When_TheWardenOpensStart()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(ct);

        var toDos = ToDosOf(await StartOfAsync(ctx, Warden, ct));

        Assert.Equal(1, CountOf(toDos, ToDoKind.ClothingToHandOut));
        Assert.Equal(2, CountOf(toDos, ToDoKind.LoanToTakeBack));
    }

    [Fact]
    public async Task Should_ShowNoClothingToDos_When_AMemberWithoutTheDeskOpensStart()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(ct);

        var toDos = ToDosOf(await StartOfAsync(ctx, Member, ct));

        Assert.Null(CountOf(toDos, ToDoKind.ClothingToHandOut));
        Assert.Null(CountOf(toDos, ToDoKind.LoanToTakeBack));
    }

    [Fact]
    public async Task Should_ShowHerReadyOrdersOpenOrdersAndLoans_When_SheHasOpenOrders()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(ct);

        var start = await StartOfAsync(ctx, Member, ct);

        var panel = Assert.Single(start.Panels, panel => panel.Kind == StartPanelKind.Clothing);
        var clothing = Assert.IsType<StartClothingDto>(panel.Clothing);
        var ready = Assert.Single(clothing.ReadyOrders);
        Assert.Equal(ctx.Clothing.Orders.IdOf("mira-ready"), ready.ClothingOrderId);
        Assert.Equal(
            (ClothingOrderStatus.PartlyReady, 1, 2 * ClothingSeedBuilder.DefaultBasePriceCents),
            (ready.Status, ready.ReadyLineCount, ready.OwedCents)
        );
        Assert.Equal((2, 1), (clothing.OpenOrderCount, clothing.OpenLoanCount));
        Assert.Equal(2, panel.ShownCount);
    }

    [Fact]
    public async Task Should_ShowHerLoans_When_SheOnlyHoldsALoan()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(ct);

        var start = await StartOfAsync(ctx, SecondMember, ct);

        var panel = Assert.Single(start.Panels, panel => panel.Kind == StartPanelKind.Clothing);
        var clothing = Assert.IsType<StartClothingDto>(panel.Clothing);
        Assert.Empty(clothing.ReadyOrders);
        Assert.Equal((0, 1), (clothing.OpenOrderCount, clothing.OpenLoanCount));
    }

    [Fact]
    public async Task Should_LeaveOutTheClothingPanel_When_SheHasNoOpenOrderAndNoLoan()
    {
        var ct = TestContext.Current.CancellationToken;
        var ctx = await BuildAsync(ct);

        var start = await StartOfAsync(ctx, Warden, ct);

        Assert.DoesNotContain(start.Panels, panel => panel.Kind == StartPanelKind.Clothing);
    }

    private static IReadOnlyList<StartToDoDto> ToDosOf(GetStartResponse start) =>
        start.Panels.SingleOrDefault(panel => panel.Kind == StartPanelKind.ToDos)?.ToDos ?? [];

    private static int? CountOf(IReadOnlyList<StartToDoDto> toDos, ToDoKind kind) =>
        toDos.SingleOrDefault(toDo => toDo.Kind == kind)?.Count;

    private static async Task<GetStartResponse> StartOfAsync(
        SeededContext ctx,
        string alias,
        CancellationToken ct
    )
    {
        var client = await ctx.Identity.ClientForAsync(alias, ct);
        var (response, start) = await client.GETAsync<GetStart, GetStartResponse>();

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        return start;
    }

    private Task<SeededContext> BuildAsync(CancellationToken ct)
    {
        var now = _fixture.TimeProvider.GetUtcNow();
        var since = _fixture.Today.AddYears(-1);

        return _fixture.BuildAsync(
            builder =>
                WithSecondMember(WardenAndMember(builder))
                    .Identity(identity => identity.AddPerson(Former, "Frieda", "Früher"))
                    .Clothing(clothing =>
                        GuardUniform(HoodieInBlackAndRed(clothing))
                            .AddClothingReceipt(HoodieBlackM, 1)
                            .AddClothingOrder("mira-ready", Member, now.AddDays(-3))
                            .AddClothingOrderLine("ready", "mira-ready", HoodieBlackM)
                            .AddClothingOrderLine(
                                "waiting",
                                "mira-ready",
                                HoodieRedM,
                                supply: ClothingSupply.Waiting
                            )
                            .AddClothingOrder("mira-waiting", Member, now.AddDays(-2))
                            .AddClothingOrderLine(
                                "also-waiting",
                                "mira-waiting",
                                HoodieRedM,
                                supply: ClothingSupply.Waiting
                            )
                            .AddClothingOrder("mira-done", Member, now.AddDays(-30))
                            .AddClothingOrderLine(
                                "taken",
                                "mira-done",
                                HoodieBlackM,
                                state: ClothingOrderLineState.HandedOut
                            )
                            .AddClothingPayment("paid", "mira-done", 35_00)
                            .AddClothingLoan("mira-loan", Member, Uniform38, since)
                            .AddClothingLoan("jonas-loan", SecondMember, Uniform38, since)
                            .AddClothingLoan("frieda-loan", Former, Uniform38, since)
                    ),
            ct
        );
    }
}
