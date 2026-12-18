using System.Diagnostics.Contracts;
using System.Linq.Expressions;
using Furria.Application.Authorization;
using Furria.Application.Groups;
using Furria.Application.Identity;
using Furria.Application.Registry;
using Furria.Application.Results;
using Furria.Core.Club;
using Furria.Core.Identity;
using Furria.Core.MembershipApplications;
using Furria.Core.Text;
using Furria.Core.Ties;
using Furria.Infrastructure.Authorization;
using Furria.Infrastructure.Clothing;
using Furria.Infrastructure.Identity;
using Furria.Infrastructure.Media;
using Furria.Infrastructure.Persistence;
using Furria.Infrastructure.WhatsApp;
using Microsoft.EntityFrameworkCore;

namespace Furria.Infrastructure.Registry;

public sealed class PersonService
{
    private const string LikeEscape = "\\";
    private const string UnknownMemberMessage = "Diese Person steht nicht im Verzeichnis.";
    private const string MissingOwnPersonMessage = "Zu diesem Konto gibt es keine Person mehr.";
    private const string UnknownPersonMessage = "Diese Person steht nicht im Register.";
    private const string DecidesHerselfMessage =
        "Sie hat ein Konto und entscheidet das selbst in der App.";
    private const int SearchResultLimit = 25;

    private static readonly Expression<Func<Person, MemberCardRow>> MemberCardProjection =
        person => new MemberCardRow(
            person.Id,
            person.FirstName,
            person.LastName,
            new ContactRow(
                person.ContactVisibleToMembers,
                person.Phone,
                person.Email,
                person.Street,
                person.Zip,
                person.City
            ),
            person.Memberships.AsQueryable().Select(MembershipPeriodRow.Projection).ToList(),
            person
                .GroupMemberships.Where(membership => membership.Group!.ArchivedOn == null)
                .OrderBy(membership =>
                    EF.Functions.Collate(membership.Group!.Name, GermanCollation.Name)
                )
                .ThenBy(membership => membership.GroupId)
                .Select(membership => new TieRow(
                    membership.GroupId,
                    membership.Group!.Name,
                    membership.JoinedOn,
                    membership.LeftOn
                ))
                .ToList()
        );

    private static readonly Expression<
        Func<Person, RegisterAccessState, PersonRegistryRow>
    > PersonRegistryProjection = (person, accessState) =>
        new PersonRegistryRow(
            person.Id,
            person.FirstName,
            person.LastName,
            new ContactRow(
                person.ContactVisibleToMembers,
                person.Phone,
                person.Email,
                person.Street,
                person.Zip,
                person.City
            ),
            person.BirthDate,
            person.Memberships.AsQueryable().Select(MembershipPeriodRow.Projection).ToList(),
            person
                .GroupMemberships.Where(membership => membership.Group!.ArchivedOn == null)
                .OrderBy(membership =>
                    EF.Functions.Collate(membership.Group!.Name, GermanCollation.Name)
                )
                .ThenBy(membership => membership.GroupId)
                .Select(membership => new TieRow(
                    membership.GroupId,
                    membership.Group!.Name,
                    membership.JoinedOn,
                    membership.LeftOn
                ))
                .ToList(),
            person
                .RoleHoldings.Where(holding => holding.Role!.ArchivedOn == null)
                .OrderBy(holding => EF.Functions.Collate(holding.Role!.Name, GermanCollation.Name))
                .ThenBy(holding => holding.RoleId)
                .Select(holding => new TieRow(
                    holding.RoleId,
                    holding.Role!.Name,
                    holding.SinceOn,
                    holding.UntilOn
                ))
                .ToList(),
            person
                .FeeReductions.Select(reduction => new SessionSpan
                {
                    FirstYear = reduction.FirstSessionYear,
                    LastYear = reduction.LastSessionYear,
                })
                .ToList(),
            accessState
        );

