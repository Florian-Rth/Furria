using Furria.Core.Club;

namespace Furria.Core.Clothing;

public sealed class ClothingDesign : ITimestamped
{
    public int Id { get; set; }

    public int? PrintTemplateId { get; set; }

    public string? TemplateName { get; set; }

    public ClothingDesignDocument Document { get; private set; } = ClothingDesignDocument.Empty;

    public DesignDigest Summary { get; private set; } = DesignDigest.Empty;

    public int PrintPriceCents { get; set; }

    public DateTimeOffset CreatedAt { get; set; }

    public DateTimeOffset UpdatedAt { get; set; }

    public PrintTemplate? Template { get; set; }

    public ICollection<ClothingDesignFoil> Foils { get; set; } = [];

    public void Draw(ClothingDesignDocument document)
    {
        Document = document;
        Summary = DesignDigest.Of(document);
    }
}
