using System.Linq.Expressions;
using Furria.Application.Clothing;
using Furria.Application.Results;
using Furria.Core.Clothing;
using Furria.Core.Media;
using Furria.Infrastructure.Media;
using Furria.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Furria.Infrastructure.Clothing;

public sealed class PrintLogoService
{
    private static readonly TimeSpan PendingKeptFor = TimeSpan.FromDays(1);

    private static readonly Expression<Func<PrintLogo, bool>> IsKept = logo =>
        logo.HiddenAt == null;
    private static readonly Expression<Func<PrintLogo, bool>> IsClubOwned = logo =>
        logo.OwnerGroupId == null && logo.OwnerPersonId == null;

    private readonly AppDbContext _dbContext;
    private readonly MediaPictures _pictures;
    private readonly PrintLogoKeepers _keepers;
    private readonly TimeProvider _timeProvider;

    public PrintLogoService(
        AppDbContext dbContext,
        MediaPictures pictures,
        PrintLogoKeepers keepers,
        TimeProvider timeProvider
    )
    {
        _dbContext = dbContext;
        _pictures = pictures;
        _keepers = keepers;
        _timeProvider = timeProvider;
    }

    public async Task<IReadOnlyList<PrintLogoSummary>> GroupLogosAsync(
        int? groupId,
        CancellationToken ct
    )
    {
        var rows = await Rows(
                _dbContext
                    .PrintLogos.Where(IsKept)
                    .Where(logo =>
                        logo.OwnerGroupId != null
                        && logo.OwnerGroup!.ArchivedOn == null
                        && (groupId == null || logo.OwnerGroupId == groupId)
                    )
            )
            .ToListAsync(ct);
        return [.. rows.Select(row => SummaryOf(row, null))];
    }

    public async Task<IReadOnlyList<PrintLogoGroupCount>> GroupLogoCountsAsync(
        CancellationToken ct
    ) =>
        await _dbContext
            .PrintLogos.AsNoTracking()
            .Where(IsKept)
            .Where(logo => logo.OwnerGroupId != null && logo.OwnerGroup!.ArchivedOn == null)
            .GroupBy(logo => logo.OwnerGroupId!.Value)
            .OrderBy(group => group.Key)
            .Select(group => new PrintLogoGroupCount(group.Key, group.Count()))
            .ToListAsync(ct);

    public async Task<IReadOnlyList<PrintLogoSummary>> ClubLogosAsync(CancellationToken ct)
    {
        var rows = await Rows(_dbContext.PrintLogos.Where(IsKept).Where(IsClubOwned))
            .ToListAsync(ct);
        return [.. rows.Select(row => SummaryOf(row, null))];
    }

    internal async Task<IReadOnlyList<PrintLogoSummary>> FixedLogosOfAsync(
        IReadOnlyCollection<PrintTemplateSummary> templates,
        CancellationToken ct
    )
    {
        var logoIds = templates
            .SelectMany(template => template.Slots)
            .Select(slot => slot.FixedLogoId)
            .OfType<int>()
            .Distinct()
            .ToList();
        if (logoIds.Count == 0)
            return [];

        var rows = await Rows(_dbContext.PrintLogos.Where(logo => logoIds.Contains(logo.Id)))
            .ToListAsync(ct);
        return [.. rows.Select(row => SummaryOf(row, null))];
    }

    public async Task<int> SweepPendingAsync(CancellationToken ct)
    {
        var abandonedBefore = _timeProvider.GetUtcNow() - PendingKeptFor;
        return await _dbContext
            .PrintLogos.Where(logo =>
                logo.Kind == PrintLogoKind.Raster
                && logo.ImageId == null
                && logo.CreatedAt < abandonedBefore
            )
            .ExecuteDeleteAsync(ct);
    }

