using System.Diagnostics.Contracts;

namespace Furria.Core.Clothing;

public readonly record struct MmBox(double Left, double Top, double Right, double Bottom)
{
    public double Width => Right - Left;

    public double Height => Bottom - Top;

    [Pure]
    public static MmBox Around(MmPoint point) => new(point.X, point.Y, point.X, point.Y);

    [Pure]
    public MmBox Including(MmPoint point) =>
        new(
            Math.Min(Left, point.X),
            Math.Min(Top, point.Y),
            Math.Max(Right, point.X),
            Math.Max(Bottom, point.Y)
        );

    [Pure]
    public MmBox Union(MmBox other) =>
        new(
            Math.Min(Left, other.Left),
            Math.Min(Top, other.Top),
            Math.Max(Right, other.Right),
            Math.Max(Bottom, other.Bottom)
        );

    [Pure]
    public bool LiesWithin(double widthMm, double heightMm, double toleranceMm) =>
        Left >= -toleranceMm
        && Top >= -toleranceMm
        && Right <= widthMm + toleranceMm
        && Bottom <= heightMm + toleranceMm;

    [Pure]
    public bool LiesWithin(MmBox outer, double toleranceMm) =>
        Left >= outer.Left - toleranceMm
        && Top >= outer.Top - toleranceMm
        && Right <= outer.Right + toleranceMm
        && Bottom <= outer.Bottom + toleranceMm;
}
