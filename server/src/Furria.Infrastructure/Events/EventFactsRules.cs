using System.Diagnostics.Contracts;
using Furria.Application.Events;

namespace Furria.Infrastructure.Events;

internal static class EventFactsRules
{
    private const string DressRehearsalTitle = "Generalprobe";
    private const string TitleMissingMessage = "Die Veranstaltung braucht einen Titel.";
    private const string TeaserMissingMessage = "Die Veranstaltung braucht eine Kurzbeschreibung.";
    private const string DressRehearsalCarriesPublicFactsMessage =
        "Eine Generalprobe hat keine Karten und keine öffentlichen Angaben.";

    [Pure]
    public static string? RefusalOf(EventFactsCommand facts, bool isDressRehearsal) =>
        isDressRehearsal ? DressRehearsalRefusalOf(facts) : EventRefusalOf(facts);

    [Pure]
    public static string TitleOf(EventFactsCommand facts, bool isDressRehearsal) =>
        isDressRehearsal && string.IsNullOrWhiteSpace(facts.Title)
            ? DressRehearsalTitle
            : facts.Title;

    [Pure]
    private static string? EventRefusalOf(EventFactsCommand facts) =>
        string.IsNullOrWhiteSpace(facts.Title) ? TitleMissingMessage
        : string.IsNullOrWhiteSpace(facts.Teaser) ? TeaserMissingMessage
        : null;

    [Pure]
    private static string? DressRehearsalRefusalOf(EventFactsCommand facts) =>
        CarriesPublicFacts(facts) ? DressRehearsalCarriesPublicFactsMessage : null;

    [Pure]
    private static bool CarriesPublicFacts(EventFactsCommand facts) =>
        facts.DoorsOpenAt is not null
        || facts.Teaser.Length > 0
        || facts.Description is not null
        || facts.AgeHint is not null
        || facts.PriceCents is not null
        || facts.PresaleStartsAt is not null
        || facts.PresaleVenueIds.Count > 0;
}