    public async Task<IReadOnlyList<PrintLogoSummary>> LogosOfAsync(
        int personId,
        CancellationToken ct
    )
    {
        var groupIds = await ClothingAudiences.GroupIdsOfAsync(
            _dbContext,
            personId,
            _timeProvider,
            ct
        );
        var rows = await Rows(
                _dbContext.PrintLogos.Where(logo =>
                    (logo.OwnerPersonId == personId && logo.HiddenAt == null)
                    || (
                        logo.OwnerGroupId != null
                        && groupIds.Contains(logo.OwnerGroupId.Value)
                        && logo.HiddenAt == null
                        && (logo.Kind == PrintLogoKind.Vector || logo.ImageId != null)
                    )
                )
            )
            .ToListAsync(ct);
        return [.. rows.Select(row => SummaryOf(row, personId))];
    }

    public async Task<Result<int>> CreateAsync(PrintLogoCommand command, CancellationToken ct)
    {
        if (command.OwnerGroupId is { } groupId)
        {
            var group = await GroupCheckAsync(groupId, ct);
            if (!group.IsSuccess)
                return Result<int>.Carrying(group);
        }

        if (command.OwnerPersonId is { } personId && await KeepsAllOwnLogosAsync(personId, ct))
            return Result<int>.Conflict(PrintMessages.TooManyOwnLogos);

        string? artwork = null;
        if (
            command.Kind == PrintLogoKind.Vector
            && !PrintLogoArtwork.TryAccept(command.SvgMarkup ?? "", out artwork)
        )
            return Result<int>.Validation(PrintMessages.UnusableArtwork);

        var logo = new PrintLogo
        {
            OwnerGroupId = command.OwnerGroupId,
            OwnerPersonId = command.OwnerPersonId,
            Name = command.Name,
            Kind = command.Kind,
            SvgMarkup = artwork,
            CreatedByPersonId = command.CreatedByPersonId,
        };
        _dbContext.PrintLogos.Add(logo);
        await _dbContext.SaveChangesAsync(ct);
        return Result<int>.Success(logo.Id);
    }

    public async Task<Result> HideGroupLogoAsync(int groupId, int printLogoId, CancellationToken ct)
    {
        var logo = await _dbContext.PrintLogos.SingleOrDefaultAsync(
            row => row.Id == printLogoId && row.OwnerGroupId == groupId && row.HiddenAt == null,
            ct
        );
        if (logo is null)
            return Result.NotFound(PrintMessages.UnknownLogo);

        return await HideAsync(logo, ct);
    }

    public async Task<Result> HideClubLogoAsync(int printLogoId, CancellationToken ct)
    {
        await using var transaction = await _dbContext.Database.BeginTransactionAsync(ct);
        var logo = await _dbContext
            .PrintLogos.FromSql($"SELECT * FROM print_logo WHERE id = {printLogoId} FOR UPDATE")
            .Where(IsKept)
            .Where(IsClubOwned)
            .SingleOrDefaultAsync(ct);
        if (logo is null)
            return Result.NotFound(PrintMessages.UnknownLogo);
        if (
            await _dbContext.PrintTemplateSlots.AnyAsync(
                slot => slot.FixedLogoId == printLogoId,
                ct
            )
        )
            return Result.Conflict(PrintMessages.LogoInTemplate);

        var hidden = await HideAsync(logo, ct);
        await transaction.CommitAsync(ct);
        return hidden;
    }

    public async Task<Result> HideOwnLogoAsync(int personId, int printLogoId, CancellationToken ct)
    {
        var logo = await _dbContext.PrintLogos.SingleOrDefaultAsync(
            row => row.Id == printLogoId && row.OwnerPersonId == personId && row.HiddenAt == null,
            ct
        );
        if (logo is null)
            return Result.NotFound(PrintMessages.UnknownLogo);

        return await HideAsync(logo, ct);
    }

