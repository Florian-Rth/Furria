using Furria.Core.Sound;
using Furria.Core.Studio;
using Xunit;

namespace Furria.Api.Tests.Studio;

public sealed class VideoMatchingTests
{
    [Theory]
    [InlineData(0.36, true)]
    [InlineData(0.4499, true)]
    [InlineData(0.45, false)]
    [InlineData(0.53, false)]
    [InlineData(0.97, false)]
    public void Should_AskForACheck_When_TheMusicIsHeardOnlyFaintly(
        double confidence,
        bool needsCheck
    ) => Assert.Equal(needsCheck, VideoMatching.NeedsCheck(new SoundAlignment(12, confidence)));
}
