using Furria.Application.Changes;
using Furria.Application.ClubApp;
using Furria.Application.Identity;
using Furria.Application.WhatsApp;
using Furria.Infrastructure.Assistant;
using Furria.Infrastructure.Authorization;
using Furria.Infrastructure.BeerList;
using Furria.Infrastructure.Changes;
using Furria.Infrastructure.Clothing;
using Furria.Infrastructure.Club;
using Furria.Infrastructure.Events;
using Furria.Infrastructure.Gallery;
using Furria.Infrastructure.GroupMatcher;
using Furria.Infrastructure.Groups;
using Furria.Infrastructure.Halls;
using Furria.Infrastructure.Identity;
using Furria.Infrastructure.Intakes;
using Furria.Infrastructure.LiveDirection;
using Furria.Infrastructure.Logging;
using Furria.Infrastructure.Mail;
using Furria.Infrastructure.Management;
using Furria.Infrastructure.Media;
using Furria.Infrastructure.MembershipApplications;
using Furria.Infrastructure.News;
using Furria.Infrastructure.Operations;
using Furria.Infrastructure.Persistence;
using Furria.Infrastructure.Promo;
using Furria.Infrastructure.Public;
using Furria.Infrastructure.Push;
using Furria.Infrastructure.Registry;
using Furria.Infrastructure.Roles;
using Furria.Infrastructure.RunningOrders;
using Furria.Infrastructure.Start;
using Furria.Infrastructure.Studio;
using Furria.Infrastructure.Website;
using Furria.Infrastructure.WhatsApp;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Microsoft.Extensions.Options;

namespace Furria.Infrastructure;

public static class ServiceCollectionExtensions
{
    public const string DataProtectionApplicationName = "Furria";

