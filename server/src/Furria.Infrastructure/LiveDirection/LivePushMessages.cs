using System.Diagnostics.Contracts;
using System.Globalization;
using Furria.Core.LiveDirection;
using Furria.Infrastructure.Push;

namespace Furria.Infrastructure.LiveDirection;

internal static class LivePushMessages
{
    private const string TrialPrefix = "Probelauf · ";

    private static readonly CultureInfo German = CultureInfo.GetCultureInfo("de-DE");

    private static readonly TimeSpan TimeToLive = TimeSpan.FromMinutes(15);

    [Pure]
    internal static OutboxPush For(LivePushNotice notice, int accountId, DateTimeOffset now) =>
        new()
        {
            AccountId = accountId,
            Title = Truncated(TitleOf(notice), OutboxPush.TitleLength),
            Body = Truncated(BodyOf(notice), OutboxPush.BodyLength),
            Url = string.Create(CultureInfo.InvariantCulture, $"/calendar/{notice.EventId}/live"),
            Tag = string.Create(
                CultureInfo.InvariantCulture,
                $"live-{notice.LiveEveningId}-{TagKindOf(notice.Kind)}-{notice.ActId}"
            ),
            ExpiresAt = now + TimeToLive,
        };

    [Pure]
    private static string TitleOf(LivePushNotice notice)
    {
        var title =
            notice.Kind == LivePushKind.Call
                ? $"Aufstellen: {notice.ActName}"
                : "Reihenfolge geändert";

        return notice.IsTrial ? TrialPrefix + title : title;
    }

    [Pure]
    private static string BodyOf(LivePushNotice notice) =>
        notice switch
        {
            { Kind: LivePushKind.Call } => $"Als Nächstes auf der Bühne – {notice.EventTitle}",
            { NumberNow: { } number } => string.Create(
                German,
                $"{notice.ActName} ist jetzt an {number}. Stelle – {notice.EventTitle}"
            ),
            _ => $"{notice.ActName} ist nicht mehr im Ablauf – {notice.EventTitle}",
        };

    [Pure]
    private static string TagKindOf(LivePushKind kind) =>
        kind == LivePushKind.Call ? "call" : "order";

    [Pure]
    private static string Truncated(string text, int length) =>
        text.Length <= length ? text : text[..(length - 1)] + "…";
}
