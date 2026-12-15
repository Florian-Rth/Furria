using FastEndpoints;
using Furria.Api.Authorization;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class GetMyPrintLogos : EndpointWithoutRequest<GetMyPrintLogosResponse>
{
    private readonly PrintLogoService _printLogoService;

    public GetMyPrintLogos(PrintLogoService printLogoService)
    {
        _printLogoService = printLogoService;
    }

    public override void Configure()
    {
        Get("clothing/logos");
        Definition.RequireAffiliation();
    }

    public override async Task HandleAsync(CancellationToken ct)
    {
        if (User.PersonId() is not { } personId)
        {
            await Send.UnauthorizedAsync(ct);
            return;
        }

        var logos = await _printLogoService.LogosOfAsync(personId, ct);
        await Send.OkAsync(
            new GetMyPrintLogosResponse { Logos = [.. logos.Select(PrintLogoDto.From)] },
            cancellation: ct
        );
    }
}

public sealed record GetMyPrintLogosResponse
{
    public required IReadOnlyList<PrintLogoDto> Logos { get; init; }
}
