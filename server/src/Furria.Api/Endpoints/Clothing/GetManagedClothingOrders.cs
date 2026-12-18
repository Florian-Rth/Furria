using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Application.Authorization;
using Furria.Application.Clothing;
using Furria.Core.Clothing;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class GetManagedClothingOrders
    : Endpoint<GetManagedClothingOrdersRequest, GetManagedClothingOrdersResponse>
{
    private readonly ClothingOrderService _clothingOrderService;

    public GetManagedClothingOrders(ClothingOrderService clothingOrderService)
    {
        _clothingOrderService = clothingOrderService;
    }

    public override void Configure()
    {
        Get("manage/clothing/orders");
        Definition.RequirePermission(FurriaPermissions.ClothingManage);
    }

    public override async Task HandleAsync(
        GetManagedClothingOrdersRequest req,
        CancellationToken ct
    )
    {
        var page = await _clothingOrderService.ManagedOrdersAsync(
            new ClothingOrderPageQuery
            {
                Filter = req.Filter,
                After = req.Cursor is null ? null : ClothingOrderCursor.FromToken(req.Cursor),
                Limit = req.Limit,
            },
            ct
        );
        await Send.OkAsync(
            new GetManagedClothingOrdersResponse
            {
                Orders = [.. page.Orders.Select(ManagedClothingOrderDto.From)],
                NextCursor = page.Next?.ToToken(),
            },
            cancellation: ct
        );
    }
}

public sealed record GetManagedClothingOrdersRequest
{
    [QueryParam]
    public ClothingOrderFilter Filter { get; init; } = ClothingOrderFilter.Open;

    [QueryParam]
    public string? Cursor { get; init; }

    [QueryParam]
    public int Limit { get; init; } = ClothingListPaging.DefaultLimit;
}

public sealed class GetManagedClothingOrdersValidator : Validator<GetManagedClothingOrdersRequest>
{
    private const string QueueFiltersAreNotPaged =
        "Open, waiting, ready and toPrint return the whole queue at once; only handedOut and cancelled take a cursor, and only they apply the limit.";

    public GetManagedClothingOrdersValidator()
    {
        RuleFor(request => request.Filter).IsInEnum();
        RuleFor(request => request.Limit).InclusiveBetween(1, ClothingListPaging.MaxLimit);
        RuleFor(request => request.Cursor)
            .Must(cursor => ClothingOrderCursor.FromToken(cursor!) is not null)
            .When(request => request.Cursor is not null)
            .WithMessage(ClothingListPaging.UnknownCursor);
        RuleFor(request => request.Cursor)
            .Null()
            .When(request => !request.Filter.IsPagedHistory())
            .WithMessage(QueueFiltersAreNotPaged);
    }
}

public sealed record GetManagedClothingOrdersResponse
{
    public required IReadOnlyList<ManagedClothingOrderDto> Orders { get; init; }

    public required string? NextCursor { get; init; }
}
