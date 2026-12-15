using Furria.Core.Clothing;
using Xunit;

namespace Furria.Api.Tests.Clothing;

public sealed class PlotPathTests
{
    private const double Precision = 1e-9;

    private static readonly LayerTransform Untouched = new(0, 0, 0, 1);

    public static TheoryData<string, string, MmBox> MeasuredPaths =>
        new()
        {
            { "a rectangle", "M0 0H100V50H0Z", new(0, 0, 100, 50) },
            { "relative lines repeated", "m10 10 l20 0 0 30z", new(10, 10, 30, 40) },
            { "a cubic bulging upwards", "M0 0C0 -10 10 -10 10 0", new(0, -7.5, 10, 0) },
            { "a quadratic bulging downwards", "M0 0Q5 10 10 0", new(0, 0, 10, 5) },
            { "a smooth quadratic reflected", "M0 0Q5 10 10 0T20 0", new(0, -5, 20, 5) },
            {
                "a smooth cubic reflected",
                "M0 0C0 10 10 10 10 0S20 -10 20 0",
                new(0, -7.5, 20, 7.5)
            },
            { "numbers packed without spaces", "M0,0L1.5.5-2-3", new(-2, -3, 1.5, 0.5) },
            { "exponents", "M0 0L1e1 2E-1", new(0, 0, 10, 0.2) },
            { "two subpaths", "M0 0h1v1zm10 10h1v1z", new(0, 0, 11, 11) },
        };

    public static TheoryData<string, string> RefusedPaths =>
        new()
        {
            { "nothing", "" },
            { "only a move", "M10 10" },
            { "no move first", "L10 10" },
            { "an arc", "M0 0A5 5 0 0 1 10 0" },
            { "a missing number", "M0 0L10" },
            { "a stray word", "M0 0L10 10 hello" },
            { "a number too large", "M0 0L1e400 0" },
        };

    [Theory]
    [MemberData(nameof(MeasuredPaths))]
    public void Should_MeasureTheTightBounds_When_ThePathIsValid(
        string _,
        string pathData,
        MmBox expected
    ) => AssertClose(expected, BoundsOf(pathData, Untouched));

    [Theory]
    [MemberData(nameof(RefusedPaths))]
    public void Should_RefuseThePath_When_ItIsNoDrawablePath(string _, string pathData) =>
        Assert.False(PlotPath.TryParse(pathData, out var _));

    [Fact]
    public void Should_ScaleRotateThenMove_When_ALayerIsTransformed() =>
        AssertClose(
            new MmBox(60, 50, 100, 70),
            BoundsOf("M0 0H10V20H0Z", new LayerTransform(100, 50, 90, 2))
        );

    [Fact]
    public void Should_MeasureTheRotatedCurveItself_When_ACurveIsTurned() =>
        AssertClose(
            new MmBox(-7.5, 0, 0, 10),
            BoundsOf("M0 0C0 10 10 10 10 0", new LayerTransform(0, 0, 90, 1))
        );

    private static MmBox BoundsOf(string pathData, LayerTransform transform)
    {
        Assert.True(PlotPath.TryParse(pathData, out var path));
        return path.BoundsUnder(transform);
    }

    private static void AssertClose(MmBox expected, MmBox actual)
    {
        Assert.Equal(expected.Left, actual.Left, Precision);
        Assert.Equal(expected.Top, actual.Top, Precision);
        Assert.Equal(expected.Right, actual.Right, Precision);
        Assert.Equal(expected.Bottom, actual.Bottom, Precision);
    }
}
