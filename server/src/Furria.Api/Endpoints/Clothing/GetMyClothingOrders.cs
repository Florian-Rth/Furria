using System.Diagnostics.Contracts;
using FastEndpoints;
using Furria.Api.Authorization;
using Furria.Api.Media;
using Furria.Application.Clothing;
using Furria.Core.Clothing;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class GetMyClothingOrders : EndpointWithoutRequest<GetMyClothingOrdersResponse>
{
    private readonly ClothingOrderService _clothingOrderService;
    private readonly ClothingLoanService _clothingLoanService;

    public GetMyClothingOrders(
        ClothingOrderService clothingOrderService,
        ClothingLoanService clothingLoanService
    )
    {
        _clothingOrderService = clothingOrderService;
        _clothingLoanService = clothingLoanService;
    }

    public override void Configure()
    {
        Get("clothing/orders");
        Definition.RequireAffiliation();
    }

    public override async Task HandleAsync(CancellationToken ct)
    {
        if (User.PersonId() is not { } personId)
        {
            await Send.UnauthorizedAsync(ct);
            return;
        }

        var orders = await _clothingOrderService.OrdersOfAsync(personId, ct);
        var loans = await _clothingLoanService.OpenLoansOfAsync(personId, ct);
        await Send.OkAsync(
            new GetMyClothingOrdersResponse
            {
                Orders = [.. orders.Select(order => MyClothingOrderDto.From(order, personId))],
                MyLoans = [.. loans.Select(MyClothingLoanDto.From)],
            },
            cancellation: ct
        );
    }
}

public sealed record GetMyClothingOrdersResponse
{
    public required IReadOnlyList<MyClothingOrderDto> Orders { get; init; }

    public required IReadOnlyList<MyClothingLoanDto> MyLoans { get; init; }
}

public sealed record MyClothingLoanDto
{
    public required int ClothingLoanId { get; init; }

    public required int ClothingArticleId { get; init; }

    public required string ArticleName { get; init; }

    public required ClothingSilhouette Silhouette { get; init; }

    public required PictureDto? FrontPhoto { get; init; }

    public required int ClothingVariantId { get; init; }

    public required string ColourName { get; init; }

    public required string ColourHex { get; init; }

    public required string Size { get; init; }

    public required DateOnly SinceOn { get; init; }

    [Pure]
    internal static MyClothingLoanDto From(ClothingLoanSummary loan) =>
        new()
        {
            ClothingLoanId = loan.ClothingLoanId,
            ClothingArticleId = loan.ClothingArticleId,
            ArticleName = loan.ArticleName,
            Silhouette = loan.Silhouette,
            FrontPhoto = PictureDto.From(loan.FrontPhoto),
            ClothingVariantId = loan.ClothingVariantId,
            ColourName = loan.ColourName,
            ColourHex = loan.ColourHex,
            Size = loan.Size,
            SinceOn = loan.SinceOn,
        };
}
