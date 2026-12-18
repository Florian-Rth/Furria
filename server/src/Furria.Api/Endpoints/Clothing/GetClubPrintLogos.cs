using FastEndpoints;
using Furria.Api.Authorization;
using Furria.Application.Authorization;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class GetClubPrintLogos : EndpointWithoutRequest<GetClubPrintLogosResponse>
{
    private readonly PrintLogoService _printLogoService;

    public GetClubPrintLogos(PrintLogoService printLogoService)
    {
        _printLogoService = printLogoService;
    }

    public override void Configure()
    {
        Get("manage/clothing/club-logos");
        Definition.RequirePermission(FurriaPermissions.ClothingManage);
    }

    public override async Task HandleAsync(CancellationToken ct)
    {
        var logos = await _printLogoService.ClubLogosAsync(ct);
        await Send.OkAsync(
            new GetClubPrintLogosResponse { Logos = [.. logos.Select(PrintLogoDto.From)] },
            cancellation: ct
        );
    }
}

public sealed record GetClubPrintLogosResponse
{
    public required IReadOnlyList<PrintLogoDto> Logos { get; init; }
}
