using System.Diagnostics.Contracts;
using System.Security.Cryptography;
using System.Text;

namespace Furria.Core.Studio;

public static class StateFingerprint
{
    [Pure]
    public static string Of(IEnumerable<string> lines) =>
        Convert.ToHexStringLower(SHA256.HashData(Encoding.UTF8.GetBytes(string.Join('\n', lines))));

    [Pure]
    public static string LineOf(StepBorders step) =>
        FormattableString.Invariant(
            $"step {step.StepId} {step.Start.SourceMediaItemId} {step.Start.Seconds:R} {step.StartNeedsCheck} {step.End.SourceMediaItemId} {step.End.Seconds:R} {step.EndNeedsCheck}"
        );
}
