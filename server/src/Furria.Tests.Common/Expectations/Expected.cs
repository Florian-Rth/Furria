using Furria.Infrastructure.Persistence;
using Microsoft.Extensions.DependencyInjection;

namespace Furria.Tests.Common.Expectations;

public sealed class Expected
{
    private readonly IServiceScopeFactory _scopeFactory;
    private readonly List<Func<AppDbContext, CancellationToken, Task>> _reads = [];

    public Expected(IServiceScopeFactory scopeFactory)
    {
        _scopeFactory = scopeFactory;
    }

    public PersonExpectations Person(int personId) => new(this, personId);

    public MembershipExpectations Membership(int membershipId) => new(this, membershipId);

    public MembershipSetExpectations MembershipsOfPerson(int personId) => new(this, personId);

    public MembershipPauseExpectations MembershipPause(int pauseId) => new(this, pauseId);

    public FeeReductionExpectations FeeReduction(int feeReductionId) => new(this, feeReductionId);

    public GroupExpectations Group(int groupId) => new(this, groupId);

    public GroupKindExpectations GroupKind(int groupKindId) => new(this, groupKindId);

    public MatcherStatementExpectations MatcherStatement(int statementId) => new(this, statementId);

    public MatcherStatementSetExpectations MatcherStatements() => new(this);

    public StanceExpectations Stance(int groupId, int statementId) =>
        new(this, groupId, statementId);

    public UsualTrainingTimeSetExpectations UsualTrainingTimesOf(int groupId) => new(this, groupId);

    public GroupSetExpectations Groups() => new(this);

    public GroupMembershipExpectations GroupMembership(int groupMembershipId) =>
        new(this, groupMembershipId);

    public GroupMembershipSetExpectations GroupMembershipsOf(int groupId) => new(this, groupId);

    public GroupAdminExpectations GroupAdmin(int groupAdminId) => new(this, groupAdminId);

    public GroupAdminSetExpectations GroupAdminsOf(int groupId) => new(this, groupId);

    public IntakeExpectations Intake(int intakeId) => new(this, intakeId);

    public SessionExpectations Session(int sessionId) => new(this, sessionId);

    public RoleExpectations Role(int roleId) => new(this, roleId);

    public RoleSetExpectations Roles() => new(this);

    public RoleHoldingExpectations RoleHolding(int roleHoldingId) => new(this, roleHoldingId);

    public RoleHoldingSetExpectations RoleHoldingsOfPerson(int personId) => new(this, personId);

    public AccountExpectations Account(int accountId) => new(this, accountId);

    public AccountSetExpectations Accounts() => new(this);

    public RefreshTokenExpectations RefreshTokensOf(int accountId) => new(this, accountId);

    public PersonAccountExpectations AccountOfPerson(int personId) => new(this, personId);

    public InvitationSetExpectations InvitationsOfPerson(int personId) => new(this, personId);

    public LiveInvitationExpectations LiveInvitationOfPerson(int personId) => new(this, personId);

    public PersonAccountEventExpectations AccountEventsOfPerson(int personId) =>
        new(this, personId);

    public ClaimWindowSetExpectations ClaimWindows() => new(this);

    public LiveMonitorSetExpectations LiveMonitors() => new(this);

    public VenueExpectations Venue(int venueId) => new(this, venueId);

    public ClubRecordExpectations ClubRecord() => new(this);

    public AnnouncementExpectations Announcement(int announcementId) => new(this, announcementId);

    public KeyHoldingExpectations KeyHolding(int keyHoldingId) => new(this, keyHoldingId);

    public KeyHoldingSetExpectations KeyHoldingsOfVenue(int venueId) => new(this, venueId);

    public BoardOfficeExpectations BoardOffice(int boardOfficeId) => new(this, boardOfficeId);

    public BoardSeatExpectations BoardSeat(int boardSeatId) => new(this, boardSeatId);

    public BoardSeatSetExpectations BoardSeatsOfOffice(int boardOfficeId) =>
        new(this, boardOfficeId);

    public PollExpectations Poll(int pollId) => new(this, pollId);

    public SignUpListExpectations SignUpList(int signUpListId) => new(this, signUpListId);

    public CalendarDayScheduleExpectations CalendarDaySchedule(int dayScheduleId) =>
        new(this, dayScheduleId);

    public CalendarEntryExpectations CalendarEntry(int calendarEntryId) =>
        new(this, calendarEntryId);

