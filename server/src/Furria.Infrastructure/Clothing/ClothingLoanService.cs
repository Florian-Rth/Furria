using System.Diagnostics.Contracts;
using System.Linq.Expressions;
using Furria.Application.Clothing;
using Furria.Application.Results;
using Furria.Core.Clothing;
using Furria.Core.Club;
using Furria.Core.Media;
using Furria.Core.Ties;
using Furria.Infrastructure.Media;
using Furria.Infrastructure.Persistence;
using Furria.Infrastructure.Registry;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace Furria.Infrastructure.Clothing;

public sealed class ClothingLoanService
{
    private const string RequestKeyIndex = "ix_clothing_loan_recorded_by_person_id_request_key";

    private static readonly Expression<Func<LoanFacts, bool>> IsToTakeBack = fact =>
        !fact.HolderIsActiveInClub || fact.IsOutOfItsGroups;

    private readonly AppDbContext _dbContext;
    private readonly ClothingStockLedger _stockLedger;
    private readonly MediaPictures _pictures;
    private readonly TimeProvider _timeProvider;

    public ClothingLoanService(
        AppDbContext dbContext,
        ClothingStockLedger stockLedger,
        MediaPictures pictures,
        TimeProvider timeProvider
    )
    {
        _dbContext = dbContext;
        _stockLedger = stockLedger;
        _pictures = pictures;
        _timeProvider = timeProvider;
    }

    public async Task<ClothingLoanPage> OpenLoansAsync(
        ClothingLoanQuery query,
        CancellationToken ct
    )
    {
        var today = ClubClock.Today(_timeProvider);
        var loans = OpenLoans();
        if (query.GroupId is { } groupId)
        {
            var memberships = _dbContext.GroupMemberships.Where(Conferring.GroupMemberships(today));
            loans = loans.Where(loan =>
                memberships.Any(membership =>
                    membership.GroupId == groupId && membership.PersonId == loan.PersonId
                )
            );
        }

        var facts = FactsOf(loans, today);
        if (query.ToTakeBackOnly)
            facts = facts.Where(IsToTakeBack);
        if (query.After is { } after)
            facts = facts.Where(Beyond(after));

        var rows = await RowsOf(
                facts
                    .OrderBy(fact => fact.HolderLastName)
                    .ThenBy(fact => fact.HolderFirstName)
                    .ThenBy(fact => fact.Loan.SinceOn)
                    .ThenBy(fact => fact.Loan.Id)
                    .Take(query.Limit + 1)
            )
            .ToListAsync(ct);
        var page = rows.Take(query.Limit).ToList();
        return new()
        {
            Loans = [.. page.Select(SummaryOf)],
            Next = rows.Count > query.Limit ? CursorOf(page[^1]) : null,
        };
    }

    public async Task<IReadOnlyList<ClothingLoanSummary>> OpenLoansOfAsync(
        int personId,
        CancellationToken ct
    )
    {
        var rows = await RowsOf(
                FactsOf(
                        OpenLoans().Where(loan => loan.PersonId == personId),
                        ClubClock.Today(_timeProvider)
                    )
                    .OrderBy(fact => fact.Loan.SinceOn)
                    .ThenBy(fact => fact.Loan.Id)
            )
            .ToListAsync(ct);
        return [.. rows.Select(SummaryOf)];
    }

    public Task<int> ToTakeBackCountAsync(CancellationToken ct) =>
        FactsOf(OpenLoans(), ClubClock.Today(_timeProvider)).CountAsync(IsToTakeBack, ct);

    public async Task<Result<int>> RecordAsync(
        ClothingLoanRecordCommand command,
        CancellationToken ct
    )
    {
        try
        {
            return await RecordOnceAsync(command, ct);
        }
        catch (DbUpdateException exception) when (IsRepeatedRequest(exception))
        {
            _dbContext.ChangeTracker.Clear();
            if (await LoanOfRequestAsync(command, ct) is { } recordedConcurrently)
                return Result<int>.Success(recordedConcurrently);
            throw;
        }
    }

