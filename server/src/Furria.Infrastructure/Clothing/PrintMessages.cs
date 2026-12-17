using Furria.Core.Clothing;

namespace Furria.Infrastructure.Clothing;

internal static class PrintMessages
{
    public const string UnknownFoil = "Diese Folie gibt es nicht.";
    public const string UnknownTemplate = "Diese Vorlage gibt es nicht.";
    public const string UnknownTemplateFoil = "Eine der gewählten Folien gibt es nicht.";
    public const string UnknownTemplateLogo =
        "Eines der festen Logos gibt es nicht mehr oder es hat noch kein Bild.";
    public const string LogoInTemplate =
        "Eine Vorlage nutzt dieses Logo. Nimm es zuerst aus der Vorlage.";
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

    public const string NotPersonalisableArticle =
        "Dieser Artikel lässt sich nicht personalisieren.";
    public const string PrintPriceChangedField = "printPriceChanged";
    public const string DesignRefusedField = "designRefused";
    public const string PersonalisationNotOffered =
        "Personalisieren ist gerade nicht möglich, weil noch kein Druckpreis festgelegt ist.";
    public const string PrintPriceChanged =
        "Der Preis für den Druck hat sich geändert. Prüfe den neuen Preis und bestelle noch einmal.";
    public const string UnknownDesignArea =
        "Eine der Druckstellen gibt es an diesem Artikel nicht.";
    public const string RetiredTemplate = "Diese Vorlage wird nicht mehr angeboten.";
    public const string TemplateNotOffered = "Diese Vorlage passt nicht zu diesem Artikel.";
    public const string TemplateSlotsUnfilled =
        "Fülle jede Stelle der Vorlage mit genau einem Element.";
    public const string FixedSlotChanged =
        "Ein fester Teil der Vorlage passt nicht mehr. Öffne die Vorlage neu.";
    public const string ForeignGroupName = "Der Gruppenname gehört zu keiner deiner Gruppen.";
    public const string LayerOutsideSlot =
        "Ein Element ragt über seine Stelle in der Vorlage hinaus.";
    public const string TemplateSlotMismatch =
        "Ein Element passt nicht zu seiner Stelle in der Vorlage.";
    public const string TemplateFontMismatch =
        "Die Vorlage gibt für diese Stelle eine andere Schrift vor.";
    public const string TemplateTextTooLong = "Ein Text ist länger, als die Vorlage erlaubt.";
    public const string NumberNotDigits = "Eine Nummer besteht nur aus Ziffern.";
    public const string ShapeInTemplate = "In einer Vorlage gibt es keine Formen.";
    public const string UnknownDesignFoil = "Eine der gewählten Folien gibt es nicht.";
    public const string FoilNotInStock =
        "Eine der gewählten Folien ist nicht vorrätig. Wähle eine andere.";
    public const string UnknownDesignLogo = "Eines der gewählten Logos gibt es nicht.";
    public const string LayerIncomplete = "Ein Element des Designs ist unvollständig.";
    public const string LayerFoilMismatch =
        "Text, Formen und SVG-Logos brauchen eine Folie, Bild-Logos werden gedruckt und haben keine.";
    public const string UnreadablePath = "Eine Kontur des Designs lässt sich nicht lesen.";
    public const string LayerOutsideArea = "Ein Element ragt über seine Druckstelle hinaus.";
    public const string UnknownPlotLine = "Diese Bestellposition gibt es nicht.";
    public const string LineNotPersonalised = "Diese Position ist nicht personalisiert.";
    public const string PlotLineNotOpen = "Diese Position ist schon abgeholt oder storniert.";
    public const string PrintNeedsUnit =
        "Bedruckt werden kann erst, wenn das Stück für diese Position da ist.";
    public const string UndoPrintedFirst =
        "Diese Position ist schon bedruckt. Nimm erst „bedruckt“ zurück.";
    public const string NothingToPlot = "Hier gibt es keine Plotdateien.";

    public static readonly string UnusableArtwork =
        $"Das SVG lässt sich nicht verwenden. Es braucht eine viewBox und darf höchstens {PrintLogo.MaxSvgBytes / 1024} KB groß sein.";
    public static readonly string TooManyOwnLogos =
        $"Du hast schon {PrintLogo.MaxLivePerPerson} Logos. Lösche erst eines, bevor du ein neues anlegst.";
}
