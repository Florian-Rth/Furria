using System.Diagnostics.Contracts;
using FluentValidation;
using Furria.Api.Endpoints.Groups;
using Furria.Application.Clothing;
using Furria.Core.Clothing;

namespace Furria.Api.Endpoints.Clothing;

public sealed record ClothingDesignDataDto
{
    public required int? PrintTemplateId { get; init; }

    public required IReadOnlyList<ClothingDesignAreaDataDto> Areas { get; init; }

    public int? ExpectedPrintPriceCents { get; init; }

    [Pure]
    internal ClothingDesignDraft ToDraft() =>
        new()
        {
            PrintTemplateId = PrintTemplateId,
            Areas =
            [
                .. Areas.Select(area => new ClothingDesignAreaDraft
                {
                    PrintAreaId = area.PrintAreaId,
                    Layers = [.. area.Layers.Select(layer => layer.ToDraft())],
                }),
            ],
        };
}

public sealed record ClothingDesignAreaDataDto
{
    public required int PrintAreaId { get; init; }

    public required IReadOnlyList<ClothingDesignLayerDataDto> Layers { get; init; }
}

public sealed record ClothingDesignLayerDataDto
{
    public required DesignLayerKind Kind { get; init; }

    public required double XMm { get; init; }

    public required double YMm { get; init; }

    public required double RotationDeg { get; init; }

    public required double Scale { get; init; }

    public int? PlotFoilId { get; init; }

    public string? Text { get; init; }

    public PlotFont? FontKey { get; init; }

    public string? PathData { get; init; }

    public int? PrintLogoId { get; init; }

    public double? BoxWidthMm { get; init; }

    public double? BoxHeightMm { get; init; }

    [Pure]
    internal ClothingDesignLayerDraft ToDraft() =>
        new()
        {
            Kind = Kind,
            XMm = XMm,
            YMm = YMm,
            RotationDeg = RotationDeg,
            Scale = Scale,
            PlotFoilId = PlotFoilId,
            Text = Text?.Trim(),
            FontKey = FontKey,
            PathData = PathData,
            PrintLogoId = PrintLogoId,
            BoxWidthMm = BoxWidthMm,
            BoxHeightMm = BoxHeightMm,
        };
}

internal sealed class ClothingDesignDataValidator : AbstractValidator<ClothingDesignDataDto>
{
    private const int MaxLayersPerArea = 20;
    private const int MaxTextChars = GroupLimits.NameLength;
    private const int MaxPathCharsPerDesign = 600_000;
    private const double MaxOffsetMm = PrintArea.LargestSideMm;
    private const double MaxScale = 100;
    private const double MaxTurnDeg = 360;
    private const string AreasMessage = "Ein Design nutzt jede Druckstelle höchstens einmal.";
    private const string NumbersMessage = "Lage, Drehung und Größe sind endliche Zahlen.";
    private const string PathSizeMessage = "Das Design ist zu groß.";
    private const string MissingPartMessage = "Jede Druckstelle und jedes Element ist angegeben.";

    private static readonly int PlacementCount = Enum.GetValues<PrintPlacement>().Length;
    private static readonly string TextMessage = $"Ein Text hat höchstens {MaxTextChars} Zeichen.";
    private static readonly string LayersMessage =
        $"Jede Druckstelle trägt 1 bis {MaxLayersPerArea} Elemente.";

    public ClothingDesignDataValidator()
    {
        RuleFor(design => design.PrintTemplateId)
            .GreaterThan(0)
            .When(design => design.PrintTemplateId is not null);
        RuleFor(design => design.Areas)
            .Cascade(CascadeMode.Stop)
            .NotNull()
            .Must(areas =>
                areas.All(area =>
                    area is not null && (area.Layers?.All(layer => layer is not null) ?? true)
                )
            )
            .WithMessage(MissingPartMessage)
            .Must(areas =>
                areas.Count > 0
                && areas.Count <= PlacementCount
                && areas.Select(area => area.PrintAreaId).Distinct().Count() == areas.Count
            )
            .WithMessage(AreasMessage)
            .Must(areas => PathCharsOf(areas) <= MaxPathCharsPerDesign)
            .WithMessage(PathSizeMessage);
        RuleForEach(design => design.Areas)
            .ChildRules(area =>
            {
                area.RuleFor(fields => fields.PrintAreaId).GreaterThan(0);
                area.RuleFor(fields => fields.Layers)
                    .Cascade(CascadeMode.Stop)
                    .NotNull()
                    .Must(layers => layers.Count is > 0 and <= MaxLayersPerArea)
                    .WithMessage(LayersMessage);
                area.RuleForEach(fields => fields.Layers).ChildRules(LayerRules);
            });
    }

    private static void LayerRules(InlineValidator<ClothingDesignLayerDataDto> layer)
    {
        layer.RuleFor(fields => fields.Kind).IsInEnum();
        layer
            .RuleFor(fields => fields.FontKey)
            .IsInEnum()
            .When(fields => fields.FontKey is not null);
        layer
            .RuleFor(fields => fields)
            .Must(HasSaneNumbers)
            .WithMessage(NumbersMessage)
            .OverridePropertyName("xMm");
        layer
            .RuleFor(fields => fields.Text)
            .Must(text => text is null || text.Trim().Length <= MaxTextChars)
            .WithMessage(TextMessage);
        layer
            .RuleFor(fields => fields.PathData)
            .Must(path => path is null || path.Length <= PlotPath.MaxLength)
            .WithMessage(PathSizeMessage);
        layer
            .RuleFor(fields => fields.PlotFoilId)
            .GreaterThan(0)
            .When(fields => fields.PlotFoilId is not null);
        layer
            .RuleFor(fields => fields.PrintLogoId)
            .GreaterThan(0)
            .When(fields => fields.PrintLogoId is not null);
    }

    [Pure]
    internal static long PathCharsOf(IEnumerable<ClothingDesignAreaDataDto?> areas) =>
        areas.Sum(area => area?.Layers?.Sum(layer => (long)(layer?.PathData?.Length ?? 0)) ?? 0);

    [Pure]
    private static bool HasSaneNumbers(ClothingDesignLayerDataDto layer) =>
        IsWithin(layer.XMm, MaxOffsetMm)
        && IsWithin(layer.YMm, MaxOffsetMm)
        && IsWithin(layer.RotationDeg, MaxTurnDeg)
        && double.IsFinite(layer.Scale)
        && layer.Scale > 0
        && layer.Scale <= MaxScale
        && IsSide(layer.BoxWidthMm)
        && IsSide(layer.BoxHeightMm);

    [Pure]
    private static bool IsWithin(double value, double limit) =>
        double.IsFinite(value) && Math.Abs(value) <= limit;

    [Pure]
    private static bool IsSide(double? sideMm) =>
        sideMm is null || (double.IsFinite(sideMm.Value) && sideMm > 0 && sideMm <= MaxOffsetMm);
}