    public static IServiceCollection AddInfrastructure(
        this IServiceCollection services,
        IConfiguration configuration
    )
    {
        services.AddFurriaPersistence(configuration);

        services
            .AddIdentityCore<Account>(options =>
            {
                options.User.RequireUniqueEmail = true;
                options.Password.RequiredLength = PasswordRule.MinimumLength;
                options.Password.RequiredUniqueChars = 1;
                options.Password.RequireDigit = false;
                options.Password.RequireLowercase = false;
                options.Password.RequireUppercase = false;
                options.Password.RequireNonAlphanumeric = false;
                options.Lockout.AllowedForNewUsers = true;
                options.Lockout.MaxFailedAccessAttempts = 5;
                options.Lockout.DefaultLockoutTimeSpan = TimeSpan.FromMinutes(15);
            })
            .AddEntityFrameworkStores<AppDbContext>()
            .AddSignInManager()
            .AddDefaultTokenProviders();
        services
            .AddOptions<IdentityPasskeyOptions>()
            .Configure<IOptions<PasskeyOptions>, IOptions<ClubAppOptions>>(
                (passkeys, relyingParty, clubApp) =>
                    PasskeyRelyingParty.Configure(passkeys, relyingParty.Value, clubApp.Value)
            );

        services
            .AddDataProtection()
            .SetApplicationName(DataProtectionApplicationName)
            .PersistKeysToDbContext<AppDbContext>();
        services.AddAuthentication();

        services.AddScoped<AccessTokenService>();
        services.AddScoped<RefreshTokenService>();
        services.AddScoped<AccountService>();
        services.AddScoped<AccountAccessService>();
        services.AddScoped<EmailConfirmationService>();
        services.AddScoped<CredentialChangeNotifier>();
        services.AddScoped<PasskeyService>();
        services.AddScoped<PushSubscriptionService>();
        services.AddScoped<PushTopicService>();
        services.AddScoped<PushSender>();
        services
            .AddHttpClient(PushSender.HttpClientName)
            .ConfigureHttpClient(client => client.Timeout = PushSender.Timeout)
            .ConfigurePrimaryHttpMessageHandler(() =>
                new SocketsHttpHandler { AllowAutoRedirect = false }
            );
        services.AddScoped<PermissionAuthorizer>();
        services.AddScoped<AffiliationLookup>();
        services.AddScoped<PersonHonoursQuery>();
        services.AddScoped<PersonService>();
        services.AddScoped<MembershipService>();
        services.AddScoped<FeeReductionService>();
        services.AddScoped<GroupService>();
        services.AddScoped<GroupMatcherService>();
        services.AddScoped<StatementPoolService>();
        services.AddScoped<GroupKindService>();
        services.AddScoped<GroupTools>();
        services.AddScoped<UsualTrainingService>();
        services.AddScoped<RoleService>();
        services.AddScoped<RunningBoardSeats>();
        services.AddScoped<ClubService>();
        services.AddScoped<SessionRecordService>();
        services.AddScoped<VenueService>();
        services.AddScoped<BoardService>();
        services.AddScoped<KeyHoldingService>();
        services.AddScoped<BeerListService>();
        services.AddScoped<BeerDrinkService>();
        services.AddScoped<ClothingArticleService>();
        services.AddScoped<ClothingCatalogueService>();
        services.AddScoped<ClothingPushes>();
        services.AddScoped<ClothingStockLedger>();
        services.AddScoped<ClothingPaymentService>();
        services.AddScoped<ClothingLoanService>();
        services.AddScoped<ClothingDesk>();
        services.AddScoped<ClothingPersonFacts>();
        services.AddScoped<ClothingStockService>();
        services.AddScoped<ClothingOrderService>();
        services.AddScoped<ClothingBatches>();
        services.AddScoped<ClothingBatchService>();
        services.AddScoped<ClothingSettingsService>();
        services.AddScoped<PlotFoilService>();
        services.AddScoped<PrintTemplateService>();
        services.AddScoped<PrintAreaService>();
        services.AddScoped<PrintLogoService>();
        services.AddScoped<PrintLogoKeepers>();
        services.AddScoped<ClothingDesignService>();
        services.AddScoped<ClothingPlotService>();
        services.AddScoped<BeerStockService>();
        services.AddScoped<BeerTabService>();
        services.AddScoped<BeerPaymentService>();
        services.AddScoped<BeerJournalService>();
        services.AddScoped<BeerTabReminderService>();
        services.AddScoped<BeerStockWarningService>();
        services.AddScoped<AnnouncementService>();
        services.AddScoped<AnnouncementMentionTargetsQuery>();
        services.AddScoped<CalendarService>();
        services.AddScoped<CalendarPushRecipients>();
        services.AddScoped<CalendarPushOutbox>();
        services.AddScoped<ChoosablePeopleService>();
        services.AddScoped<EventService>();
        services.AddScoped<ActCatalogue>();
        services.AddScoped<ActService>();
        services.AddScoped<ActKindService>();
        services.AddScoped<ActAccess>();
        services.AddScoped<ActStudioReader>();
        services.AddScoped<ActGlanceReader>();
        services.AddScoped<ActStudioGate>();
        services.AddScoped<ActStudioService>();
        services.AddScoped<ActSongService>();
        services.AddScoped<ActSongReplacementService>();
        services.AddScoped<ActSpotService>();
        services.AddScoped<ActChoreographyService>();
        services.AddScoped<ChoreographyHistory>();
        services.AddScoped<ActTimelineReader>();
        services.AddScoped<ActStepService>();
        services.AddScoped<ActStepRemovalService>();
        services.AddScoped<ActVideoRemovalService>();
        services.AddScoped<ActVideoService>();
        services.AddSingleton<SoundProfiles>();
        services.AddScoped<RunningOrderService>();
        services.AddScoped<LiveEveningService>();
        services.AddScoped<LivePushStaging>();
        services.AddScoped<LiveFollowService>();
        services.AddScoped<LiveLinkService>();
        services.AddScoped<LiveMonitorService>();
        services.AddScoped<SeatingService>();
        services.AddScoped<HallService>();
        services.AddScoped<TablePlanService>();
        services.AddScoped<EventPictures>();
        services.AddScoped<ClubRecordService>();
        services.AddScoped<ManagementService>();
        services.AddScoped<ToDoService>();
        services.AddScoped<StartService>();
        services.AddScoped<PromoService>();
        services.AddScoped<InvitationRoundService>();
        services.AddScoped<ReauthenticationService>();
        services.AddScoped<AccountSecurityService>();
        services.AddScoped<AccessRecoveryService>();
        services.AddScoped<AccountAdministrationService>();
        services.AddScoped<AccountClaimService>();
        services.AddScoped<PersonAdoptionService>();
        services.AddScoped<PersonArchiveService>();
        services.AddScoped<PersonErasureService>();
        services.AddScoped<MembershipApplicationService>();
        services.AddScoped<MembershipApplicationArrivalNotifier>();
        services.AddScoped<DatabaseHealthService>();
        services.AddSingleton<MediaRoot>();
        services.AddSingleton<MediaUrlSigner>();
        services.AddScoped<MediaStore>();
        services.AddScoped<MediaOwnerAccess>();
        services.AddSingleton<MediaPictures>();
        services.AddScoped<PictureService>();
        services.AddScoped<PictureLookup>();
        services.AddScoped<PublicFace>();
        services.AddScoped<PublicPictures>();
        services.AddScoped<MediaJobQueue>();
        services.AddHostedService<AbandonedUploadSweep>();
        services.AddHostedService<MediaFileReaper>();
        services.AddScoped<GalleryService>();
        services.AddScoped<UploadLinkService>();
        services.AddScoped<IntakeService>();
        services.AddScoped<NewsService>();
        services.AddScoped<NewsPictures>();
        services.AddScoped<MediaCopier>();
        services.AddScoped<WebsitePictureService>();
        services.AddScoped<PublicWebsitePictures>();

        services.AddScoped<MailOutbox>();
        services.AddSingleton<MailService>();
        services.AddHostedService<DatabaseMigrator>();
        services.AddHostedService<ManagingLoginSeeder>();
        services.AddHostedService<GalleryBinPurge>();
        services.AddHostedService<MailDispatcher>();
        services.AddScoped<AccessRequestService>();
        services.AddScoped<ClaimWindowService>();
        services.AddScoped<PasswordResetService>();
        services.AddSingleton<SignedOutMailRequestQueue>();
        services.AddSingleton<PasswordResetMailThrottle>();
        services.AddHostedService<SignedOutMailRequestWorker>();
        services.AddHostedService<UnconfirmedApplicationPurge>();
        services.AddHostedService<IntakeExpirySweep>();

        services.AddSingleton<HostStart>();
        services.AddSingleton<BackgroundRuns>();
        services.AddSingleton<MediaStorageSnapshot>();
        services.AddScoped<DatabaseProbe>();
        services.AddScoped<SystemStatusService>();
        services.AddScoped<SystemLogService>();
        services.AddHostedService<LogEntryPurge>();
        services.AddHostedService<MediaStorageSurvey>();
        services.AddHostedService<ActCastFreeze>();
        services.AddHostedService<BeerTabReminders>();
        services.AddHostedService<BeerStockWarnings>();
        services.AddHostedService<ClothingBatchDeadlines>();
        services.AddHostedService<PrintLogoSweep>();
        services.AddScoped<LivePushRelease>();
        services.AddScoped<CalendarPushExpansion>();
        services.AddScoped<PushOutboxDelivery>();
        services.AddHostedService<PushDispatcher>();
        services
            .AddHttpClient<WahaClient>()
            .ConfigureHttpClient(
                (serviceProvider, client) =>
                    WahaConnection.Configure(
                        client,
                        serviceProvider.GetRequiredService<IOptions<WhatsAppOptions>>().Value
                    )
            );
        services.AddScoped<WhatsAppInbox>();
        services.AddScoped<WhatsAppSessionTracker>();
        services.AddScoped<WhatsAppInboxProcessor>();
        services.AddScoped<WhatsAppSenderMatch>();
        services.AddScoped<WhatsAppAnswers>();
        services.AddScoped<WhatsAppGroupService>();
        services.AddScoped<WhatsAppConnectionService>();
        services.AddHostedService<WhatsAppInboxWorker>();
        services.AddScoped<WhatsAppPosts>();
        services.AddScoped<WhatsAppOutboxDelivery>();
        services.AddScoped<WhatsAppPostUpdates>();
        services.AddScoped<WhatsAppResults>();
        services.AddScoped<WhatsAppGroupKeeping>();
        services.AddScoped<WhatsAppGroupAddQuery>();
        services.AddSingleton<WhatsAppPacing>();
        services.AddHostedService<WhatsAppDispatcher>();
        services.AddHostedService<WhatsAppReplyDispatcher>();
        services.AddClubAssistant(configuration);
        services.AddSingleton<ChangeFeed>();
        services.AddHostedService<ChangeListener>();
        services.AddSingleton<LiveStage>();
        services.AddHostedService<LiveStageKeeper>();
        services.Configure<DataProtectionTokenProviderOptions>(options =>
            options.TokenLifespan = PasswordResetService.LinkLifetime
        );
        return services;
    }

