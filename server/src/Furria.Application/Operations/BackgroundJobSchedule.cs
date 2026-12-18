using System.Diagnostics.Contracts;

namespace Furria.Application.Operations;

public static class BackgroundJobSchedule
{
    private static readonly IReadOnlyDictionary<BackgroundJob, TimeSpan> Cadences = new Dictionary<
        BackgroundJob,
        TimeSpan
    >
    {
        [BackgroundJob.AbandonedUploadSweep] = TimeSpan.FromHours(1),
        [BackgroundJob.MediaFileReaper] = TimeSpan.FromMinutes(1),
        [BackgroundJob.GalleryBinPurge] = TimeSpan.FromHours(1),
        [BackgroundJob.MailDispatcher] = TimeSpan.FromSeconds(5),
        [BackgroundJob.UnconfirmedApplicationPurge] = TimeSpan.FromMinutes(15),
        [BackgroundJob.LogEntryPurge] = TimeSpan.FromMinutes(15),
        [BackgroundJob.MediaStorageSurvey] = TimeSpan.FromHours(6),
        [BackgroundJob.ActCastFreeze] = TimeSpan.FromHours(1),
        [BackgroundJob.BeerTabReminders] = TimeSpan.FromMinutes(15),
        [BackgroundJob.BeerStockWarnings] = TimeSpan.FromMinutes(15),
        [BackgroundJob.PushDispatcher] = TimeSpan.FromSeconds(5),
        [BackgroundJob.IntakeExpirySweep] = TimeSpan.FromMinutes(15),
        [BackgroundJob.WhatsAppInbox] = TimeSpan.FromSeconds(5),
        [BackgroundJob.WhatsAppDispatcher] = TimeSpan.FromSeconds(5),
        [BackgroundJob.WhatsAppReplies] = TimeSpan.FromSeconds(5),
        [BackgroundJob.ClubAssistantAnswers] = TimeSpan.FromSeconds(2),
        [BackgroundJob.ClothingBatchDeadlines] = TimeSpan.FromMinutes(1),
        [BackgroundJob.PrintLogoSweep] = TimeSpan.FromHours(1),
    };

    private static readonly IReadOnlyDictionary<BackgroundJob, TimeSpan> FirstRunDelays =
        new Dictionary<BackgroundJob, TimeSpan>
        {
            [BackgroundJob.MediaStorageSurvey] = TimeSpan.FromMinutes(1),
        };

    [Pure]
    public static TimeSpan? CadenceOf(BackgroundJob job) =>
        Cadences.TryGetValue(job, out var cadence) ? cadence : null;

    [Pure]
    public static TimeSpan Every(BackgroundJob job) =>
        CadenceOf(job)
        ?? throw new ArgumentOutOfRangeException(nameof(job), job, "The job runs on demand.");

    [Pure]
    public static TimeSpan FirstRunDelayOf(BackgroundJob job) =>
        FirstRunDelays.TryGetValue(job, out var delay) ? delay : TimeSpan.Zero;
}