    private async Task<Result<int>> RecordOnceAsync(
        ClothingLoanRecordCommand command,
        CancellationToken ct
    )
    {
        if (await LoanOfRequestAsync(command, ct) is { } recordedBefore)
            return Result<int>.Success(recordedBefore);

        if (!await _dbContext.People.AnyAsync(person => person.Id == command.PersonId, ct))
            return Result<int>.NotFound(ClothingMessages.UnknownPerson);

        if (command.SinceOn > ClubClock.Today(_timeProvider))
            return Result<int>.Validation(ClothingMessages.LoanSinceInFuture);

        await using var transaction = await _dbContext.Database.BeginTransactionAsync(ct);
        await _stockLedger.LockVariantsAsync([command.ClothingVariantId], ct);
        if (await LoanOfRequestAsync(command, ct) is { } recordedMeanwhile)
            return Result<int>.Success(recordedMeanwhile);

        var kind = await _dbContext
            .ClothingVariants.Where(variant => variant.Id == command.ClothingVariantId)
            .Select(variant => (ClothingArticleKind?)variant.Article!.Kind)
            .SingleOrDefaultAsync(ct);
        if (kind is null)
            return Result<int>.NotFound(ClothingMessages.UnknownVariantId);
        if (kind != ClothingArticleKind.Loan)
            return Result<int>.Validation(ClothingMessages.NotALoanArticle);

        var loan = new ClothingLoan
        {
            PersonId = command.PersonId,
            ClothingVariantId = command.ClothingVariantId,
            SinceOn = command.SinceOn,
            RecordedByPersonId = command.RecordedByPersonId,
            RequestKey = command.RequestKey,
        };
        _dbContext.ClothingLoans.Add(loan);
        await _dbContext.SaveChangesAsync(ct);
        await transaction.CommitAsync(ct);
        return Result<int>.Success(loan.Id);
    }

    private async Task<int?> LoanOfRequestAsync(
        ClothingLoanRecordCommand command,
        CancellationToken ct
    )
    {
        if (command.RecordedByPersonId is null)
            return null;

        return await _dbContext
            .ClothingLoans.Where(loan =>
                loan.RecordedByPersonId == command.RecordedByPersonId
                && loan.RequestKey == command.RequestKey
            )
            .Select(loan => (int?)loan.Id)
            .SingleOrDefaultAsync(ct);
    }

    [Pure]
    private static bool IsRepeatedRequest(DbUpdateException exception) =>
        exception.InnerException
            is PostgresException
            {
                SqlState: PostgresErrorCodes.UniqueViolation,
                ConstraintName: RequestKeyIndex,
            };

    public Task<Result> ReturnAsync(int clothingLoanId, int? byPersonId, CancellationToken ct) =>
        EndAsync(
            new LoanEnd(clothingLoanId, ClothingLoanEnding.Returned, byPersonId),
            loan => _stockLedger.BookReturnAsync(loan, byPersonId, ct),
            ct
        );

    public Task<Result> RetireAsync(int clothingLoanId, int? byPersonId, CancellationToken ct) =>
        EndAsync(
            new LoanEnd(clothingLoanId, ClothingLoanEnding.Retired, byPersonId),
            _ => _dbContext.SaveChangesAsync(ct),
            ct
        );

    private async Task<Result> EndAsync(
        LoanEnd end,
        Func<ClothingLoan, Task> book,
        CancellationToken ct
    )
    {
        var variantId = await _dbContext
            .ClothingLoans.Where(loan => loan.Id == end.ClothingLoanId)
            .Select(loan => (int?)loan.ClothingVariantId)
            .SingleOrDefaultAsync(ct);
        if (variantId is null)
            return Result.NotFound(ClothingMessages.UnknownLoan);

        await using var transaction = await _dbContext.Database.BeginTransactionAsync(ct);
        await _stockLedger.LockVariantsAsync([variantId.Value], ct);
        var loan = await _dbContext.ClothingLoans.SingleAsync(
            row => row.Id == end.ClothingLoanId,
            ct
        );
        if (loan.EndedOn is not null)
            return Result.Conflict(ClothingMessages.LoanEnded);

        loan.EndedOn = ClubClock.Today(_timeProvider);
        loan.Ending = end.Ending;
        loan.EndedByPersonId = end.ByPersonId;
        await book(loan);
        await transaction.CommitAsync(ct);
        return Result.Success();
    }

    private IQueryable<ClothingLoan> OpenLoans() =>
        _dbContext.ClothingLoans.AsNoTracking().Where(loan => loan.EndedOn == null);

    private IQueryable<LoanFacts> FactsOf(IQueryable<ClothingLoan> loans, DateOnly today)
    {
        var activeIds = _dbContext
            .People.Where(_dbContext.IsActiveInClubOn(today))
            .Select(person => person.Id);
        var memberships = _dbContext.GroupMemberships.Where(Conferring.GroupMemberships(today));

        return loans.Select(loan => new LoanFacts
        {
            Loan = loan,
            HolderLastName = EF.Functions.Collate(
                loan.Person == null ? "" : loan.Person.LastName,
                GermanCollation.Name
            ),
            HolderFirstName = EF.Functions.Collate(
                loan.Person == null ? "" : loan.Person.FirstName,
                GermanCollation.Name
            ),
            HolderIsActiveInClub = loan.PersonId != null && activeIds.Contains(loan.PersonId.Value),
            IsOutOfItsGroups =
                loan.Variant!.Article!.Audience == ClothingAudience.Groups
                && !loan.Variant.Article.Groups.Any(link =>
                    memberships.Any(membership =>
                        membership.GroupId == link.GroupId && membership.PersonId == loan.PersonId
                    )
                ),
        });
    }

