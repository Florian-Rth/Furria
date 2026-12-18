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

public sealed class PutClothingArticlePhotoCrop : Endpoint<PutClothingArticlePhotoCropRequest>
{
    private readonly ClothingArticleService _clothingArticleService;
    private readonly PictureService _pictureService;

    public PutClothingArticlePhotoCrop(
        ClothingArticleService clothingArticleService,
        PictureService pictureService
    )
    {
        _clothingArticleService = clothingArticleService;
        _pictureService = pictureService;
    }

    public override void Configure()
    {
        Put("manage/clothing/articles/{clothingArticleId}/photos/{side}/crop");
        Definition.RequirePermission(FurriaPermissions.ClothingManage);
    }

    public override async Task HandleAsync(
        PutClothingArticlePhotoCropRequest req,
        CancellationToken ct
    )
    {
        var editable = await _clothingArticleService.PhotosEditableAsync(req.ClothingArticleId, ct);
        if (!editable.IsSuccess)
        {
            await HttpContext.Response.SendFailureAsync(editable.Error, ct);
            return;
        }

        var result = await _pictureService.CropAsync(
            MediaOwner.ClothingArticlePhoto(req.ClothingArticleId, req.Side),
            new PictureCrop(req.Left, req.Top, req.Width, req.Height),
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

public sealed record PutClothingArticlePhotoCropRequest
{
    [RouteParam]
    public required int ClothingArticleId { get; init; }

    [RouteParam]
    public required ClothingPhotoSide Side { get; init; }

    public required double Left { get; init; }

    public required double Top { get; init; }

    public required double Width { get; init; }

    public required double Height { get; init; }
}

public sealed class PutClothingArticlePhotoCropValidator
    : Validator<PutClothingArticlePhotoCropRequest>
{
    public PutClothingArticlePhotoCropValidator()
    {
        RuleFor(request => request.ClothingArticleId).GreaterThan(0);
        RuleFor(request => request.Side).IsInEnum();
        RuleFor(request => new PictureCrop(
                request.Left,
                request.Top,
                request.Width,
                request.Height
            ))
            .Must(crop => crop.IsCutOfThePicture())
            .OverridePropertyName("crop")
            .WithMessage("The crop must be a cut of the picture.");
    }
}
