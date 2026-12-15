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
    public const string UnknownVariantId = "Diese Variante gibt es nicht.";
    public const string UnknownOrderLine = "Diese Bestellposition gibt es nicht.";
    public const string UnknownCartVariant = "Einen der Artikel im Warenkorb gibt es nicht.";
    public const string NotOrderable = "Ein Artikel im Warenkorb ist nicht mehr erhältlich.";
    public const string OneLoanPerOrder = "Eine Leihgabe bestellst du nur einmal.";
    public const string LineNotOpen = "Diese Position ist schon abgeholt oder storniert.";
    public const string LineReady =
        "Diese Position liegt schon zur Abholung bereit und lässt sich nicht mehr stornieren.";
    public const string OpenLinesBlockArchive =
        "Dieser Artikel hat offene Bestellungen. Erst wenn sie abgeholt oder storniert sind, lässt er sich archivieren.";
    public const string OpenLinesBlockSwitchOff =
        "Eine Variante mit offenen Bestellungen lässt sich nicht abschalten.";
    public const string ReferencedVariantIdentity =
        "Farbe und Größe einer schon bestellten oder gebuchten Variante lassen sich nicht mehr ändern.";
    public const string RetainedVariantIdentity =
        "Diese Farbe in dieser Größe gibt es schon als abgeschaltete Variante. Schalte sie wieder ein.";
    public const string KindLocked =
        "Ein Artikel mit Bestellungen wechselt nicht mehr zwischen Kaufen und Leihgabe.";
    public const string StaleVariants =
        "Die Varianten wurden inzwischen geändert. Bitte neu laden.";

    public static string CountBelowReserved(int reserved) =>
        $"{reserved} Stück sind reserviert. Der gezählte Bestand liegt nicht darunter.";

    public static string WriteOffAboveFree(int free) =>
        $"Nur {free} Stück sind frei und lassen sich ausmustern.";
}
