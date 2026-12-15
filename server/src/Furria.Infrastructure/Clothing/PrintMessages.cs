using Furria.Core.Clothing;

namespace Furria.Infrastructure.Clothing;

internal static class PrintMessages
{
    public const string UnknownFoil = "Diese Folie gibt es nicht.";
    public const string UnknownTemplate = "Diese Vorlage gibt es nicht.";
    public const string UnknownTemplateFoil = "Eine der gewählten Folien gibt es nicht.";
    public const string RetiredTemplateFoil =
        "Eine der gewählten Folien ist ausgemustert. Wähle eine andere.";
    public const string NotPersonalisable =
        "Druckflächen gibt es nur bei Artikeln, die personalisiert werden können.";
    public const string UnknownGroup = "Diese Gruppe gibt es nicht.";
    public const string ArchivedGroup = "Diese Gruppe ist archiviert.";
    public const string UnknownLogo = "Dieses Logo gibt es nicht.";
    public const string ForeignLogo = "Dieses Logo gehört dir nicht.";
    public const string VectorTakesNoImage = "Ein SVG-Logo nimmt kein Bild auf.";
    public const string HiddenLogo = "Dieses Logo ist gelöscht.";
    public const string LogoHasImage =
        "Dieses Logo hat sein Bild schon. Für ein anderes Bild lege ein neues Logo an.";

    public static readonly string UnusableArtwork =
        $"Das SVG lässt sich nicht verwenden. Es braucht eine viewBox und darf höchstens {PrintLogo.MaxSvgBytes / 1024} KB groß sein.";
    public static readonly string TooManyOwnLogos =
        $"Du hast schon {PrintLogo.MaxLivePerPerson} Logos. Lösche erst eines, bevor du ein neues anlegst.";
}
