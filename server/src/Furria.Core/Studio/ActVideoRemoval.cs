using System.Diagnostics.Contracts;
using Furria.Core.Media;
using Furria.Core.RunningOrders;

namespace Furria.Core.Studio;

public sealed class ActVideoRemoval
{
    public int Id { get; set; }

    public int ActId { get; set; }

    public int MediaItemId { get; set; }

    public int VideoId { get; set; }

    public string? Name { get; set; }

    public int? StartSourceMediaItemId { get; set; }

    public double? StartSeconds { get; set; }

    public double StartVideoSeconds { get; set; }

    public DateTimeOffset? PreferredAt { get; set; }

    public bool NeedsCheck { get; set; }

    public Act? Act { get; set; }

    public MediaItem? MediaItem { get; set; }

    [Pure]
    public static ActVideoRemoval Of(ActVideo video) =>
        new()
        {
            ActId = video.ActId,
            MediaItemId = video.MediaItemId,
            VideoId = video.Id,
            Name = video.Name,
            StartSourceMediaItemId = video.StartSourceMediaItemId,
            StartSeconds = video.StartSeconds,
            StartVideoSeconds = video.StartVideoSeconds,
            PreferredAt = video.PreferredAt,
            NeedsCheck = video.NeedsCheck,
        };

    [Pure]
    public ActVideo Restored(bool musicFileRemains) =>
        new()
        {
            Id = VideoId,
            ActId = ActId,
            MediaItemId = MediaItemId,
            Name = Name,
            StartSourceMediaItemId = musicFileRemains ? StartSourceMediaItemId : null,
            StartSeconds = musicFileRemains ? StartSeconds : null,
            StartVideoSeconds = StartVideoSeconds,
            PreferredAt = PreferredAt,
            NeedsCheck = NeedsCheck,
        };
}
