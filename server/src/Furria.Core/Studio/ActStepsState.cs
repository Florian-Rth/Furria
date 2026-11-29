using System.Diagnostics.Contracts;

namespace Furria.Core.Studio;

public sealed record ActStepsState(
    IReadOnlyList<StepBorders> Steps,
    IReadOnlyList<PartSnapshot> Parts
)
{
    [Pure]
    public string Fingerprint() =>
        StateFingerprint.Of([
            .. Steps.OrderBy(step => step.StepId).Select(StateFingerprint.LineOf),
            .. Parts.OrderBy(part => part.PartId).Select(LineOf),
        ]);

    [Pure]
    private static string LineOf(PartSnapshot part) =>
        FormattableString.Invariant($"part {part.PartId} {part.FirstStepId} {part.LastStepId}");
}
