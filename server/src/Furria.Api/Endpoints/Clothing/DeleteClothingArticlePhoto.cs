using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Results;
using Furria.Application.Authorization;
using Furria.Core.Clothing;
using Furria.Core.Media;
using Furria.Infrastructure.Clothing;
using Furria.Infrastructure.Media;

namespace Furria.Api.Endpoints.Clothing;

public sealed class DeleteClothingArticlePhoto : Endpoint<DeleteClothingArticlePhotoRequest>
{
    private readonly ClothingArticleService _clothingArticleService;
    private readonly PictureService _pictureService;

    public DeleteClothingArticlePhoto(
        ClothingArticleService clothingArticleService,
        PictureService pictureService
    )
    {
        _clothingArticleService = clothingArticleService;
        _pictureService = pictureService;
    }

    public override void Configure()
    {
        Delete("manage/clothing/articles/{clothingArticleId}/photos/{side}");
        Definition.RequirePermission(FurriaPermissions.ClothingManage);
    }

    public override async Task HandleAsync(
        DeleteClothingArticlePhotoRequest req,
        CancellationToken ct
    )
    {
        var editable = await _clothingArticleService.PhotosEditableAsync(req.ClothingArticleId, ct);
        if (!editable.IsSuccess)
        {
            await HttpContext.Response.SendFailureAsync(editable.Error, ct);
            return;
        }

        var result = await _pictureService.RemoveAsync(
            MediaOwner.ClothingArticlePhoto(req.ClothingArticleId, req.Side),
            ct
        );
        if (!result.IsSuccess)
        {
            await HttpContext.Response.SendFailureAsync(result.Error, ct);
            return;
        }

        await Send.NoContentAsync(ct);
    }
}

public sealed record DeleteClothingArticlePhotoRequest
{
    [RouteParam]
    public required int ClothingArticleId { get; init; }

    [RouteParam]
    public required ClothingPhotoSide Side { get; init; }
}

public sealed class DeleteClothingArticlePhotoValidator
    : Validator<DeleteClothingArticlePhotoRequest>
{
    public DeleteClothingArticlePhotoValidator()
    {
        RuleFor(request => request.ClothingArticleId).GreaterThan(0);
        RuleFor(request => request.Side).IsInEnum();
    }
}
