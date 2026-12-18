using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Results;
using Furria.Application.Authorization;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class ReturnClothingLoan : Endpoint<ReturnClothingLoanRequest>
{
    private readonly ClothingLoanService _clothingLoanService;

    public ReturnClothingLoan(ClothingLoanService clothingLoanService)
    {
        _clothingLoanService = clothingLoanService;
    }

    public override void Configure()
    {
        Post("manage/clothing/loans/{clothingLoanId}/return");
        Definition.RequirePermission(FurriaPermissions.ClothingManage);
    }

    public override async Task HandleAsync(ReturnClothingLoanRequest req, CancellationToken ct)
    {
        var result = await _clothingLoanService.ReturnAsync(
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

public sealed record ReturnClothingLoanRequest
{
    [RouteParam]
    public required int ClothingLoanId { get; init; }
}

public sealed class ReturnClothingLoanValidator : Validator<ReturnClothingLoanRequest>
{
    public ReturnClothingLoanValidator()
    {
        RuleFor(request => request.ClothingLoanId).GreaterThan(0);
    }
}