    private static readonly Expression<
        Func<Person, UnendedTiesRow, PersonDetailsRow>
    > PersonDetailsProjection = (person, unendedTies) =>
        new PersonDetailsRow(
            person.Id,
            person.FirstName,
            person.LastName,
            new ContactRow(
                person.ContactVisibleToMembers,
                person.Phone,
                person.Email,
                person.Street,
                person.Zip,
                person.City
            ),
            person.BirthDate,
            person.ClubGroupConsent,
            person.Memberships.AsQueryable().Select(MembershipPeriodRow.Projection).ToList(),
            person
                .FeeReductions.OrderByDescending(reduction => reduction.FirstSessionYear)
                .ThenByDescending(reduction => reduction.Id)
                .Select(reduction => new PersonFeeReduction
                {
                    FeeReductionId = reduction.Id,
                    Basis = reduction.Basis,
                    FirstSessionYear = reduction.FirstSessionYear,
                    LastSessionYear = reduction.LastSessionYear,
                })
                .ToList(),
            person
                .GroupMemberships.Where(membership => membership.Group!.ArchivedOn == null)
                .OrderBy(membership =>
                    EF.Functions.Collate(membership.Group!.Name, GermanCollation.Name)
                )
                .ThenByDescending(membership => membership.JoinedOn)
                .ThenByDescending(membership => membership.Id)
                .Select(membership => new PersonGroup
                {
                    GroupId = membership.GroupId,
                    Name = membership.Group!.Name,
                    JoinedOn = membership.JoinedOn,
                    LeftOn = membership.LeftOn,
                })
                .ToList(),
            person
                .RoleHoldings.Where(holding => holding.Role!.ArchivedOn == null)
                .OrderBy(holding => EF.Functions.Collate(holding.Role!.Name, GermanCollation.Name))
                .ThenByDescending(holding => holding.SinceOn)
                .ThenByDescending(holding => holding.Id)
                .Select(holding => new PersonRole
                {
                    RoleId = holding.RoleId,
                    Name = holding.Role!.Name,
                    SinceOn = holding.SinceOn,
                    UntilOn = holding.UntilOn,
                })
                .ToList(),
            person.ContactChangedAt == null
                ? null
                : new ContactChangeDetails
                {
                    At = person.ContactChangedAt.Value,
                    ChangedBy =
                        person.ContactChangedBy == null
                            ? null
                            : new PersonReference
                            {
                                PersonId = person.ContactChangedBy.Id,
                                FirstName = person.ContactChangedBy.FirstName,
                                LastName = person.ContactChangedBy.LastName,
                            },
                },
            person
                .Memberships.Where(membership => membership.AdmittedAt != null)
                .Select(membership => new MembershipAdmissionDetails
                {
                    MembershipId = membership.Id,
                    AdmittedAt = membership.AdmittedAt!.Value,
                    AdmittedBy =
                        membership.AdmittedBy == null
                            ? null
                            : new PersonReference
                            {
                                PersonId = membership.AdmittedBy.Id,
                                FirstName = membership.AdmittedBy.FirstName,
                                LastName = membership.AdmittedBy.LastName,
                            },
                    GuardianConsentConfirmed = membership.GuardianConsentConfirmed,
                })
                .ToList(),
            person.ArchivedOn == null
                ? null
                : new PersonArchiveDetails
                {
                    ArchivedOn = person.ArchivedOn.Value,
                    ArchivedBy =
                        person.ArchivedBy == null
                            ? null
                            : new PersonReference
                            {
                                PersonId = person.ArchivedBy.Id,
                                FirstName = person.ArchivedBy.FirstName,
                                LastName = person.ArchivedBy.LastName,
                            },
                },
            unendedTies
        );

    private static readonly MemberContact WithheldContact = new()
    {
        Visibility = ContactVisibility.Hidden,
        Phone = null,
        Email = null,
        Street = null,
        Zip = null,
        City = null,
    };

    private readonly AppDbContext _dbContext;
    private readonly PermissionAuthorizer _authorizer;
    private readonly PictureLookup _pictures;
    private readonly ClothingPersonFacts _clothingFacts;
    private readonly TimeProvider _timeProvider;

    public PersonService(
        AppDbContext dbContext,
        PermissionAuthorizer authorizer,
        PictureLookup pictures,
        ClothingPersonFacts clothingFacts,
        TimeProvider timeProvider
    )
    {
        _dbContext = dbContext;
        _authorizer = authorizer;
        _pictures = pictures;
        _clothingFacts = clothingFacts;
        _timeProvider = timeProvider;
    }

