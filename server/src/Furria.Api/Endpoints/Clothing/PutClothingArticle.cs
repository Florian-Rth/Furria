using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Results;
using Furria.Application.Authorization;
using Furria.Application.Clothing;
using Furria.Core.Clothing;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class PutClothingArticle : Endpoint<PutClothingArticleRequest>
{
    private readonly ClothingArticleService _clothingArticleService;

    public PutClothingArticle(ClothingArticleService clothingArticleService)
    {
        _clothingArticleService = clothingArticleService;
    }

    public override void Configure()
    {
        Put("manage/clothing/articles/{clothingArticleId}");
        Definition.RequirePermission(FurriaPermissions.ClothingManage);
    }

    public override async Task HandleAsync(PutClothingArticleRequest req, CancellationToken ct)
    {
        var result = await _clothingArticleService.UpdateAsync(
            new ClothingArticleUpdateCommand
            {
                ClothingArticleId = req.ClothingArticleId,
                Settings = ClothingArticleRules.ToSettings(
                    PutClothingArticleValidator.FieldsOf(req)
                ),
            },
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

public sealed record PutClothingArticleRequest
{
    [RouteParam]
    public required int ClothingArticleId { get; init; }

    public required string Name { get; init; }

    public required ClothingArticleKind Kind { get; init; }

    public required ClothingCategory Category { get; init; }

    public required int BasePriceCents { get; init; }

    public required ClothingSilhouette Silhouette { get; init; }

    public required bool IsPersonalisable { get; init; }

    public required ClothingAudience Audience { get; init; }

    public required IReadOnlyList<int> GroupIds { get; init; }
}

public sealed class PutClothingArticleValidator : Validator<PutClothingArticleRequest>
{
    public PutClothingArticleValidator()
    {
        RuleFor(request => request.ClothingArticleId).GreaterThan(0);
        RuleFor(request => request.GroupIds).NotNull();
        this.ArticleSettings(FieldsOf);
    }

    internal static ClothingArticleFields FieldsOf(PutClothingArticleRequest request) =>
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