    private static IQueryable<LoanRow> RowsOf(IQueryable<LoanFacts> facts) =>
        facts.Select(fact => new LoanRow(
            fact.Loan.Id,
            fact.Loan.Person == null
                ? null
                : new ClothingPerson(
                    fact.Loan.Person.Id,
                    fact.Loan.Person.FirstName,
                    fact.Loan.Person.LastName
                ),
            fact.Loan.Variant!.ClothingArticleId,
            fact.Loan.Variant.Article!.Name,
            fact.Loan.Variant.Article.Silhouette,
            fact.Loan.Variant.Article.FrontPhotoId,
            fact.Loan.Variant.Article.FrontPhoto == null
                ? null
                : fact.Loan.Variant.Article.FrontPhoto.RenderedAt,
            fact.Loan.ClothingVariantId,
            fact.Loan.Variant.ColourName,
            fact.Loan.Variant.ColourHex,
            fact.Loan.Variant.Size,
            fact.Loan.SinceOn,
            fact.Loan.ClothingOrderLineId,
            fact.HolderIsActiveInClub,
            fact.IsOutOfItsGroups
        ));

    [Pure]
    private static Expression<Func<LoanFacts, bool>> Beyond(ClothingLoanCursor after) =>
        fact =>
            string.Compare(fact.HolderLastName, after.HolderLastName) > 0
            || (
                fact.HolderLastName == after.HolderLastName
                && (
                    string.Compare(fact.HolderFirstName, after.HolderFirstName) > 0
                    || (
                        fact.HolderFirstName == after.HolderFirstName
                        && (
                            fact.Loan.SinceOn > after.SinceOn
                            || (
                                fact.Loan.SinceOn == after.SinceOn
                                && fact.Loan.Id > after.ClothingLoanId
                            )
                        )
                    )
                )
            );

    [Pure]
    private static ClothingLoanCursor CursorOf(LoanRow row) =>
        new(
            row.Holder?.LastName ?? "",
            row.Holder?.FirstName ?? "",
            row.SinceOn,
            row.ClothingLoanId
        );

    private ClothingLoanSummary SummaryOf(LoanRow row) =>
        new()
        {
            ClothingLoanId = row.ClothingLoanId,
            Holder = row.Holder,
            ClothingArticleId = row.ClothingArticleId,
            ArticleName = row.ArticleName,
            Silhouette = row.Silhouette,
            FrontPhoto = _pictures.Of(
                MediaOwner.ClothingArticlePhoto(row.ClothingArticleId, ClothingPhotoSide.Front),
                row.FrontPhotoId,
                row.FrontPhotoRenderedAt
            ),
            ClothingVariantId = row.ClothingVariantId,
            ColourName = row.ColourName,
            ColourHex = row.ColourHex,
            Size = row.Size,
            SinceOn = row.SinceOn,
            ClothingOrderLineId = row.ClothingOrderLineId,
            HolderIsActiveInClub = row.HolderIsActiveInClub,
            IsToTakeBack = row.IsToTakeBack,
        };

    private sealed class LoanFacts
    {
        public required ClothingLoan Loan { get; init; }

        public required string HolderLastName { get; init; }

        public required string HolderFirstName { get; init; }

        public required bool HolderIsActiveInClub { get; init; }

        public required bool IsOutOfItsGroups { get; init; }
    }

    private sealed record LoanEnd(int ClothingLoanId, ClothingLoanEnding Ending, int? ByPersonId);

    private sealed record LoanRow(
        int ClothingLoanId,
        ClothingPerson? Holder,
        int ClothingArticleId,
        string ArticleName,
        ClothingSilhouette Silhouette,
        int? FrontPhotoId,
        DateTimeOffset? FrontPhotoRenderedAt,
        int ClothingVariantId,
        string ColourName,
        string ColourHex,
        string Size,
        DateOnly SinceOn,
        int? ClothingOrderLineId,
        bool HolderIsActiveInClub,
        bool IsOutOfItsGroups
    )
    {
        public bool IsToTakeBack => !HolderIsActiveInClub || IsOutOfItsGroups;
    }
}
