namespace Furria.Core.Clothing;

public readonly record struct MmPoint(double X, double Y)
{
    public static MmPoint operator +(MmPoint left, MmPoint right) =>
        new(left.X + right.X, left.Y + right.Y);

    public static MmPoint operator -(MmPoint left, MmPoint right) =>
        new(left.X - right.X, left.Y - right.Y);
}