    public AttendanceResponseExpectations AttendanceResponsesFor(int calendarEntryId) =>
        new(this, calendarEntryId);

    public EventExpectations Event(int eventId) => new(this, eventId);

    public ActExpectations Act(int actId) => new(this, actId);

    public ActKindExpectations ActKind(int actKindId) => new(this, actKindId);

    public PracticePositionExpectations PracticePosition(int personId, int actId) =>
        new(this, personId, actId);

    public RunningOrderExpectations RunningOrder(int eventId) => new(this, eventId);

    public EmailConfirmationSetExpectations EmailConfirmationsOfAccount(int accountId) =>
        new(this, accountId);

    public PasskeySetExpectations PasskeysOfAccount(int accountId) => new(this, accountId);

    public PasskeyChallengeSetExpectations PasskeyChallenges() => new(this);

    public PushSubscriptionSetExpectations PushSubscriptionsOfAccount(int accountId) =>
        new(this, accountId);

    public MembershipApplicationSetExpectations MembershipApplications() => new(this);

    public MembershipApplicationExpectations MembershipApplication(int membershipApplicationId) =>
        new(this, membershipApplicationId);

    public MediaItemExpectations MediaItem(int mediaItemId) => new(this, mediaItemId);

    public MediaItemSetExpectations MediaItems() => new(this);

    public LogEntrySetExpectations LogEntriesContaining(string marker) => new(this, marker);

    public MediaWorkerHeartbeatSetExpectations MediaWorkerHeartbeats() => new(this);

    public AlbumExpectations Album(int albumId) => new(this, albumId);

    public GalleryItemExpectations GalleryItem(int mediaItemId) => new(this, mediaItemId);

    public NewsPostExpectations NewsPost(int newsPostId) => new(this, newsPostId);

    public WebsitePictureExpectations WebsitePicture(string slotKey, int position) =>
        new(this, slotKey, position);

    public ClothingArticleExpectations ClothingArticle(int clothingArticleId) =>
        new(this, clothingArticleId);

    public ClothingVariantExpectations ClothingVariant(int clothingVariantId) =>
        new(this, clothingVariantId);

    public ClothingOrderLineExpectations ClothingOrderLine(int clothingOrderLineId) =>
        new(this, clothingOrderLineId);

    public ClothingLoanExpectations ClothingLoan(int clothingLoanId) => new(this, clothingLoanId);

    public ClothingBatchExpectations ClothingBatch(int clothingBatchId) =>
        new(this, clothingBatchId);

    public ClothingSettingsExpectations ClothingSettings() => new(this);

    public PlotFoilExpectations PlotFoil(int plotFoilId) => new(this, plotFoilId);

    public PrintTemplateExpectations PrintTemplate(int printTemplateId) =>
        new(this, printTemplateId);

    public PrintAreaSetExpectations PrintAreasOf(int clothingArticleId) =>
        new(this, clothingArticleId);

    public PrintLogoExpectations PrintLogo(int printLogoId) => new(this, printLogoId);

    public BeerPotExpectations BeerPot(int beerPotId) => new(this, beerPotId);

    public BeerPotSetExpectations BeerPots() => new(this);

    public BeerStockExpectations BeerStockOfPot(int beerPotId) => new(this, beerPotId);

    public BeerTabExpectations BeerTabOf(int personId) => new(this, personId);

    public BeerCrateExpectations BeerCrate(int beerCrateId) => new(this, beerCrateId);

    public BeerPaymentExpectations BeerPayment(int beerPaymentId) => new(this, beerPaymentId);

    public BeerListEnrollmentExpectations BeerListEnrollment(int enrollmentId) =>
        new(this, enrollmentId);

    public BeerListEnrollmentSetExpectations BeerListEnrollmentsOfPerson(int personId) =>
        new(this, personId);

    public async Task AssertAsync(CancellationToken ct = default)
    {
        var pending = _reads.ToList();
        _reads.Clear();

        await using var scope = _scopeFactory.CreateAsyncScope();
        var dbContext = scope.ServiceProvider.GetRequiredService<AppDbContext>();

        foreach (var read in pending)
        {
            await read(dbContext, ct);
        }
    }

    internal Expected Enqueue(Func<AppDbContext, CancellationToken, Task> read)
    {
        _reads.Add(read);
        return this;
    }
}
