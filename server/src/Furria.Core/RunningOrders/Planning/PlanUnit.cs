namespace Furria.Core.RunningOrders.Planning;

internal sealed class PlanUnit
{
    public int Index { get; }

    public IReadOnlyList<PlanLine> Lines { get; }

    public LineKey FirstKey { get; }

    public PlanUnit(int index, IReadOnlyList<PlanLine> lines)
    {
        Index = index;
        Lines = lines;
        FirstKey = lines[0].Key;
    }
}