    public async Task<IReadOnlyList<MemberSummary>> GetMembersAsync(CancellationToken ct)
    {
        var today = ClubClock.Today(_timeProvider);

        var rows = await _dbContext
            .People.AsNoTracking()
            .Where(AffiliationQuery.IsAffiliatedOn(today))
            .OrderBy(person => EF.Functions.Collate(person.LastName, GermanCollation.Name))
            .ThenBy(person => EF.Functions.Collate(person.FirstName, GermanCollation.Name))
            .ThenBy(person => person.Id)
            .Select(person => new MemberRow(
                person.Id,
                person.FirstName,
                person.LastName,
                person.Memberships.AsQueryable().Select(MembershipPeriodRow.Projection).ToList(),
                person
                    .GroupMemberships.AsQueryable()
                    .Where(Conferring.GroupMemberships(today))
                    .OrderBy(membership =>
                        EF.Functions.Collate(membership.Group!.Name, GermanCollation.Name)
                    )
                    .ThenBy(membership => membership.GroupId)
                    .Select(membership => new GroupReference
                    {
                        GroupId = membership.GroupId,
                        Name = membership.Group!.Name,
                    })
                    .ToList()
            ))
            .ToListAsync(ct);
        var portraits = await _pictures.PortraitsOfAsync([.. rows.Select(row => row.Id)], ct);

        return
        [
            .. rows.Select(row =>
                ToSummary(row, today) with
                {
                    Portrait = portraits.GetValueOrDefault(row.Id),
                }
            ),
        ];
    }

    public async Task<IReadOnlyList<PersonSummary>> GetAllAsync(
        PersonAccessFilter? access,
        bool archived,
        CancellationToken ct
    )
    {
        var now = _timeProvider.GetUtcNow();
        var today = ClubClock.DayOf(now);
        var ageOfConsent = await _dbContext.AgeOfConsentAsync(ct);
        var people = access is { } filter
            ? _dbContext.PeopleByAccess(filter, now, ageOfConsent)
            : _dbContext.People;

        var rows = await FiledAs(people, archived)
            .AsNoTracking()
            .OrderBy(person => EF.Functions.Collate(person.LastName, GermanCollation.Name))
            .ThenBy(person => EF.Functions.Collate(person.FirstName, GermanCollation.Name))
            .ThenBy(person => person.Id)
            .Select(
                ExpressionComposition.Bind(
                    PersonRegistryProjection,
                    _dbContext.AccessStateOn(now, ageOfConsent)
                )
            )
            .ToListAsync(ct);
        var portraits = await _pictures.PortraitsOfAsync([.. rows.Select(row => row.Id)], ct);

        return
        [
            .. rows.Select(row =>
                ToSummary(row, today) with
                {
                    Portrait = portraits.GetValueOrDefault(row.Id),
                }
            ),
        ];
    }

    public async Task<Result<ManagedPersonDetails>> GetPersonAsync(
        int personId,
        CancellationToken ct
    )
    {
        var today = ClubClock.Today(_timeProvider);

        var row = await _dbContext
            .People.AsNoTracking()
            .Where(person => person.Id == personId)
            .Select(ExpressionComposition.Bind(PersonDetailsProjection, UnendedTiesOn(today)))
            .SingleOrDefaultAsync(ct);

        if (row is null)
            return Result<ManagedPersonDetails>.NotFound(UnknownPersonMessage);

        return Result<ManagedPersonDetails>.Success(
            ToDetails(row, await _clothingFacts.OfAsync(personId, ct), today)
        );
    }

    public async Task<Result<MemberDetails>> GetMemberAsync(
        int personId,
        int viewerAccountId,
        CancellationToken ct
    )
    {
        var today = ClubClock.Today(_timeProvider);

        var row = await _dbContext
            .People.AsNoTracking()
            .Where(person => person.Id == personId)
            .Where(AffiliationQuery.IsAffiliatedOn(today))
            .Select(MemberCardProjection)
            .SingleOrDefaultAsync(ct);

        if (row is null)
            return Result<MemberDetails>.NotFound(UnknownMemberMessage);

        var visibility = await VisibilityForAsync(row.Contact, viewerAccountId, ct);
        var boardTerms = await PublicBoardTermsOfAsync(personId, ct);

        return Result<MemberDetails>.Success(
            ToDetails(row, visibility, boardTerms, today) with
            {
                Portrait = await _pictures.PortraitOfAsync(personId, ct),
            }
        );
    }

