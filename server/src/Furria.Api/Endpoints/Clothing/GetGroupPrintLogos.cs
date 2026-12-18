using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class GetGroupPrintLogos
    : Endpoint<GetGroupPrintLogosRequest, GetGroupPrintLogosResponse>
{
    private readonly PrintLogoService _printLogoService;
    private readonly PrintLogoKeepers _keepers;

    public GetGroupPrintLogos(PrintLogoService printLogoService, PrintLogoKeepers keepers)
    {
        _printLogoService = printLogoService;
        _keepers = keepers;
    }

    public override void Configure()
    {
        Get("manage/clothing/group-logos");
    }

    public override async Task HandleAsync(GetGroupPrintLogosRequest req, CancellationToken ct)
    {
        var accountId = User.AccountId();
        if (accountId is null)
        {
            await Send.UnauthorizedAsync(ct);
            return;
        }

        if (!await MayReadAsync(accountId.Value, req.GroupId, ct))
        {
            await Send.ForbiddenAsync(ct);
            return;
        }

        var logos = await _printLogoService.GroupLogosAsync(req.GroupId, ct);
        await Send.OkAsync(
            new GetGroupPrintLogosResponse { Logos = [.. logos.Select(PrintLogoDto.From)] },
            cancellation: ct
        );
    }

    private Task<bool> MayReadAsync(int accountId, int? groupId, CancellationToken ct) =>
        groupId is { } id
            ? _keepers.MayKeepGroupLogosAsync(accountId, id, ct)
            : _keepers.MayKeepEveryGroupLogoAsync(accountId, ct);
}

public sealed record GetGroupPrintLogosRequest
{
    [QueryParam]
    public int? GroupId { get; init; }
}

public sealed class GetGroupPrintLogosValidator : Validator<GetGroupPrintLogosRequest>
{
    public GetGroupPrintLogosValidator()
    {
        RuleFor(request => request.GroupId)
            .GreaterThan(0)
            .When(request => request.GroupId is not null);
    }
}

public sealed record GetGroupPrintLogosResponse
{
    public required IReadOnlyList<PrintLogoDto> Logos { get; init; }
}
