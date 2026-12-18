using System.Diagnostics.Contracts;
using FluentValidation;
using Furria.Application.Clothing;
using Furria.Core.Clothing;
using Furria.Core.Groups;

namespace Furria.Api.Endpoints.Clothing;

internal static class ClothingArticleRules
{
    private const int MaxGroups = 50;
    private const string PriceMessage = "Der Preis liegt zwischen 0 € und 1.000 €.";
    private const string LoanPriceMessage = "Eine Leihgabe kostet nichts.";
    private const string LoanPersonalisableMessage = "Eine Leihgabe wird nicht personalisiert.";
    private const string GroupsMessage =
        "Nur für Gruppen sichtbar braucht mindestens eine Gruppe, für alle Mitglieder keine.";
    private const string GroupIdMessage = "Die Gruppen-IDs sind positiv und kommen einmal vor.";
    private const string ColourHexMessage = "Die Farbe ist ein Hex-Wert wie #1A2B3C.";
    private const string SurchargeMessage = "Der Aufpreis liegt zwischen 0 € und 100 €.";
    private const string VariantIdMessage = "Jede Variante kommt höchstens einmal vor.";
    private const string DuplicateVariantMessage = "Jede Farbe gibt es in jeder Größe nur einmal.";
    private const string ColourHexPerNameMessage = "Eine Farbe hat überall denselben Farbwert.";

    private static readonly string NameMessage =
        $"Der Name hat 1 bis {ClothingArticle.NameLength} Zeichen.";
    private static readonly string ColourNameMessage =
        $"Der Farbname hat 1 bis {ClothingVariant.ColourNameLength} Zeichen.";
    private static readonly string SizeMessage =
        $"Die Größe hat 1 bis {ClothingVariant.SizeLength} Zeichen.";
    private static readonly string TooManyVariantsMessage =
        $"Ein Artikel hat höchstens {ClothingVariant.MaxVariantsPerArticle} Varianten.";

    internal static void ArticleSettings<T>(
        this AbstractValidator<T> validator,
        Func<T, ClothingArticleFields> fieldsOf
    )
    {
        validator
            .RuleFor(request => fieldsOf(request).Name)
            .Must(name => FitsLength(name, ClothingArticle.NameLength))
            .WithMessage(NameMessage)
            .OverridePropertyName("name");
        validator
            .RuleFor(request => fieldsOf(request).Kind)
            .IsInEnum()
            .OverridePropertyName("kind");
        validator
            .RuleFor(request => fieldsOf(request).Category)
            .IsInEnum()
            .OverridePropertyName("category");
        validator
            .RuleFor(request => fieldsOf(request).Silhouette)
            .IsInEnum()
            .OverridePropertyName("silhouette");
        validator
            .RuleFor(request => fieldsOf(request).Audience)
            .IsInEnum()
            .OverridePropertyName("audience");
        validator
            .RuleFor(request => fieldsOf(request).BasePriceCents)
            .InclusiveBetween(0, ClothingArticle.MaxPriceCents)
            .WithMessage(PriceMessage)
            .OverridePropertyName("basePriceCents");
        validator
            .RuleFor(request => fieldsOf(request))
            .Must(fields => fields.Kind != ClothingArticleKind.Loan || fields.BasePriceCents == 0)
            .WithMessage(LoanPriceMessage)
            .OverridePropertyName("basePriceCents");
        validator
            .RuleFor(request => fieldsOf(request))
            .Must(fields => fields.Kind != ClothingArticleKind.Loan || !fields.IsPersonalisable)
            .WithMessage(LoanPersonalisableMessage)
            .OverridePropertyName("isPersonalisable");
        validator
            .RuleFor(request => fieldsOf(request))
            .Must(HasFittingGroups)
            .WithMessage(GroupsMessage)
            .OverridePropertyName("groupIds");
        validator
            .RuleFor(request => fieldsOf(request).GroupIds)
            .Must(ids => ids.Count <= MaxGroups && ids.All(id => id > 0) && IsDistinct(ids))
            .WithMessage(GroupIdMessage)
            .OverridePropertyName("groupIds");
    }

