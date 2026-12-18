using Furria.Core.Clothing;
using Furria.Core.Club;
using Furria.Core.Events;
using Furria.Core.Gallery;
using Furria.Core.Groups;
using Furria.Core.Identity;
using Furria.Core.Intakes;
using Furria.Core.News;
using Furria.Core.RunningOrders;
using Furria.Core.Website;

namespace Furria.Core.Media;

public sealed class MediaItem : ITimestamped
{
    public const int OriginalFileNameLength = 255;
    public const int ContentTypeLength = 64;
    public const int CameraLength = 120;
    public const int FailureReasonLength = 500;
    public const int CaptionLength = 300;
    public const int UploaderNameLength = 60;

    public int Id { get; set; }

    public Guid StorageKey { get; set; }

    public MediaOwnerKind OwnerKind { get; set; }

    public int? OwnerPersonId { get; set; }

    public int? OwnerGroupId { get; set; }

    public int? OwnerNewsPostId { get; set; }

    public int? OwnerEventId { get; set; }

    public int? OwnerActId { get; set; }

    public int? OwnerSessionId { get; set; }

    public int? OwnerUploadLinkId { get; set; }

    public int? OwnerIntakeId { get; set; }

    public int? OwnerClothingArticleId { get; set; }

    public ClothingPhotoSide? OwnerClothingPhotoSide { get; set; }

    public int? OwnerPrintLogoId { get; set; }

    public MediaKind Kind { get; set; }

    public MediaItemState State { get; set; }

    public string? FailureReason { get; set; }

    public string OriginalFileName { get; set; } = "";

    public string ContentType { get; set; } = "";

    public long ByteSize { get; set; }

    public int? Width { get; set; }

    public int? Height { get; set; }

    public double? DurationSeconds { get; set; }

    public DateTimeOffset? CapturedAt { get; set; }

    public string? Camera { get; set; }

    public MediaCrop? Crop { get; set; }

    public MediaAudioFacts? Audio { get; set; }

    public DateTimeOffset? RenderedAt { get; set; }

    public int? UploadedByPersonId { get; set; }

    public string? UploaderName { get; set; }

    public DateTimeOffset UploadedAt { get; set; }

    public int? AlbumId { get; set; }

    public DateTimeOffset? PlacedAt { get; set; }

    public DateTimeOffset? BinnedAt { get; set; }

    public int? SelectionPosition { get; set; }

    public string? Caption { get; set; }

    public DateTimeOffset CreatedAt { get; set; }

    public DateTimeOffset UpdatedAt { get; set; }

    public Person? OwnerPerson { get; set; }

    public Group? OwnerGroup { get; set; }

    public NewsPost? OwnerNewsPost { get; set; }

    public Event? OwnerEvent { get; set; }

    public Act? OwnerAct { get; set; }

    public Session? OwnerSession { get; set; }

    public UploadLink? OwnerUploadLink { get; set; }

    public Intake? OwnerIntake { get; set; }

    public ClothingArticle? OwnerClothingArticle { get; set; }

    public PrintLogo? OwnerPrintLogo { get; set; }

    public Person? UploadedBy { get; set; }

    public Album? Album { get; set; }

    public WebsitePicture? WebsitePicture { get; set; }
}
