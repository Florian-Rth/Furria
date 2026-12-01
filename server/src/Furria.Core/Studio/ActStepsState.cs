using System.Diagnostics.Contracts;

namespace Furria.Core.Studio;

public sealed record ActStepsState(IReadOnlyList<StepBorders> Steps)
{
    [Pure]
    public string Fingerprint() =>
        StateFingerprint.Of(Steps.OrderBy(step => step.StepId).Select(StateFingerprint.LineOf));
}
