using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Results;
using Furria.Application.Authorization;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class RestoreClothingArticle : Endpoint<RestoreClothingArticleRequest>
{
    private readonly ClothingArticleService _clothingArticleService;

    public RestoreClothingArticle(ClothingArticleService clothingArticleService)
    {
        _clothingArticleService = clothingArticleService;
    }

    public override void Configure()
    {
        Post("manage/clothing/articles/{clothingArticleId}/restore");
        Definition.RequirePermission(FurriaPermissions.ClothingManage);
    }

    public override async Task HandleAsync(RestoreClothingArticleRequest req, CancellationToken ct)
    {
        var result = await _clothingArticleService.RestoreAsync(req.ClothingArticleId, ct);
        if (!result.IsSuccess)
        {
            await HttpContext.Response.SendFailureAsync(result.Error, ct);
            return;
        }

        await Send.NoContentAsync(ct);
    }
}

public sealed record RestoreClothingArticleRequest
{
    [RouteParam]
    public required int ClothingArticleId { get; init; }
}

public sealed class RestoreClothingArticleValidator : Validator<RestoreClothingArticleRequest>
{
    public RestoreClothingArticleValidator()
    {
        RuleFor(request => request.ClothingArticleId).GreaterThan(0);
    }
}
