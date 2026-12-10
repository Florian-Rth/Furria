namespace Furria.Core.LiveDirection;

public sealed record LiveState(LiveEveningPhase Phase, int? StageActId)
{
    public static readonly LiveState Started = new(LiveEveningPhase.BeforeFirst, null);

    public bool IsLive => Phase is LiveEveningPhase.BeforeFirst or LiveEveningPhase.OnStage;
}
