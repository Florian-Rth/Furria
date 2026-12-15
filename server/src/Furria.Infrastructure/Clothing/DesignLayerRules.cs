using System.Diagnostics.Contracts;
using Furria.Application.Clothing;
using Furria.Application.Results;
using Furria.Core.Clothing;

namespace Furria.Infrastructure.Clothing;

internal static class DesignLayerRules
{
    [Pure]
    public static Result CompletenessCheck(
        ClothingDesignLayerDraft layer,
        IReadOnlyDictionary<int, PrintLogo> logos
    ) =>
        layer.Kind switch
        {
            DesignLayerKind.Text => IsCompleteText(layer)
                ? FoilCheck(layer, needsFoil: true)
                : Result.Validation(PrintMessages.LayerIncomplete),
            DesignLayerKind.Shape => IsCompleteShape(layer)
                ? FoilCheck(layer, needsFoil: true)
                : Result.Validation(PrintMessages.LayerIncomplete),
            _ => IsCompleteLogo(layer)
                ? FoilCheck(layer, logos[layer.PrintLogoId!.Value].Kind == PrintLogoKind.Vector)
                : Result.Validation(PrintMessages.LayerIncomplete),
        };

    [Pure]
    private static Result FoilCheck(ClothingDesignLayerDraft layer, bool needsFoil) =>
        layer.PlotFoilId is not null == needsFoil
            ? Result.Success()
            : Result.Validation(PrintMessages.LayerFoilMismatch);

    [Pure]
    private static bool IsCompleteText(ClothingDesignLayerDraft layer) =>
        !string.IsNullOrWhiteSpace(layer.Text)
        && layer.FontKey is not null
        && !string.IsNullOrWhiteSpace(layer.PathData)
        && layer.PrintLogoId is null;

    [Pure]
    private static bool IsCompleteShape(ClothingDesignLayerDraft layer) =>
        !string.IsNullOrWhiteSpace(layer.PathData)
        && layer.PrintLogoId is null
        && layer.Text is null
        && layer.FontKey is null;

    [Pure]
    private static bool IsCompleteLogo(ClothingDesignLayerDraft layer) =>
        layer.PrintLogoId is not null
        && layer.BoxWidthMm is > 0
        && layer.BoxHeightMm is > 0
        && layer.PathData is null
        && layer.Text is null;
}
