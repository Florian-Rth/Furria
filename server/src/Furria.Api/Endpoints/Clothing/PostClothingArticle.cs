using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Results;
using Furria.Application.Authorization;
using Furria.Core.Clothing;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class PostClothingArticle
    : Endpoint<PostClothingArticleRequest, PostClothingArticleResponse>
{
    private readonly ClothingArticleService _clothingArticleService;

    public PostClothingArticle(ClothingArticleService clothingArticleService)
    {
        _clothingArticleService = clothingArticleService;
    }

    public override void Configure()
    {
        Post("manage/clothing/articles");
        Definition.RequirePermission(FurriaPermissions.ClothingManage);
    }

    public override async Task HandleAsync(PostClothingArticleRequest req, CancellationToken ct)
    {
        var result = await _clothingArticleService.CreateAsync(
            ClothingArticleRules.ToSettings(PostClothingArticleValidator.FieldsOf(req)),
            ct
        );
        if (!result.IsSuccess)
        {
            await HttpContext.Response.SendFailureAsync(result.Error, ct);
            return;
        }

        await Send.OkAsync(
            new PostClothingArticleResponse { ClothingArticleId = result.Value },
            cancellation: ct
        );
    }
}

public sealed record PostClothingArticleRequest
{
    public required string Name { get; init; }

    public required ClothingArticleKind Kind { get; init; }

    public required ClothingCategory Category { get; init; }

    public required int BasePriceCents { get; init; }

    public required ClothingSilhouette Silhouette { get; init; }

    public required bool IsPersonalisable { get; init; }

    public required ClothingAudience Audience { get; init; }

    public required IReadOnlyList<int> GroupIds { get; init; }
}

public sealed class PostClothingArticleValidator : Validator<PostClothingArticleRequest>
{
    public PostClothingArticleValidator()
    {
        RuleFor(request => request.GroupIds).NotNull();
        this.ArticleSettings(FieldsOf);
    }

    internal static ClothingArticleFields FieldsOf(PostClothingArticleRequest request) =>
        new(
            request.Name,
            request.Kind,
            request.Category,
            request.BasePriceCents,
            request.Silhouette,
            request.IsPersonalisable,
            request.Audience,
            request.GroupIds ?? []
        );
}

public sealed record PostClothingArticleResponse
{
    public required int ClothingArticleId { get; init; }
}
