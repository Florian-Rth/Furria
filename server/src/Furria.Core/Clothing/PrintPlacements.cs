using System.Diagnostics.Contracts;

namespace Furria.Core.Clothing;

public static class PrintPlacements
{
    [Pure]
    public static bool FitsSide(PrintPlacement placement, PrintSide side) =>
        placement switch
        {
            PrintPlacement.BreastLeft or PrintPlacement.BreastRight or PrintPlacement.FrontCenter =>
                side == PrintSide.Front,
            PrintPlacement.BackTop or PrintPlacement.BackCenter or PrintPlacement.BackBottom => side
                == PrintSide.Back,
            _ => true,
        };
}
