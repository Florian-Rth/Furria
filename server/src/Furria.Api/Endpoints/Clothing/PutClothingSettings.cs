using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Application.Authorization;
using Furria.Core.Clothing;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class PutClothingSettings : Endpoint<PutClothingSettingsRequest>
{
    private readonly ClothingSettingsService _clothingSettingsService;

    public PutClothingSettings(ClothingSettingsService clothingSettingsService)
    {
        _clothingSettingsService = clothingSettingsService;
    }

    public override void Configure()
    {
        Put("manage/clothing/settings");
        Definition.RequirePermission(FurriaPermissions.ClothingManage);
    }

    public override async Task HandleAsync(PutClothingSettingsRequest req, CancellationToken ct)
    {
        await _clothingSettingsService.SetPrintRateCentsPerCmAsync(req.PrintRateCentsPerCm, ct);
        await Send.NoContentAsync(ct);
    }
}

public sealed record PutClothingSettingsRequest
{
    public required int PrintRateCentsPerCm { get; init; }
}

public sealed class PutClothingSettingsValidator : Validator<PutClothingSettingsRequest>
{
    private static readonly string PrintRateMessage =
        $"Der Druckpreis liegt zwischen 0 € und {ClothingSettings.MaxPrintRateCentsPerCm / 100} € je cm.";

    public PutClothingSettingsValidator()
    {
        RuleFor(request => request.PrintRateCentsPerCm)
            .InclusiveBetween(0, ClothingSettings.MaxPrintRateCentsPerCm)
            .WithMessage(PrintRateMessage);
    }
}