    public async Task<IReadOnlyList<PersonSearchSummary>> SearchPersonsAsync(
        string query,
        CancellationToken ct
    )
    {
        var trimmed = query.Trim();
        var expanded = ToContainsPattern(GermanFold.Expand(trimmed));
        var stripped = ToContainsPattern(GermanFold.Strip(trimmed));

        return await _dbContext
            .People.AsNoTracking()
            .Where(person => person.ArchivedOn == null)
            .Where(person =>
                EF.Functions.ILike(
                    (person.FirstName + " " + person.LastName)
                        .ToLower()
                        .Replace("ä", "ae")
                        .Replace("ö", "oe")
                        .Replace("ü", "ue")
                        .Replace("ß", "ss"),
                    expanded,
                    LikeEscape
                )
                || EF.Functions.ILike(
                    (person.FirstName + " " + person.LastName)
                        .ToLower()
                        .Replace("ä", "a")
                        .Replace("ö", "o")
                        .Replace("ü", "u")
                        .Replace("ß", "ss"),
                    stripped,
                    LikeEscape
                )
            )
            .OrderBy(person => EF.Functions.Collate(person.LastName, GermanCollation.Name))
            .ThenBy(person => EF.Functions.Collate(person.FirstName, GermanCollation.Name))
            .ThenBy(person => person.Id)
            .Take(SearchResultLimit)
            .Select(person => new PersonSearchSummary
            {
                PersonId = person.Id,
                FirstName = person.FirstName,
                LastName = person.LastName,
            })
            .ToListAsync(ct);
    }

    public async Task<Result<int>> CreateAsync(CreatePersonCommand command, CancellationToken ct)
    {
        var person = new Person
        {
            FirstName = command.FirstName,
            LastName = command.LastName,
            Email = command.Email,
            Phone = command.Phone,
            Street = command.Street,
            Zip = command.Zip,
            City = command.City,
            BirthDate = command.BirthDate,
            ContactVisibleToMembers = command.ContactVisibleToMembers,
        };

        _dbContext.People.Add(person);
        await _dbContext.SaveChangesAsync(ct);

        return Result<int>.Success(person.Id);
    }

    public async Task<Result> UpdateAsync(UpdatePersonCommand command, CancellationToken ct)
    {
        var person = await _dbContext.People.SingleOrDefaultAsync(
            row => row.Id == command.PersonId,
            ct
        );

        if (person is null)
            return Result.NotFound(UnknownPersonMessage);

        person.FirstName = command.FirstName;
        person.LastName = command.LastName;
        person.BirthDate = command.BirthDate;
        person.ContactVisibleToMembers = command.ContactVisibleToMembers;
        WriteContactDetails(person, ContactDetailsOf(command), command.ActorPersonId);
        await _dbContext.SaveChangesAsync(ct);

        return Result.Success();
    }

    public async Task<Result> FillGapsAsync(FillPersonGapsCommand command, CancellationToken ct)
    {
        var person = await _dbContext.People.SingleOrDefaultAsync(
            row => row.Id == command.PersonId,
            ct
        );

        if (person is null)
            return Result.NotFound(UnknownPersonMessage);

        person.BirthDate ??= command.BirthDate;
        person.ClubGroupConsent |= command.ClubGroupConsent;
        WriteContactDetails(
            person,
            RegistryGaps.Filled(ContactDetails.Of(person), ContactDetailsOf(command)),
            command.ActorPersonId
        );
        await _dbContext.SaveChangesAsync(ct);

        return Result.Success();
    }

    public async Task<Result> UpdateOwnContactDetailsAsync(
        UpdateOwnContactDetailsCommand command,
        CancellationToken ct
    )
    {
        var person = await _dbContext.People.SingleOrDefaultAsync(
            row => row.Id == command.PersonId,
            ct
        );

        if (person is null)
            return Result.NotFound(MissingOwnPersonMessage);

        WriteContactDetails(person, ContactDetailsOf(command), command.PersonId);
        await _dbContext.SaveChangesAsync(ct);

        return Result.Success();
    }

    public async Task<Result> UpdateOwnContactEmailAsync(
        int personId,
        string email,
        CancellationToken ct
    )
    {
        var person = await _dbContext.People.SingleOrDefaultAsync(row => row.Id == personId, ct);

        if (person is null)
            return Result.NotFound(MissingOwnPersonMessage);

        WriteContactDetails(person, ContactDetails.Of(person) with { Email = email }, personId);
        await _dbContext.SaveChangesAsync(ct);

        return Result.Success();
    }

