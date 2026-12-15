using Furria.Core.Club;
using Furria.Core.Groups;
using Furria.Core.Identity;
using Furria.Core.Media;

namespace Furria.Core.Clothing;

public sealed class PrintLogo : ITimestamped
{
    public const int NameLength = 60;
    public const int MaxSvgBytes = 256 * 1024;
    public const int MaxLivePerPerson = 20;

    public int Id { get; set; }

    public int? OwnerGroupId { get; set; }

    public int? OwnerPersonId { get; set; }

    public string Name { get; set; } = "";

    public PrintLogoKind Kind { get; set; }

    public string? SvgMarkup { get; set; }

    public int? ImageId { get; set; }

    public int? CreatedByPersonId { get; set; }

    public DateTimeOffset? HiddenAt { get; set; }

    public DateTimeOffset CreatedAt { get; set; }

    public DateTimeOffset UpdatedAt { get; set; }

    public Group? OwnerGroup { get; set; }

    public Person? OwnerPerson { get; set; }

    public MediaItem? Image { get; set; }

    public Person? CreatedBy { get; set; }
}
