using System.Diagnostics.Contracts;
using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Media;
using Furria.Application.Authorization;
using Furria.Application.Clothing;
using Furria.Core.Clothing;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class GetClothingLoans : Endpoint<GetClothingLoansRequest, GetClothingLoansResponse>
{
    private readonly ClothingLoanService _clothingLoanService;

    public GetClothingLoans(ClothingLoanService clothingLoanService)
    {
        _clothingLoanService = clothingLoanService;
    }

    public override void Configure()
    {
        Get("manage/clothing/loans");
        Definition.RequirePermission(FurriaPermissions.ClothingManage);
    }

    public override async Task HandleAsync(GetClothingLoansRequest req, CancellationToken ct)
    {
        var loans = await _clothingLoanService.OpenLoansAsync(
            new ClothingLoanQuery { GroupId = req.GroupId, ToTakeBackOnly = req.ToTakeBack },
            ct
        );
        await Send.OkAsync(
            new GetClothingLoansResponse { Loans = [.. loans.Select(ManagedClothingLoanDto.From)] },
            cancellation: ct
        );
    }
}

public sealed record GetClothingLoansRequest
{
    [QueryParam]
    public int? GroupId { get; init; }

    [QueryParam]
    public bool ToTakeBack { get; init; }
}

public sealed class GetClothingLoansValidator : Validator<GetClothingLoansRequest>
{
    public GetClothingLoansValidator()
    {
        RuleFor(request => request.GroupId)
            .GreaterThan(0)
            .When(request => request.GroupId is not null);
    }
}

public sealed record GetClothingLoansResponse
{
    public required IReadOnlyList<ManagedClothingLoanDto> Loans { get; init; }
}

public sealed record ManagedClothingLoanDto
{
    public required int ClothingLoanId { get; init; }

    public required ClothingPersonDto? Holder { get; init; }

    public required int ClothingArticleId { get; init; }

    public required string ArticleName { get; init; }

    public required ClothingSilhouette Silhouette { get; init; }

    public required PictureDto? FrontPhoto { get; init; }

    public required int ClothingVariantId { get; init; }

    public required string ColourName { get; init; }

    public required string ColourHex { get; init; }

    public required string Size { get; init; }

    public required DateOnly SinceOn { get; init; }

    public required int? ClothingOrderLineId { get; init; }

    public required bool HolderIsActiveInClub { get; init; }

    public required bool IsToTakeBack { get; init; }

    [Pure]
    internal static ManagedClothingLoanDto From(ClothingLoanSummary loan) =>
        new()
        {
            ClothingLoanId = loan.ClothingLoanId,
            Holder = ClothingPersonDto.From(loan.Holder),
            ClothingArticleId = loan.ClothingArticleId,
            ArticleName = loan.ArticleName,
            Silhouette = loan.Silhouette,
            FrontPhoto = PictureDto.From(loan.FrontPhoto),
            ClothingVariantId = loan.ClothingVariantId,
            ColourName = loan.ColourName,
            ColourHex = loan.ColourHex,
            Size = loan.Size,
            SinceOn = loan.SinceOn,
            ClothingOrderLineId = loan.ClothingOrderLineId,
            HolderIsActiveInClub = loan.HolderIsActiveInClub,
            IsToTakeBack = loan.IsToTakeBack,
        };
}
