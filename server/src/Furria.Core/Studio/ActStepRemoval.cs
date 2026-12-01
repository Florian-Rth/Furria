using Furria.Core.RunningOrders;

namespace Furria.Core.Studio;

public sealed class ActStepRemoval
{
    public int Id { get; set; }

    public int ActId { get; set; }

    public StepsBeforeRemoval Before { get; set; } = StepsBeforeRemoval.Empty;

    public string Fingerprint { get; set; } = "";

    public Act? Act { get; set; }
}
