using System.Globalization;

namespace Furria.Infrastructure.Clothing;

internal static class ClothingMessages
{
    public const string UnknownArticle = "Diesen Artikel gibt es nicht.";
    public const string ArchivedArticle =
        "Dieser Artikel ist archiviert und lässt sich nicht mehr ändern.";
    public const string AlreadyArchived = "Dieser Artikel ist schon archiviert.";
    public const string NotArchived = "Dieser Artikel ist nicht archiviert.";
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
    public const string RunningBatchBlocksArchive =
        "Dieser Artikel ist in einer laufenden Sammelbestellung und lässt sich erst archivieren, wenn sie eingetroffen oder abgebrochen ist.";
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

    public const string ReceiptOnArchivedArticle =
        "Dieser Artikel ist archiviert und nimmt keinen Wareneingang mehr an.";
    public const string PlotStarted =
        "Für diese Position läuft schon der Plot. Sie lässt sich nicht mehr stornieren.";
    public const string LineNotReady = "Nur abholbereite Positionen lassen sich ausgeben.";
    public const string UnknownOrder = "Diese Bestellung gibt es nicht.";
    public const string UnknownPayment = "Diese Zahlung gibt es nicht.";
    public const string PaymentUndone = "Diese Zahlung ist schon zurückgenommen.";
    public const string UnknownPerson = "Diese Person gibt es nicht.";
    public const string ArchivedPerson = "Diese Person ist archiviert.";
    public const string NotAffiliatedPerson = "Diese Person gehört nicht zum Verein.";
    public const string UnknownLoan = "Diese Leihgabe gibt es nicht.";
    public const string LoanEnded = "Diese Leihgabe ist schon beendet.";
    public const string NotALoanArticle =
        "Eine Leihgabe lässt sich nur für Leihgabe-Artikel eintragen.";
    public const string LoanSinceInFuture = "Eine Leihgabe beginnt nicht in der Zukunft.";
    public const string UnknownHandOutVariant = "Einen der Artikel gibt es nicht.";
    public const string NotEnoughFree = "Nicht genug davon ist frei im Bestand.";
    public const string NothingOwed = "Für diese Bestellung ist nichts mehr offen.";
    public const string PaidAboveRest =
        "Für diese Bestellung ist mehr bar bezahlt, als ohne diese Position übrig bliebe. Erst die Zahlung zurücknehmen, dann stornieren.";

    public const string UnknownBatch = "Diese Sammelbestellung gibt es nicht.";
    public const string BatchAlreadyOpen = "Es ist schon eine Sammelbestellung offen.";
    public const string DeadlineInPast = "Der Bestellschluss muss in der Zukunft liegen.";
    public const string UnknownBatchArticle = "Einen der gewählten Artikel gibt es nicht.";
    public const string ArchivedBatchArticle = "Einer der gewählten Artikel ist archiviert.";
    public const string StockQuantityOutsideBatch =
        "Eine Lagermenge gehört zu keinem Artikel dieser Sammelbestellung.";
    public const string BatchNotOpen = "Diese Sammelbestellung ist nicht mehr offen.";
    public const string BatchClosed =
        "Der Bestellschluss ist erreicht. Bestellschluss und Artikel lassen sich nicht mehr ändern.";
    public const string BatchNotOrdered =
        "Erst wenn die Sammelbestellung bestellt ist, kann sie eintreffen.";
    public const string ReceivedOutsideBatch =
        "Eine gelieferte Variante gehört zu keinem Artikel dieser Sammelbestellung.";
    public const string BatchLineClosed =
        "Der Bestellschluss der Sammelbestellung ist erreicht. Diese Position lässt sich nicht mehr stornieren.";

    private static readonly CultureInfo German = CultureInfo.GetCultureInfo("de-DE");

    public static string CountBelowReserved(int reserved) =>
        $"{reserved} Stück sind reserviert. Der gezählte Bestand liegt nicht darunter.";

    public static string PaymentAboveOwed(int owedCents) =>
        string.Create(German, $"Offen sind nur noch {owedCents / 100m:N2} €.");

    public static string WriteOffAboveFree(int free) =>
        $"Nur {free} Stück sind frei und lassen sich ausmustern.";
}
