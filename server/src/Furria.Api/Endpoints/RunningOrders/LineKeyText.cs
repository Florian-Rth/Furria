using System.Diagnostics.Contracts;
using System.Globalization;
using System.Text.RegularExpressions;
using Furria.Core.RunningOrders;

namespace Furria.Api.Endpoints.RunningOrders;

public static partial class LineKeyText
{
    private const string ActPrefix = "act:";
    private const string GroupPrefix = "group:";

    [Pure]
    public static string Of(LineKey key) =>
        key.GroupId is { } groupId ? $"{GroupPrefix}{groupId}" : $"{ActPrefix}{key.ActId}";

    [Pure]
    public static bool IsWellFormed(string? text) => text is not null && Shape().IsMatch(text);

    [Pure]
    public static LineKey Parse(string text) =>
        text.StartsWith(GroupPrefix, StringComparison.Ordinal)
            ? LineKey.OfGroup(int.Parse(text[GroupPrefix.Length..], CultureInfo.InvariantCulture))
            : LineKey.OfAct(int.Parse(text[ActPrefix.Length..], CultureInfo.InvariantCulture));

    [GeneratedRegex("^(act|group):[1-9][0-9]{0,8}$")]
    private static partial Regex Shape();
}
