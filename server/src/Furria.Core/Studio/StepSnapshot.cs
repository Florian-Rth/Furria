using System.Diagnostics.Contracts;

namespace Furria.Core.Studio;

public sealed record StepSnapshot(StepBorders Borders, string Name)
{
    [Pure]
    public IEnumerable<int> FileIds() =>
        [Borders.Start.SourceMediaItemId, Borders.End.SourceMediaItemId];
}
