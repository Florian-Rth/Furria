using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Results;
using Furria.Application.Authorization;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class RetireClothingLoan : Endpoint<RetireClothingLoanRequest>
{
    private readonly ClothingLoanService _clothingLoanService;

    public RetireClothingLoan(ClothingLoanService clothingLoanService)
    {
        _clothingLoanService = clothingLoanService;
    }

    public override void Configure()
    {
        Post("manage/clothing/loans/{clothingLoanId}/retire");
        Definition.RequirePermission(FurriaPermissions.ClothingManage);
    }

    public override async Task HandleAsync(RetireClothingLoanRequest req, CancellationToken ct)
    {
        var result = await _clothingLoanService.RetireAsync(
            req.ClothingLoanId,
            User.PersonId(),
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

public sealed record RetireClothingLoanRequest
{
    [RouteParam]
    public required int ClothingLoanId { get; init; }
}

public sealed class RetireClothingLoanValidator : Validator<RetireClothingLoanRequest>
{
    public RetireClothingLoanValidator()
    {
        RuleFor(request => request.ClothingLoanId).GreaterThan(0);
    }
}
