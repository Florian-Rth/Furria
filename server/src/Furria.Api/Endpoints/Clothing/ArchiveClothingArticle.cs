using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Results;
using Furria.Application.Authorization;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class ArchiveClothingArticle : Endpoint<ArchiveClothingArticleRequest>
{
    private readonly ClothingArticleService _clothingArticleService;

    public ArchiveClothingArticle(ClothingArticleService clothingArticleService)
    {
        _clothingArticleService = clothingArticleService;
    }

    public override void Configure()
    {
        Post("manage/clothing/articles/{clothingArticleId}/archive");
        Definition.RequirePermission(FurriaPermissions.ClothingManage);
    }

    public override async Task HandleAsync(ArchiveClothingArticleRequest req, CancellationToken ct)
    {
        var result = await _clothingArticleService.ArchiveAsync(req.ClothingArticleId, ct);
        if (!result.IsSuccess)
        {
            await HttpContext.Response.SendFailureAsync(result.Error, ct);
            return;
        }

        await Send.NoContentAsync(ct);
    }
}

public sealed record ArchiveClothingArticleRequest
{
    [RouteParam]
    public required int ClothingArticleId { get; init; }
}

public sealed class ArchiveClothingArticleValidator : Validator<ArchiveClothingArticleRequest>
{
    public ArchiveClothingArticleValidator()
    {
        RuleFor(request => request.ClothingArticleId).GreaterThan(0);
    }
}
