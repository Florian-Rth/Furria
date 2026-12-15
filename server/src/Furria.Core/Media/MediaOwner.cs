using System.Diagnostics.Contracts;
using System.Globalization;
using Furria.Core.Clothing;
using Furria.Core.Website;

namespace Furria.Core.Media;

public readonly record struct MediaOwner
{
    private const string GalleryToken = "gallery";
    private const string PersonPrefix = "person:";
    private const string GroupPrefix = "group:";
    private const string NewsPostPrefix = "news:";
    private const string WebsitePrefix = "website:";
    private const string EventPrefix = "event:";
    private const string ActPrefix = "act:";
    private const string SessionPrefix = "session:";
    private const string UploadLinkPrefix = "upload-link:";
    private const string IntakePrefix = "intake:";
    private const string ClothingArticlePrefix = "clothing-article:";
    private const char ClothingSideSeparator = ':';
    private const string PrintLogoPrefix = "print-logo:";

    public const double PortraitAspect = 4.0 / 5;
    public const double GroupPictureAspect = 3.0 / 2;
    public const double NewsPictureAspect = 2.0 / 1;
    public const double EventPictureAspect = 2.0 / 1;

    private static readonly MediaKind[] PhotosOnly = [MediaKind.Photo];
    private static readonly MediaKind[] PhotosAndVideos = [MediaKind.Photo, MediaKind.Video];
    private static readonly MediaKind[] AudioAndVideos = [MediaKind.Audio, MediaKind.Video];
    private static readonly string[] PrintLogoContentTypes =
    [
        "image/jpeg",
        "image/png",
        "image/webp",
    ];

    public MediaOwnerKind Kind { get; }

    public int? Id { get; }

    public PictureSlotPosition? Slot { get; }

    public ClothingPhotoSide? PhotoSide { get; }

    public string Token =>
        Kind switch
        {
            MediaOwnerKind.Person => $"{PersonPrefix}{Id}",
            MediaOwnerKind.Group => $"{GroupPrefix}{Id}",
            MediaOwnerKind.NewsPost => $"{NewsPostPrefix}{Id}",
            MediaOwnerKind.Website => $"{WebsitePrefix}{Slot!.Value.Token}",
            MediaOwnerKind.Event => $"{EventPrefix}{Id}",
            MediaOwnerKind.Act => $"{ActPrefix}{Id}",
            MediaOwnerKind.Session => $"{SessionPrefix}{Id}",
            MediaOwnerKind.UploadLink => $"{UploadLinkPrefix}{Id}",
            MediaOwnerKind.Intake => $"{IntakePrefix}{Id}",
            MediaOwnerKind.ClothingArticle =>
                $"{ClothingArticlePrefix}{Id}{ClothingSideSeparator}{SideTokenOf(PhotoSide!.Value)}",
            MediaOwnerKind.PrintLogo => $"{PrintLogoPrefix}{Id}",
            _ => GalleryToken,
        };

    public IReadOnlyList<MediaKind> AcceptedKinds =>
        Kind switch
        {
            MediaOwnerKind.Gallery or MediaOwnerKind.UploadLink => PhotosAndVideos,
            MediaOwnerKind.Act => AudioAndVideos,
            _ => PhotosOnly,
        };

    public bool KeepsSoundProfiles => Kind == MediaOwnerKind.Act;

    public bool KeepsCompactVideos => Kind == MediaOwnerKind.Act;

    public long MaxBytes => AcceptedKinds.Max(MediaLimits.MaxBytesOf);

    public double? PictureAspect =>
        Kind switch
        {
            MediaOwnerKind.Person or MediaOwnerKind.Intake => PortraitAspect,
            MediaOwnerKind.Group => GroupPictureAspect,
            MediaOwnerKind.NewsPost => NewsPictureAspect,
            MediaOwnerKind.Event => EventPictureAspect,
            _ => null,
        };

    private MediaOwner(
        MediaOwnerKind kind,
        int? id,
        PictureSlotPosition? slot = null,
        ClothingPhotoSide? photoSide = null
    )
    {
        Kind = kind;
        Id = id;
        Slot = slot;
        PhotoSide = photoSide;
    }

    public static MediaOwner Gallery { get; } = new(MediaOwnerKind.Gallery, null);

    public static MediaOwner Person(int personId) => new(MediaOwnerKind.Person, personId);

    public static MediaOwner Group(int groupId) => new(MediaOwnerKind.Group, groupId);

    public static MediaOwner NewsPost(int newsPostId) => new(MediaOwnerKind.NewsPost, newsPostId);

    public static MediaOwner Website(PictureSlotPosition slot) =>
        new(MediaOwnerKind.Website, null, slot);

    public static MediaOwner Event(int eventId) => new(MediaOwnerKind.Event, eventId);

    public static MediaOwner Act(int actId) => new(MediaOwnerKind.Act, actId);

    public static MediaOwner Session(int sessionId) => new(MediaOwnerKind.Session, sessionId);

    public static MediaOwner UploadLink(int uploadLinkId) =>
        new(MediaOwnerKind.UploadLink, uploadLinkId);

    public static MediaOwner Intake(int intakeId) => new(MediaOwnerKind.Intake, intakeId);

    public static MediaOwner ClothingArticlePhoto(int clothingArticleId, ClothingPhotoSide side) =>
        new(MediaOwnerKind.ClothingArticle, clothingArticleId, photoSide: side);

    public static MediaOwner PrintLogo(int printLogoId) =>
        new(MediaOwnerKind.PrintLogo, printLogoId);

    public static MediaOwner Of(MediaItem item) =>
        Of(
            item.OwnerKind,
            item.OwnerPersonId,
            item.OwnerGroupId,
            item.OwnerNewsPostId,
            item.OwnerEventId,
            item.OwnerActId,
            item.OwnerSessionId,
            item.OwnerUploadLinkId,
            item.OwnerIntakeId,
            item.OwnerClothingArticleId,
            item.OwnerClothingPhotoSide,
            item.OwnerPrintLogoId,
            item.WebsitePicture is { } picture
                ? new PictureSlotPosition(picture.SlotKey, picture.Position)
                : null
        );

    public static MediaOwner Of(
        MediaOwnerKind kind,
        int? personId,
        int? groupId,
        int? newsPostId,
        int? eventId,
        int? actId,
        int? sessionId,
        int? uploadLinkId,
        int? intakeId,
        int? clothingArticleId,
        ClothingPhotoSide? clothingPhotoSide,
        int? printLogoId,
        PictureSlotPosition? slot
    ) =>
        kind switch
        {
            MediaOwnerKind.Person => Person(personId!.Value),
            MediaOwnerKind.Group => Group(groupId!.Value),
            MediaOwnerKind.NewsPost => NewsPost(newsPostId!.Value),
            MediaOwnerKind.Website => Website(slot!.Value),
            MediaOwnerKind.Event => Event(eventId!.Value),
            MediaOwnerKind.Act => Act(actId!.Value),
            MediaOwnerKind.Session => Session(sessionId!.Value),
            MediaOwnerKind.UploadLink => UploadLink(uploadLinkId!.Value),
            MediaOwnerKind.Intake => Intake(intakeId!.Value),
            MediaOwnerKind.ClothingArticle => ClothingArticlePhoto(
                clothingArticleId!.Value,
                clothingPhotoSide!.Value
            ),
            MediaOwnerKind.PrintLogo => PrintLogo(printLogoId!.Value),
            _ => Gallery,
        };

    [Pure]
    public bool Accepts(MediaKind kind) => AcceptedKinds.Contains(kind);

    [Pure]
    public bool Accepts(MediaFormat format) =>
        Accepts(format.Kind)
        && (Kind != MediaOwnerKind.PrintLogo || PrintLogoContentTypes.Contains(format.ContentType));

    [Pure]
    public static MediaOwner? Parse(string? token) =>
        token switch
        {
            GalleryToken => Gallery,
            _ when IdAfter(token, PersonPrefix) is { } personId => Person(personId),
            _ when IdAfter(token, GroupPrefix) is { } groupId => Group(groupId),
            _ when IdAfter(token, NewsPostPrefix) is { } newsPostId => NewsPost(newsPostId),
            _ when IdAfter(token, EventPrefix) is { } eventId => Event(eventId),
            _ when IdAfter(token, ActPrefix) is { } actId => Act(actId),
            _ when IdAfter(token, SessionPrefix) is { } sessionId => Session(sessionId),
            _ when IdAfter(token, PrintLogoPrefix) is { } printLogoId => PrintLogo(printLogoId),
            _ when SlotAfter(token) is { } slot => Website(slot),
            _ when ClothingArticlePhotoAfter(token) is { } photo => photo,
            _ => null,
        };

    [Pure]
    private static MediaOwner? ClothingArticlePhotoAfter(string? token)
    {
        if (token is null || !token.StartsWith(ClothingArticlePrefix, StringComparison.Ordinal))
            return null;

        var separator = token.LastIndexOf(ClothingSideSeparator);
        if (separator < ClothingArticlePrefix.Length)
            return null;

        return
            (IdAfter(token[..separator], ClothingArticlePrefix), SideOf(token[(separator + 1)..]))
                is ({ } articleId, { } side)
            ? ClothingArticlePhoto(articleId, side)
            : null;
    }

    [Pure]
    private static ClothingPhotoSide? SideOf(string token) =>
        Enum.GetValues<ClothingPhotoSide>()
            .Select(side => (ClothingPhotoSide?)side)
            .SingleOrDefault(side => SideTokenOf(side!.Value) == token);

    [Pure]
    private static string SideTokenOf(ClothingPhotoSide side) => side.ToString().ToLowerInvariant();

    [Pure]
    private static PictureSlotPosition? SlotAfter(string? token) =>
        token is not null && token.StartsWith(WebsitePrefix, StringComparison.Ordinal)
            ? PictureSlotPosition.Parse(token[WebsitePrefix.Length..])
            : null;

    [Pure]
    private static int? IdAfter(string? token, string prefix) =>
        token is not null
        && token.StartsWith(prefix, StringComparison.Ordinal)
        && int.TryParse(
            token.AsSpan(prefix.Length),
            NumberStyles.None,
            CultureInfo.InvariantCulture,
            out var id
        )
        && id > 0
            ? id
            : null;
}
