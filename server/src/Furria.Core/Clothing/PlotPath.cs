using System.Diagnostics.CodeAnalysis;
using System.Diagnostics.Contracts;

namespace Furria.Core.Clothing;

public sealed class PlotPath
{
    public const int MaxLength = 200_000;

    private readonly IReadOnlyList<MmPoint[]> _segments;

    private PlotPath(IReadOnlyList<MmPoint[]> segments)
    {
        _segments = segments;
    }

    [Pure]
    public static bool TryParse(string pathData, [NotNullWhen(true)] out PlotPath? path)
    {
        var segments = pathData.Length <= MaxLength ? PlotPathReader.SegmentsOf(pathData) : null;
        path = segments is { Count: > 0 } ? new PlotPath(segments) : null;
        return path is not null;
    }

    [Pure]
    public MmBox BoundsUnder(LayerTransform transform)
    {
        MmBox? bounds = null;
        foreach (var segment in _segments)
        {
            var points = segment.Select(transform.Apply).ToArray();
            var box = BoundsOfCurve(points);
            bounds = bounds?.Union(box) ?? box;
        }
        return bounds!.Value;
    }

    [Pure]
    private static MmBox BoundsOfCurve(MmPoint[] points)
    {
        var box = MmBox.Around(points[0]).Including(points[^1]);
        foreach (var t in TurningPointsOf(points))
            box = box.Including(PointAt(points, t));
        return box;
    }

    [Pure]
    private static IEnumerable<double> TurningPointsOf(MmPoint[] points) =>
        points.Length switch
        {
            3 => QuadraticTurns(points[0].X, points[1].X, points[2].X)
                .Concat(QuadraticTurns(points[0].Y, points[1].Y, points[2].Y)),
            4 => CubicTurns(points[0].X, points[1].X, points[2].X, points[3].X)
                .Concat(CubicTurns(points[0].Y, points[1].Y, points[2].Y, points[3].Y)),
            _ => [],
        };

    [Pure]
    private static IEnumerable<double> QuadraticTurns(double p0, double p1, double p2)
    {
        var denominator = p0 - 2 * p1 + p2;
        if (Math.Abs(denominator) < double.Epsilon)
            return [];

        return Inside([(p0 - p1) / denominator]);
    }

    [Pure]
    private static IEnumerable<double> CubicTurns(double p0, double p1, double p2, double p3)
    {
        var a = p1 - p0;
        var b = p2 - p1;
        var c = p3 - p2;
        var quadratic = a - 2 * b + c;
        var linear = 2 * (b - a);
        if (Math.Abs(quadratic) < 1e-12)
            return Math.Abs(linear) < 1e-12 ? [] : Inside([-a / linear]);

        var discriminant = linear * linear - 4 * quadratic * a;
        if (discriminant < 0)
            return [];

        var root = Math.Sqrt(discriminant);
        return Inside([(-linear + root) / (2 * quadratic), (-linear - root) / (2 * quadratic)]);
    }

    [Pure]
    private static IEnumerable<double> Inside(double[] candidates) =>
        candidates.Where(t => t > 0 && t < 1);

    [Pure]
    private static MmPoint PointAt(MmPoint[] points, double t)
    {
        var u = 1 - t;
        return points.Length == 3
            ? new MmPoint(
                u * u * points[0].X + 2 * u * t * points[1].X + t * t * points[2].X,
                u * u * points[0].Y + 2 * u * t * points[1].Y + t * t * points[2].Y
            )
            : new MmPoint(
                u * u * u * points[0].X
                    + 3 * u * u * t * points[1].X
                    + 3 * u * t * t * points[2].X
                    + t * t * t * points[3].X,
                u * u * u * points[0].Y
                    + 3 * u * u * t * points[1].Y
                    + 3 * u * t * t * points[2].Y
                    + t * t * t * points[3].Y
            );
    }
}