    public async Task<Result> SetContactVisibilityAsync(
        int personId,
        bool visibleToMembers,
        CancellationToken ct
    )
    {
        var person = await _dbContext.People.SingleOrDefaultAsync(row => row.Id == personId, ct);

        if (person is null)
            return Result.NotFound(MissingOwnPersonMessage);

        person.ContactVisibleToMembers = visibleToMembers;
        await _dbContext.SaveChangesAsync(ct);

        return Result.Success();
    }

    public async Task<Result> SetClubGroupConsentAsync(
        int personId,
        bool consents,
        CancellationToken ct
    )
    {
        var person = await _dbContext.People.SingleOrDefaultAsync(row => row.Id == personId, ct);

        if (person is null)
            return Result.NotFound(MissingOwnPersonMessage);

        person.ClubGroupConsent = consents;
        if (!consents)
            await DropWaitingClubGroupAddsAsync(personId, ct);
        await _dbContext.SaveChangesAsync(ct);

        return Result.Success();
    }

    public async Task<Result> SetClubGroupConsentOnHerWordAsync(
        int personId,
        bool consents,
        CancellationToken ct
    )
    {
        var person = await _dbContext.People.SingleOrDefaultAsync(row => row.Id == personId, ct);

        if (person is null)
            return Result.NotFound(UnknownPersonMessage);
        if (await _dbContext.Users.AnyAsync(account => account.PersonId == personId, ct))
            return Result.Conflict(DecidesHerselfMessage);

        person.ClubGroupConsent = consents;
        if (!consents)
            await DropWaitingClubGroupAddsAsync(personId, ct);
        await _dbContext.SaveChangesAsync(ct);

        return Result.Success();
    }

    private async Task DropWaitingClubGroupAddsAsync(int personId, CancellationToken ct)
    {
        await _dbContext
            .OutboxWhatsApps.Where(operation =>
                operation.HostKind == WhatsAppHostKind.Person
                && operation.HostId == personId
                && operation.FailedAt == null
            )
            .ExecuteDeleteAsync(ct);
        await _dbContext
            .WhatsAppGroupAdds.Where(add =>
                add.PersonId == personId && add.State == WhatsAppGroupAddState.Requested
            )
            .ExecuteDeleteAsync(ct);
    }

    private void WriteContactDetails(Person person, ContactDetails submitted, int? actorPersonId)
    {
        if (!submitted.DiffersFrom(ContactDetails.Of(person)))
            return;

        person.Email = submitted.Email;
        person.Phone = submitted.Phone;
        person.Street = submitted.Street;
        person.Zip = submitted.Zip;
        person.City = submitted.City;
        person.ContactChangedAt = _timeProvider.GetUtcNow();
        person.ContactChangedByPersonId = actorPersonId;
    }

    [Pure]
    private static IQueryable<Person> FiledAs(IQueryable<Person> people, bool archived) =>
        archived
            ? people.Where(person => person.ArchivedOn != null)
            : people.Where(person => person.ArchivedOn == null);

