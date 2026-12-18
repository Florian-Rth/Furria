using System.Buffers.Text;
using System.Diagnostics.Contracts;
using System.Globalization;
using System.Text;

namespace Furria.Application.Clothing;

public sealed record ClothingOrderCursor(DateTimeOffset PlacedAt, int ClothingOrderId)
{
    private const char Separator = '.';

    [Pure]
    public string ToToken() =>
        Base64Url.EncodeToString(
            Encoding.ASCII.GetBytes(
                string.Create(
                    CultureInfo.InvariantCulture,
                    $"{PlacedAt.UtcTicks}{Separator}{ClothingOrderId}"
                )
            )
        );

    [Pure]
    public static ClothingOrderCursor? FromToken(string token)
    {
        if (!Base64Url.IsValid(token))
            return null;

        var parts = Encoding.ASCII.GetString(Base64Url.DecodeFromChars(token)).Split(Separator);
        return
            parts.Length == 2
            && long.TryParse(
                parts[0],
                NumberStyles.None,
                CultureInfo.InvariantCulture,
                out var ticks
            )
            && ticks <= DateTimeOffset.MaxValue.UtcTicks
            && int.TryParse(parts[1], NumberStyles.None, CultureInfo.InvariantCulture, out var id)
            ? new ClothingOrderCursor(new DateTimeOffset(ticks, TimeSpan.Zero), id)
            : null;
    }
}