    internal static void Variants<T>(
        this AbstractValidator<T> validator,
        Func<T, IReadOnlyList<ClothingVariantFields>> variantsOf
    )
    {
        validator
            .RuleFor(request => variantsOf(request))
            .Must(variants => variants.Count <= ClothingVariant.MaxVariantsPerArticle)
            .WithMessage(TooManyVariantsMessage)
            .Must(variants =>
                IsDistinct([.. variants.Select(variant => variant.ClothingVariantId).OfType<int>()])
            )
            .WithMessage(VariantIdMessage)
            .Must(HasDistinctIdentities)
            .WithMessage(DuplicateVariantMessage)
            .Must(KeepsOneHexPerColour)
            .WithMessage(ColourHexPerNameMessage)
            .OverridePropertyName("variants");
        validator
            .RuleForEach(request => variantsOf(request))
            .ChildRules(variant =>
            {
                variant
                    .RuleFor(fields => fields.ClothingVariantId)
                    .GreaterThan(0)
                    .When(fields => fields.ClothingVariantId is not null);
                variant
                    .RuleFor(fields => fields.ColourName)
                    .Must(name => FitsLength(name, ClothingVariant.ColourNameLength))
                    .WithMessage(ColourNameMessage);
                variant
                    .RuleFor(fields => fields.ColourHex)
                    .Must(hex => GroupTone.TryParse(hex, out _))
                    .WithMessage(ColourHexMessage);
                variant
                    .RuleFor(fields => fields.Size)
                    .Must(size => FitsLength(size, ClothingVariant.SizeLength))
                    .WithMessage(SizeMessage);
                variant
                    .RuleFor(fields => fields.SurchargeCents)
                    .InclusiveBetween(0, ClothingVariant.MaxSurchargeCents)
                    .WithMessage(SurchargeMessage);
            })
            .OverridePropertyName("variants");
    }

    [Pure]
    internal static ClothingArticleSettings ToSettings(ClothingArticleFields fields) =>
        new()
        {
            Name = fields.Name.Trim(),
            Kind = fields.Kind,
            Category = fields.Category,
            BasePriceCents = fields.BasePriceCents,
            Silhouette = fields.Silhouette,
            IsPersonalisable = fields.IsPersonalisable,
            Audience = fields.Audience,
            GroupIds = fields.GroupIds,
        };

    [Pure]
    internal static ClothingVariantSettings ToSettings(ClothingVariantFields fields) =>
        new()
        {
            ClothingVariantId = fields.ClothingVariantId,
            ColourName = fields.ColourName.Trim(),
            ColourHex = fields.ColourHex.ToUpperInvariant(),
            Size = fields.Size.Trim(),
            SurchargeCents = fields.SurchargeCents,
            IsActive = fields.IsActive,
        };

    [Pure]
    private static bool HasFittingGroups(ClothingArticleFields fields) =>
        fields.Audience == ClothingAudience.Groups
            ? fields.GroupIds.Count > 0
            : fields.GroupIds.Count == 0;

    [Pure]
    private static bool HasDistinctIdentities(IReadOnlyList<ClothingVariantFields> variants) =>
        IsDistinct([
            .. variants.Select(variant => $"{Key(variant.ColourName)}\n{Key(variant.Size)}"),
        ]);

    [Pure]
    private static bool KeepsOneHexPerColour(IReadOnlyList<ClothingVariantFields> variants) =>
        variants
            .GroupBy(variant => Key(variant.ColourName))
            .All(colour =>
                colour
                    .Select(variant => (variant.ColourHex ?? "").ToUpperInvariant())
                    .Distinct()
                    .Count() == 1
            );

    [Pure]
    private static string Key(string? value) => (value ?? "").Trim().ToLowerInvariant();

    [Pure]
    private static bool IsDistinct<TValue>(IReadOnlyCollection<TValue> values) =>
        values.Distinct().Count() == values.Count;

    [Pure]
    private static bool FitsLength(string? value, int maxLength) =>
        !string.IsNullOrWhiteSpace(value) && value.Trim().Length <= maxLength;
}

internal sealed record ClothingArticleFields(
    string Name,
    ClothingArticleKind Kind,
    ClothingCategory Category,
    int BasePriceCents,
    ClothingSilhouette Silhouette,
    bool IsPersonalisable,
    ClothingAudience Audience,
    IReadOnlyList<int> GroupIds
);

internal sealed record ClothingVariantFields(
    int? ClothingVariantId,
    string ColourName,
    string ColourHex,
    string Size,
    int SurchargeCents,
    bool IsActive
);