    private Expression<Func<Person, UnendedTiesRow>> UnendedTiesOn(DateOnly today) =>
        person => new UnendedTiesRow(
            person
                .GroupAdminships.AsQueryable()
                .Where(ConferringOrAhead.GroupAdmins(today))
                .OrderBy(tenure => EF.Functions.Collate(tenure.Group!.Name, GermanCollation.Name))
                .ThenBy(tenure => tenure.SinceOn)
                .ThenBy(tenure => tenure.Id)
                .Select(tenure => new PersonGroupAdminTenure
                {
                    GroupId = tenure.GroupId,
                    Name = tenure.Group!.Name,
                    Function = tenure.Function,
                    SinceOn = tenure.SinceOn,
                    UntilOn = tenure.UntilOn,
                })
                .ToList(),
            _dbContext
                .BoardSeats.Where(ConferringOrAhead.BoardSeats(today))
                .Where(seat => seat.PersonId == person.Id)
                .OrderBy(seat => seat.BoardOffice!.SortOrder)
                .ThenBy(seat => EF.Functions.Collate(seat.BoardOffice!.Name, GermanCollation.Name))
                .ThenBy(seat => seat.SinceOn)
                .ThenBy(seat => seat.Id)
                .Select(seat => new PersonBoardSeat
                {
                    BoardOfficeId = seat.BoardOfficeId,
                    Name = seat.BoardOffice!.Name,
                    SinceOn = seat.SinceOn,
                    UntilOn = seat.UntilOn,
                })
                .ToList(),
            _dbContext
                .KeyHoldings.Where(RunningOrAhead.KeyHoldings(today))
                .Where(holding => holding.PersonId == person.Id)
                .OrderBy(holding => holding.Venue!.SortOrder)
                .ThenBy(holding => EF.Functions.Collate(holding.Venue!.Name, GermanCollation.Name))
                .ThenBy(holding => holding.SinceOn)
                .ThenBy(holding => holding.Id)
                .Select(holding => new PersonKeyHolding
                {
                    VenueId = holding.VenueId,
                    Name = holding.Venue!.Name,
                    SinceOn = holding.SinceOn,
                    UntilOn = holding.UntilOn,
                })
                .ToList(),
            person
                .GroupMemberships.AsQueryable()
                .Where(RunningOrAhead.GroupMemberships(today))
                .Where(membership => membership.Group!.ArchivedOn != null)
                .OrderBy(membership =>
                    EF.Functions.Collate(membership.Group!.Name, GermanCollation.Name)
                )
                .ThenBy(membership => membership.JoinedOn)
                .Select(membership => new PersonArchivedParentTie
                {
                    Kind = ArchivedParentTieKind.Group,
                    Name = membership.Group!.Name,
                    SinceOn = membership.JoinedOn,
                })
                .ToList(),
            person
                .RoleHoldings.AsQueryable()
                .Where(RunningOrAhead.RoleHoldings(today))
                .Where(holding => holding.Role!.ArchivedOn != null)
                .OrderBy(holding => EF.Functions.Collate(holding.Role!.Name, GermanCollation.Name))
                .ThenBy(holding => holding.SinceOn)
                .Select(holding => new PersonArchivedParentTie
                {
                    Kind = ArchivedParentTieKind.Role,
                    Name = holding.Role!.Name,
                    SinceOn = holding.SinceOn,
                })
                .ToList(),
            person
                .GroupAdminships.AsQueryable()
                .Where(RunningOrAhead.GroupAdmins(today))
                .Where(tenure => tenure.Group!.ArchivedOn != null)
                .OrderBy(tenure => EF.Functions.Collate(tenure.Group!.Name, GermanCollation.Name))
                .ThenBy(tenure => tenure.SinceOn)
                .Select(tenure => new PersonArchivedParentTie
                {
                    Kind = ArchivedParentTieKind.GroupAdmin,
                    Name = tenure.Group!.Name,
                    SinceOn = tenure.SinceOn,
                })
                .ToList(),
            _dbContext
                .BoardSeats.Where(RunningOrAhead.BoardSeats(today))
                .Where(seat => seat.PersonId == person.Id && seat.BoardOffice!.ArchivedOn != null)
                .OrderBy(seat => seat.BoardOffice!.SortOrder)
                .ThenBy(seat => seat.SinceOn)
                .Select(seat => new PersonArchivedParentTie
                {
                    Kind = ArchivedParentTieKind.BoardSeat,
                    Name = seat.BoardOffice!.Name,
                    SinceOn = seat.SinceOn,
                })
                .ToList()
        );

    private Task<List<MemberBoardTerm>> PublicBoardTermsOfAsync(
        int personId,
        CancellationToken ct
    ) =>
        _dbContext
            .BoardSeats.AsNoTracking()
            .Where(seat => seat.PersonId == personId && seat.BoardOffice!.IsPublic)
            .OrderByDescending(seat => seat.SinceOn)
            .ThenBy(seat => seat.BoardOffice!.SortOrder)
            .ThenBy(seat => seat.Id)
            .Select(seat => new MemberBoardTerm
            {
                BoardOfficeId = seat.BoardOfficeId,
                Office = seat.BoardOffice!.Name,
                Icon = seat.BoardOffice.Icon,
                Since = seat.SinceOn,
                Until = seat.UntilOn,
            })
            .ToListAsync(ct);

    private async Task<ContactVisibility> VisibilityForAsync(
        ContactRow contact,
        int viewerAccountId,
        CancellationToken ct
    )
    {
        if (contact.VisibleToMembers)
            return ContactVisibility.Shared;

        var revealed = await _authorizer.IsGrantedAsync(
            viewerAccountId,
            FurriaPermissions.PersonsReadDetails,
            ct
        );

        return revealed ? ContactVisibility.RevealedByPermission : ContactVisibility.Hidden;
    }