    public async Task<Result> MayUploadImageAsync(
        int accountId,
        int? personId,
        int printLogoId,
        CancellationToken ct
    )
    {
        var logo = await _dbContext
            .PrintLogos.AsNoTracking()
            .Where(row => row.Id == printLogoId)
            .Select(row => new
            {
                row.Kind,
                row.OwnerGroupId,
                row.OwnerPersonId,
                IsHidden = row.HiddenAt != null,
                HasImage = row.ImageId != null,
                IsGroupArchived = row.OwnerGroup != null && row.OwnerGroup.ArchivedOn != null,
            })
            .SingleOrDefaultAsync(ct);
        if (logo is null)
            return Result.NotFound(PrintMessages.UnknownLogo);

        var mayUpload = (logo.OwnerGroupId, logo.OwnerPersonId) switch
        {
            ({ } groupId, _) => await _keepers.MayKeepGroupLogosAsync(accountId, groupId, ct),
            (_, { } ownerId) => ownerId == personId,
            _ => await _keepers.MayKeepEveryGroupLogoAsync(accountId, ct),
        };
        if (!mayUpload)
            return Result.Forbidden(PrintMessages.ForeignLogo);
        if (logo.IsHidden)
            return Result.Conflict(PrintMessages.HiddenLogo);
        if (logo.IsGroupArchived)
            return Result.Conflict(PrintMessages.ArchivedGroup);
        if (logo.Kind != PrintLogoKind.Raster)
            return Result.Conflict(PrintMessages.VectorTakesNoImage);

        return logo.HasImage ? Result.Conflict(PrintMessages.LogoHasImage) : Result.Success();
    }

    private async Task<bool> KeepsAllOwnLogosAsync(int personId, CancellationToken ct) =>
        await _dbContext.PrintLogos.CountAsync(
            logo => logo.OwnerPersonId == personId && logo.HiddenAt == null,
            ct
        ) >= PrintLogo.MaxLivePerPerson;

    private async Task<Result> HideAsync(PrintLogo logo, CancellationToken ct)
    {
        logo.HiddenAt = _timeProvider.GetUtcNow();
        await _dbContext.SaveChangesAsync(ct);
        return Result.Success();
    }

    private async Task<Result> GroupCheckAsync(int groupId, CancellationToken ct)
    {
        var isArchived = await _dbContext
            .Groups.AsNoTracking()
            .Where(group => group.Id == groupId)
            .Select(group => (bool?)(group.ArchivedOn != null))
            .SingleOrDefaultAsync(ct);

        return isArchived switch
        {
            null => Result.NotFound(PrintMessages.UnknownGroup),
            true => Result.Conflict(PrintMessages.ArchivedGroup),
            false => Result.Success(),
        };
    }

    private static IQueryable<LogoRow> Rows(IQueryable<PrintLogo> logos) =>
        logos
            .AsNoTracking()
            .OrderBy(logo => logo.OwnerPersonId == null)
            .ThenBy(logo => logo.Name)
            .ThenBy(logo => logo.Id)
            .Select(logo => new LogoRow(
                logo.Id,
                logo.Name,
                logo.Kind,
                logo.SvgMarkup,
                logo.ImageId,
                logo.Image == null ? null : logo.Image.RenderedAt,
                logo.OwnerGroupId,
                logo.OwnerGroup == null ? null : logo.OwnerGroup.Name,
                logo.OwnerPersonId
            ));

    private PrintLogoSummary SummaryOf(LogoRow row, int? viewerPersonId) =>
        new()
        {
            PrintLogoId = row.PrintLogoId,
            Name = row.Name,
            Kind = row.Kind,
            SvgMarkup = row.SvgMarkup,
            Image = _pictures.Of(
                MediaOwner.PrintLogo(row.PrintLogoId),
                row.ImageId,
                row.ImageRenderedAt
            ),
            OwnerGroup = row.OwnerGroupId is { } groupId
                ? new ClothingGroupSummary { GroupId = groupId, Name = row.OwnerGroupName! }
                : null,
            IsMine = viewerPersonId is not null && row.OwnerPersonId == viewerPersonId,
            IsPending = row.Kind == PrintLogoKind.Raster && row.ImageId is null,
        };

    private sealed record LogoRow(
        int PrintLogoId,
        string Name,
        PrintLogoKind Kind,
        string? SvgMarkup,
        int? ImageId,
        DateTimeOffset? ImageRenderedAt,
        int? OwnerGroupId,
        string? OwnerGroupName,
        int? OwnerPersonId
    );
}
