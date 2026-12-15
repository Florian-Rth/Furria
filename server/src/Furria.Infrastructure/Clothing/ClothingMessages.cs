namespace Furria.Infrastructure.Clothing;

internal static class ClothingMessages
{
    public const string UnknownArticle = "Diesen Artikel gibt es nicht.";
    public const string ArchivedArticle =
        "Dieser Artikel ist archiviert und lässt sich nicht mehr ändern.";
    public const string AlreadyArchived = "Dieser Artikel ist schon archiviert.";
    public const string UnknownGroup = "Eine der gewählten Gruppen gibt es nicht.";
    public const string ArchivedGroup = "Eine der gewählten Gruppen ist archiviert.";
    public const string UnknownVariant = "Eine der Varianten gehört nicht zu diesem Artikel.";
    public const string LoanSurcharge = "Eine Leihgabe hat keine Aufpreise.";
    public const string SurchargedVariants =
        "Erst die Aufpreise der Varianten entfernen, dann wird der Artikel zur Leihgabe.";
}
