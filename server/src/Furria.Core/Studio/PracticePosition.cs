using Furria.Core.Identity;
using Furria.Core.RunningOrders;

namespace Furria.Core.Studio;

public sealed class PracticePosition
{
    public int PersonId { get; set; }

    public int ActId { get; set; }

    public int StepId { get; set; }

    public Person? Person { get; set; }

    public Act? Act { get; set; }

    public ActStep? Step { get; set; }
}
