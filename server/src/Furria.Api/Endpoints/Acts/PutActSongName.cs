using FastEndpoints;
using FluentValidation;
using Furria.Api.Authorization;
using Furria.Api.Results;
using Furria.Application.Studio;
using Furria.Core.Studio;
using Furria.Infrastructure.Studio;

namespace Furria.Api.Endpoints.Acts;

public sealed class PutActSongName : Endpoint<PutActSongNameRequest>
{
    private readonly ActSongService _songService;

    public PutActSongName(ActSongService songService)
    {
        _songService = songService;
    }

    public override void Configure()
    {
        Put("acts/{actId}/songs/{songId}/name");
    }

    public override async Task HandleAsync(PutActSongNameRequest req, CancellationToken ct)
    {
        var accountId = User.AccountId();
        if (accountId is null)
        {
            await Send.UnauthorizedAsync(ct);
            return;
        }

        var result = await _songService.RenameAsync(
            accountId.Value,
            new ActSongNameCommand
            {
                ActId = req.ActId,
                SongId = req.SongId,
                Name = req.Name,
            },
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

public sealed record PutActSongNameRequest
{
    [RouteParam]
    public required int ActId { get; init; }

    [RouteParam]
    public required int SongId { get; init; }

    public required string? Name { get; init; }
}

public sealed class PutActSongNameValidator : Validator<PutActSongNameRequest>
{
    public PutActSongNameValidator()
    {
        RuleFor(request => request.ActId).GreaterThan(0);
        RuleFor(request => request.SongId).GreaterThan(0);
        RuleFor(request => request.Name).MaximumLength(ActSong.NameLength);
    }
}
