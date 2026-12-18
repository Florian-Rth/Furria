using System.Diagnostics.CodeAnalysis;
using System.Diagnostics.Contracts;
using System.Globalization;
using System.Text;
using System.Xml.Linq;
using Furria.Core.Club;

namespace Furria.Core.Clothing;

public static class PrintLogoArtwork
{
    private const int ViewBoxNumbers = 4;

    private static readonly char[] ViewBoxSeparators = [' ', ',', '\t', '\n', '\r'];

    [Pure]
    public static bool FitsSize(string markup) =>
        Encoding.UTF8.GetByteCount(markup) <= PrintLogo.MaxSvgBytes;

    [Pure]
    public static bool TryAccept(string markup, [NotNullWhen(true)] out string? accepted)
    {
        accepted =
            FitsSize(markup)
            && SvgSanitizer.TrySanitize(markup, out var sanitized)
            && FitsSize(sanitized)
            && HasDrawableViewBox(sanitized)
                ? sanitized
                : null;
        return accepted is not null;
    }

    [Pure]
    private static bool HasDrawableViewBox(string sanitized)
    {
        var viewBox = XDocument.Parse(sanitized).Root?.Attribute("viewBox")?.Value;
        if (viewBox is null)
            return false;

        var numbers = viewBox.Split(ViewBoxSeparators, StringSplitOptions.RemoveEmptyEntries);
        if (numbers.Length != ViewBoxNumbers)
            return false;

        var parsed = numbers.Select(ParsedOrNull).ToArray();
        return parsed.All(number => number is { } value && double.IsFinite(value))
            && parsed[2] > 0
            && parsed[3] > 0;
    }

    [Pure]
    private static double? ParsedOrNull(string number) =>
        double.TryParse(number, NumberStyles.Float, CultureInfo.InvariantCulture, out var value)
            ? value
            : null;
}
