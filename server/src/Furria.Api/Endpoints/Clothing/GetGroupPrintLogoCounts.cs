using FastEndpoints;
using Furria.Api.Authorization;
using Furria.Application.Authorization;
using Furria.Infrastructure.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed class GetGroupPrintLogoCounts
    : EndpointWithoutRequest<GetGroupPrintLogoCountsResponse>
{
    private readonly PrintLogoService _printLogoService;

    public GetGroupPrintLogoCounts(PrintLogoService printLogoService)
    {
        _printLogoService = printLogoService;
    }

    public override void Configure()
    {
        Get("manage/clothing/group-logo-counts");
        Definition.RequirePermission(FurriaPermissions.ClothingManage);
    }

    public override async Task HandleAsync(CancellationToken ct)
    {
        var counts = await _printLogoService.GroupLogoCountsAsync(ct);
        await Send.OkAsync(
            new GetGroupPrintLogoCountsResponse
            {
                Groups =
                [
                    .. counts.Select(count => new GroupPrintLogoCountDto
                    {
                        GroupId = count.GroupId,
                        LogoCount = count.LogoCount,
                    }),
                ],
            },
            cancellation: ct
        );
    }
}

public sealed record GetGroupPrintLogoCountsResponse
{
    public required IReadOnlyList<GroupPrintLogoCountDto> Groups { get; init; }
}

public sealed record GroupPrintLogoCountDto
{
    public required int GroupId { get; init; }

    public required int LogoCount { get; init; }
}
