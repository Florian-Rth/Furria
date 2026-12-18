using System.Diagnostics.Contracts;
using System.Globalization;
using Furria.Infrastructure.Push;

namespace Furria.Infrastructure.Clothing;

internal static class ClothingPushMessages
{
    private const string ReadyTitle = "Abholbereit";
    private const string NewOrderTitle = "Neue Bestellung";
    private const string BatchDeadlineTitle = "Bestellschluss erreicht";
    private const string Separator = ", ";
    private const string Ellipsis = "…";

    private static readonly TimeSpan TimeToLive = TimeSpan.FromDays(7);

    [Pure]
    internal static OutboxPush Ready(
        int clothingOrderId,
        IReadOnlyList<string> articleNames,
        int accountId,
        DateTimeOffset now
    ) =>
        new()
        {
            AccountId = accountId,
            Title = ReadyTitle,
            Body = Fitted(string.Join(Separator, articleNames.Distinct())),
            Url = string.Create(
                CultureInfo.InvariantCulture,
                $"/clothing/orders/{clothingOrderId}"
            ),
            Tag = string.Create(CultureInfo.InvariantCulture, $"clothing-ready-{clothingOrderId}"),
            ExpiresAt = now + TimeToLive,
        };

    [Pure]
    internal static OutboxPush NewOrder(
        int clothingOrderId,
        string ordererName,
        int pieces,
        int accountId,
        DateTimeOffset now
    ) =>
        new()
        {
            AccountId = accountId,
            Title = NewOrderTitle,
            Body = Fitted(
                string.Create(
                    CultureInfo.InvariantCulture,
                    $"{ordererName} · {pieces} {(pieces == 1 ? "Teil" : "Teile")}"
                )
            ),
            Url = string.Create(
                CultureInfo.InvariantCulture,
                $"/manage/clothing/orders/{clothingOrderId}"
            ),
            Tag = string.Create(CultureInfo.InvariantCulture, $"clothing-order-{clothingOrderId}"),
            ExpiresAt = now + TimeToLive,
        };

    [Pure]
    internal static OutboxPush BatchDeadline(
        int clothingBatchId,
        string title,
        int pieces,
        int accountId,
        DateTimeOffset now
    ) =>
        new()
        {
            AccountId = accountId,
            Title = BatchDeadlineTitle,
            Body = Fitted(
                string.Create(
                    CultureInfo.InvariantCulture,
                    $"{title} · {pieces} {(pieces == 1 ? "Teil" : "Teile")}"
                )
            ),
            Url = string.Create(
                CultureInfo.InvariantCulture,
                $"/manage/clothing/batches/{clothingBatchId}"
            ),
            Tag = string.Create(CultureInfo.InvariantCulture, $"clothing-batch-{clothingBatchId}"),
            ExpiresAt = now + TimeToLive,
        };

    [Pure]
    private static string Fitted(string body) =>
        body.Length <= OutboxPush.BodyLength
            ? body
            : body[..(OutboxPush.BodyLength - Ellipsis.Length)] + Ellipsis;
}
