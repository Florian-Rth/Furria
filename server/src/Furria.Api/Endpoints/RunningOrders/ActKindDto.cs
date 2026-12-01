using System.Diagnostics.Contracts;
using Furria.Application.RunningOrders;

namespace Furria.Api.Endpoints.RunningOrders;

public sealed record ActKindDto
{
    public required int ActKindId { get; init; }

    public required string Name { get; init; }

    [Pure]
    public static ActKindDto? From(ActKindReference? kind) =>
        kind is null ? null : new ActKindDto { ActKindId = kind.ActKindId, Name = kind.Name };
}
