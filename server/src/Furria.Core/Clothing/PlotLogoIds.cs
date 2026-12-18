using System.Diagnostics.Contracts;
using System.Text.RegularExpressions;
using System.Xml.Linq;

namespace Furria.Core.Clothing;

internal static partial class PlotLogoIds
{
    private const string IdAttribute = "id";

    internal static void Scope(XElement source, string prefix)
    {
        var elements = source.DescendantsAndSelf().ToList();
        var ids = elements
            .Select(element => element.Attribute(IdAttribute)?.Value)
            .OfType<string>()
            .ToHashSet(StringComparer.Ordinal);
        if (ids.Count == 0)
            return;

        foreach (var element in elements)
        {
            foreach (
                var attribute in element.Attributes().Where(row => !row.IsNamespaceDeclaration)
            )
                attribute.Value =
                    attribute.Name == IdAttribute
                        ? prefix + attribute.Value
                        : ScopedReferencesOf(attribute.Value, ids, prefix);
            foreach (var text in element.Nodes().OfType<XText>())
                text.Value = ScopedReferencesOf(text.Value, ids, prefix);
        }
    }

    [Pure]
    private static string ScopedReferencesOf(
        string value,
        IReadOnlySet<string> ids,
        string prefix
    ) =>
        value.Contains('#', StringComparison.Ordinal)
            ? Reference()
                .Replace(
                    value,
                    match =>
                        ids.Contains(match.Groups[1].Value)
                            ? $"#{prefix}{match.Groups[1].Value}"
                            : match.Value
                )
            : value;

    [GeneratedRegex(@"#([A-Za-z_][\w.-]*)")]
    private static partial Regex Reference();
}
