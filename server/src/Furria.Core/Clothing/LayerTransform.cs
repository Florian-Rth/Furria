using System.Diagnostics.Contracts;

namespace Furria.Core.Clothing;

public readonly record struct LayerTransform(
    double XMm,
    double YMm,
    double RotationDeg,
    double Scale
)
{
    [Pure]
    public MmPoint Apply(MmPoint point)
    {
        var radians = RotationDeg * Math.PI / 180;
        var (sin, cos) = Math.SinCos(radians);
        var x = point.X * Scale;
        var y = point.Y * Scale;
        return new MmPoint(XMm + x * cos - y * sin, YMm + x * sin + y * cos);
    }

    [Pure]
    public MmBox BoundsOfBox(double widthMm, double heightMm) =>
        MmBox
            .Around(Apply(new MmPoint(0, 0)))
            .Including(Apply(new MmPoint(widthMm, 0)))
            .Including(Apply(new MmPoint(widthMm, heightMm)))
            .Including(Apply(new MmPoint(0, heightMm)));
}