    private static MemberDetails ToDetails(
        MemberCardRow row,
        ContactVisibility visibility,
        IReadOnlyList<MemberBoardTerm> boardTerms,
        DateOnly today
    )
    {
        var chain = MembershipPeriodRow.ChainOf(row.Memberships, today);

        return new MemberDetails
        {
            PersonId = row.Id,
            FirstName = row.FirstName,
            LastName = row.LastName,
            MembershipState = chain.State,
            MemberSince = chain.MemberSince,
            Groups =
            [
                .. RunningTies(row.Groups, today)
                    .Select(tie => new MemberGroup
                    {
                        GroupId = tie.Id,
                        Name = tie.Name,
                        Since = tie.Since,
                    }),
            ],
            BoardTerms = boardTerms,
            Contact = ToContact(row.Contact, visibility),
        };
    }

    private static ManagedPersonDetails ToDetails(
        PersonDetailsRow row,
        PersonClothing clothing,
        DateOnly today
    )
    {
        var chain = MembershipPeriodRow.ChainOf(row.Memberships, today);

        return new ManagedPersonDetails
        {
            PersonId = row.Id,
            FirstName = row.FirstName,
            LastName = row.LastName,
            Email = row.Contact.Email,
            Phone = row.Contact.Phone,
            Street = row.Contact.Street,
            Zip = row.Contact.Zip,
            City = row.Contact.City,
            BirthDate = row.BirthDate,
            ContactVisibleToMembers = row.Contact.VisibleToMembers,
            ClubGroupConsent = row.ClubGroupConsent,
            ContactChange = row.ContactChange,
            Archive = row.Archive,
            MembershipState = chain.State,
            MemberSince = chain.MemberSince,
            Memberships = chain.All,
            Admissions = row.Admissions,
            FeeReductions = row.FeeReductions,
            Groups = row.Groups,
            Roles = row.Roles,
            UnendedGroupAdminTenures = row.UnendedTies.GroupAdminTenures,
            UnendedBoardSeats = row.UnendedTies.BoardSeats,
            UnendedKeyHoldings = row.UnendedTies.KeyHoldings,
            UnendedTiesUnderArchivedParents = row.UnendedTies.UnderArchivedParents,
            OpenClothingLoans = clothing.OpenLoans,
            OpenClothingLines = clothing.OpenLines,
        };
    }

    private static ContactDetails ContactDetailsOf(UpdatePersonCommand command) =>
        new()
        {
            Email = command.Email,
            Phone = command.Phone,
            Street = command.Street,
            Zip = command.Zip,
            City = command.City,
        };

    private static ContactDetails ContactDetailsOf(FillPersonGapsCommand command) =>
        new()
        {
            Email = command.Email,
            Phone = command.Phone,
            Street = command.Street,
            Zip = command.Zip,
            City = command.City,
        };

    private static ContactDetails ContactDetailsOf(UpdateOwnContactDetailsCommand command) =>
        new()
        {
            Email = command.Email,
            Phone = command.Phone,
            Street = command.Street,
            Zip = command.Zip,
            City = command.City,
        };

    private static MemberContact ToContact(ContactRow row, ContactVisibility visibility) =>
        visibility == ContactVisibility.Hidden
            ? WithheldContact
            : new MemberContact
            {
                Visibility = visibility,
                Phone = row.Phone,
                Email = row.Email,
                Street = row.Street,
                Zip = row.Zip,
                City = row.City,
            };

    private static IReadOnlyList<TieSince> RunningTies(
        IReadOnlyList<TieRow> rows,
        DateOnly today
    ) =>
        [
            .. rows.GroupBy(row => row.Id)
                .Where(tie => tie.Any(row => row.Period.IsRunningOn(today)))
                .Select(tie => new TieSince(
                    tie.Key,
                    tie.First().Name,
                    tie.Min(row => row.StartedOn)
                )),
        ];