    public static IServiceCollection AddFurriaPersistence(
        this IServiceCollection services,
        IConfiguration configuration
    )
    {
        services.Configure<IdentityOptions>(options =>
            options.Stores.SchemaVersion = IdentitySchemaVersions.Version3
        );
        services.AddSingleton<AuditTimestampInterceptor>();
        services.AddSingleton<MailOutboxSignal>();
        services.AddSingleton<OutboxSignal>(serviceProvider =>
            serviceProvider.GetRequiredService<MailOutboxSignal>()
        );
        services.AddSingleton<PushOutboxSignal>();
        services.AddSingleton<OutboxSignal>(serviceProvider =>
            serviceProvider.GetRequiredService<PushOutboxSignal>()
        );
        services.AddSingleton<WhatsAppInboxSignal>();
        services.AddSingleton<OutboxSignal>(serviceProvider =>
            serviceProvider.GetRequiredService<WhatsAppInboxSignal>()
        );
        services.AddSingleton<WhatsAppOutboxSignal>();
        services.AddSingleton<OutboxSignal>(serviceProvider =>
            serviceProvider.GetRequiredService<WhatsAppOutboxSignal>()
        );
        services.AddSingleton<WhatsAppReplySignal>();
        services.AddSingleton<OutboxSignal>(serviceProvider =>
            serviceProvider.GetRequiredService<WhatsAppReplySignal>()
        );
        services.AddSingleton<ClubAssistantSignal>();
        services.AddSingleton<OutboxSignal>(serviceProvider =>
            serviceProvider.GetRequiredService<ClubAssistantSignal>()
        );
        services.AddSingleton<MediaFileReaperSignal>();
        services.AddSingleton<OutboxSignal>(serviceProvider =>
            serviceProvider.GetRequiredService<MediaFileReaperSignal>()
        );
        services.AddSingleton<OutboxWakeUp>();
        services.AddDbContext<AppDbContext>(
            (serviceProvider, options) =>
                options
                    .UseNpgsql(
                        configuration.GetConnectionString(AppDbContext.ConnectionName),
                        npgsql =>
                            npgsql
                                .MigrationsHistoryTable("__ef_migrations_history")
                                .UseQuerySplittingBehavior(QuerySplittingBehavior.SplitQuery)
                    )
                    .UseSnakeCaseNamingConvention()
                    .AddInterceptors(
                        serviceProvider.GetRequiredService<AuditTimestampInterceptor>(),
                        serviceProvider.GetRequiredService<OutboxWakeUp>()
                    )
        );
        services.TryAddSingleton(TimeProvider.System);
        return services;
    }
}
