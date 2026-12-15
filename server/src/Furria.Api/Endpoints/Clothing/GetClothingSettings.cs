using FastEndpoints;
using Furria.Api.Authorization;
using Furria.Application.Authorization;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class GetClothingSettings : EndpointWithoutRequest<GetClothingSettingsResponse>
{
    private readonly ClothingSettingsService _clothingSettingsService;

    public GetClothingSettings(ClothingSettingsService clothingSettingsService)
    {
        _clothingSettingsService = clothingSettingsService;
    }

    public override void Configure()
    {
        Get("manage/clothing/settings");
        Definition.RequirePermission(FurriaPermissions.ClothingManage);
    }

    public override async Task HandleAsync(CancellationToken ct) =>
        await Send.OkAsync(
            new GetClothingSettingsResponse
            {
                PrintRateCentsPerCm = await _clothingSettingsService.PrintRateCentsPerCmAsync(ct),
            },
            cancellation: ct
        );
}

public sealed record GetClothingSettingsResponse
{
    public required int PrintRateCentsPerCm { get; init; }
}
