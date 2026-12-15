namespace Furria.Application.Operations;

public enum BackgroundJob
{
    AbandonedUploadSweep = 1,
    MediaFileReaper = 2,
    GalleryBinPurge = 3,
    MailDispatcher = 4,
    UnconfirmedApplicationPurge = 5,
    SignedOutMailRequestWorker = 7,
    LogEntryPurge = 8,
    MediaStorageSurvey = 9,
    ActCastFreeze = 10,
    BeerTabReminders = 11,
    BeerStockWarnings = 12,
    PushDispatcher = 13,
    IntakeExpirySweep = 14,
    WhatsAppInbox = 15,
    WhatsAppDispatcher = 16,
    WhatsAppReplies = 17,
    ClubAssistantAnswers = 18,
    ClothingBatchDeadlines = 19,
    PrintLogoSweep = 20,
}