    private static PersonSummary ToSummary(PersonRegistryRow row, DateOnly today)
    {
        var chain = MembershipPeriodRow.ChainOf(row.Memberships, today);

        return new PersonSummary
        {
            PersonId = row.Id,
            FirstName = row.FirstName,
            LastName = row.LastName,
            Email = row.Contact.Email,
            Phone = row.Contact.Phone,
            Street = row.Contact.Street,
            Zip = row.Contact.Zip,
            City = row.Contact.City,
            BirthDate = row.BirthDate,
            ContactVisibleToMembers = row.Contact.VisibleToMembers,
            MembershipState = chain.State,
            MemberSince = chain.MemberSince,
            Groups =
            [
                .. RunningTies(row.Groups, today)
                    .Select(tie => new GroupReference { GroupId = tie.Id, Name = tie.Name }),
            ],
            Roles =
            [
                .. RunningTies(row.Roles, today)
                    .Select(tie => new RoleReference { RoleId = tie.Id, Name = tie.Name }),
            ],
            AccessState = row.AccessState,
            FeeReduced = row.FeeReductions.Any(span => span.Contains(ClubSession.YearOf(today))),
        };
    }

    private static MemberSummary ToSummary(MemberRow row, DateOnly today) =>
        new()
        {
            PersonId = row.Id,
            FirstName = row.FirstName,
            LastName = row.LastName,
            MembershipState = MembershipPeriodRow.ChainOf(row.Memberships, today).State,
            Groups = [.. row.Groups.DistinctBy(group => group.GroupId)],
        };

    private static string ToContainsPattern(string folded) =>
        "%"
        + folded
            .Replace("\\", "\\\\", StringComparison.Ordinal)
            .Replace("%", "\\%", StringComparison.Ordinal)
            .Replace("_", "\\_", StringComparison.Ordinal)
        + "%";

    private sealed record MemberRow(
        int Id,
        string FirstName,
        string LastName,
        IReadOnlyList<MembershipPeriodRow> Memberships,
        IReadOnlyList<GroupReference> Groups
    );

    private sealed record PersonRegistryRow(
        int Id,
        string FirstName,
        string LastName,
        ContactRow Contact,
        DateOnly? BirthDate,
        IReadOnlyList<MembershipPeriodRow> Memberships,
        IReadOnlyList<TieRow> Groups,
        IReadOnlyList<TieRow> Roles,
        IReadOnlyList<SessionSpan> FeeReductions,
        RegisterAccessState AccessState
    );

    private sealed record PersonDetailsRow(
        int Id,
        string FirstName,
        string LastName,
        ContactRow Contact,
        DateOnly? BirthDate,
        bool ClubGroupConsent,
        IReadOnlyList<MembershipPeriodRow> Memberships,
        IReadOnlyList<PersonFeeReduction> FeeReductions,
        IReadOnlyList<PersonGroup> Groups,
        IReadOnlyList<PersonRole> Roles,
        ContactChangeDetails? ContactChange,
        IReadOnlyList<MembershipAdmissionDetails> Admissions,
        PersonArchiveDetails? Archive,
        UnendedTiesRow UnendedTies
    );

    private sealed record UnendedTiesRow(
        IReadOnlyList<PersonGroupAdminTenure> GroupAdminTenures,
        IReadOnlyList<PersonBoardSeat> BoardSeats,
        IReadOnlyList<PersonKeyHolding> KeyHoldings,
        IReadOnlyList<PersonArchivedParentTie> GroupsUnderArchivedParents,
        IReadOnlyList<PersonArchivedParentTie> RolesUnderArchivedParents,
        IReadOnlyList<PersonArchivedParentTie> GroupAdminTenuresUnderArchivedParents,
        IReadOnlyList<PersonArchivedParentTie> BoardSeatsUnderArchivedParents
    )
    {
        public IReadOnlyList<PersonArchivedParentTie> UnderArchivedParents =>
            [
                .. GroupsUnderArchivedParents,
                .. RolesUnderArchivedParents,
                .. GroupAdminTenuresUnderArchivedParents,
                .. BoardSeatsUnderArchivedParents,
            ];
    }

    private sealed record MemberCardRow(
        int Id,
        string FirstName,
        string LastName,
        ContactRow Contact,
        IReadOnlyList<MembershipPeriodRow> Memberships,
        IReadOnlyList<TieRow> Groups
    );

    private sealed record ContactRow(
        bool VisibleToMembers,
        string? Phone,
        string? Email,
        string? Street,
        string? Zip,
        string? City
    );

    private sealed record TieRow(int Id, string Name, DateOnly StartedOn, DateOnly? EndedOn)
    {
        [Pure]
        public DatePeriod Period => new() { Start = StartedOn, End = EndedOn };
    }

    private sealed record TieSince(int Id, string Name, DateOnly Since);
}
