using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Results;
using Furria.Application.Authorization;
using Furria.Application.Clothing;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class PostClothingLoan : Endpoint<PostClothingLoanRequest, PostClothingLoanResponse>
{
    private readonly ClothingLoanService _clothingLoanService;

    public PostClothingLoan(ClothingLoanService clothingLoanService)
    {
        _clothingLoanService = clothingLoanService;
    }

    public override void Configure()
    {
        Post("manage/clothing/loans");
        Definition.RequirePermission(FurriaPermissions.ClothingManage);
    }

    public override async Task HandleAsync(PostClothingLoanRequest req, CancellationToken ct)
    {
        var result = await _clothingLoanService.RecordAsync(
            new ClothingLoanRecordCommand
            {
                PersonId = req.PersonId,
                RequestKey = req.RequestKey,
                ClothingVariantId = req.ClothingVariantId,
                SinceOn = req.SinceOn,
                RecordedByPersonId = User.PersonId(),
            },
            ct
        );
        if (!result.IsSuccess)
        {
            await HttpContext.Response.SendFailureAsync(result.Error, ct);
            return;
        }

        await Send.OkAsync(
            new PostClothingLoanResponse { ClothingLoanId = result.Value },
            cancellation: ct
        );
    }
}

public sealed record PostClothingLoanRequest
{
    public required int PersonId { get; init; }

    public required Guid RequestKey { get; init; }

    public required int ClothingVariantId { get; init; }

    public required DateOnly SinceOn { get; init; }
}

public sealed class PostClothingLoanValidator : Validator<PostClothingLoanRequest>
{
    public PostClothingLoanValidator()
    {
        RuleFor(request => request.PersonId).GreaterThan(0);
        RuleFor(request => request.RequestKey).NotEmpty();
        RuleFor(request => request.ClothingVariantId).GreaterThan(0);
        RuleFor(request => request.SinceOn).NotEmpty();
    }
}

public sealed record PostClothingLoanResponse
{
    public required int ClothingLoanId { get; init; }
}
