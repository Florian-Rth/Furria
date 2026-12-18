using System.Diagnostics.Contracts;
using System.Security.Cryptography;

namespace Furria.Core.LiveDirection;

public static class LiveMonitorCode
{
    public const int Length = 6;
    public const int PresentedMaxLength = 16;

    private const string Alphabet = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";

    public static readonly TimeSpan Validity = TimeSpan.FromMinutes(10);

    public static string Generate() => RandomNumberGenerator.GetString(Alphabet, Length);

    [Pure]
    public static string? CanonicalOf(string presentedCode)
    {
        var canonical = string.Concat(
            presentedCode
                .Where(character => !char.IsWhiteSpace(character) && character != '-')
                .Select(char.ToUpperInvariant)
        );

        return canonical.Length == Length && canonical.All(Alphabet.Contains) ? canonical : null;
    }
}
