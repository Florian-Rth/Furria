using Furria.Core.Clothing;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Furria.Infrastructure.Persistence.Configurations;

public sealed class ClothingArticleConfiguration : IEntityTypeConfiguration<ClothingArticle>
{
    private const int EnumLength = 32;

    private static readonly string KnownKinds = NamesOf<ClothingArticleKind>();
    private static readonly string KnownCategories = NamesOf<ClothingCategory>();
    private static readonly string KnownSilhouettes = NamesOf<ClothingSilhouette>();
    private static readonly string KnownAudiences = NamesOf<ClothingAudience>();

    public void Configure(EntityTypeBuilder<ClothingArticle> builder)
    {
        builder.ToTable(
            "clothing_article",
            table =>
            {
                table.HasCheckConstraint("ck_clothing_article_name", "btrim(name) <> ''");
                table.HasCheckConstraint("ck_clothing_article_kind", $"kind IN ({KnownKinds})");
                table.HasCheckConstraint(
                    "ck_clothing_article_category",
                    $"category IN ({KnownCategories})"
                );
                table.HasCheckConstraint(
                    "ck_clothing_article_silhouette",
                    $"silhouette IN ({KnownSilhouettes})"
                );
                table.HasCheckConstraint(
                    "ck_clothing_article_audience",
                    $"audience IN ({KnownAudiences})"
                );
                table.HasCheckConstraint(
                    "ck_clothing_article_base_price",
                    $"base_price_cents >= 0 AND base_price_cents <= {ClothingArticle.MaxPriceCents}"
                );
                table.HasCheckConstraint(
                    "ck_clothing_article_loan_is_free",
                    $"kind <> '{ClothingArticleKind.Loan}' OR base_price_cents = 0"
                );
                table.HasCheckConstraint(
                    "ck_clothing_article_loan_not_personalisable",
                    $"kind <> '{ClothingArticleKind.Loan}' OR NOT is_personalisable"
                );
                table.HasCheckConstraint(
                    "ck_clothing_article_photos_apart",
                    "front_photo_id IS NULL OR back_photo_id IS NULL OR front_photo_id <> back_photo_id"
                );
            }
        );
        builder.HasKey(article => article.Id);

        builder
            .Property(article => article.Name)
            .HasMaxLength(ClothingArticle.NameLength)
            .IsRequired()
            .UseCollation(GermanCollation.Name);
        builder.Property(article => article.Kind).HasConversion<string>().HasMaxLength(EnumLength);
        builder
            .Property(article => article.Category)
            .HasConversion<string>()
            .HasMaxLength(EnumLength);
        builder
            .Property(article => article.Silhouette)
            .HasConversion<string>()
            .HasMaxLength(EnumLength);
        builder
            .Property(article => article.Audience)
            .HasConversion<string>()
            .HasMaxLength(EnumLength);

        builder
            .HasOne(article => article.FrontPhoto)
            .WithMany()
            .HasForeignKey(article => article.FrontPhotoId)
            .HasConstraintName("fk_clothing_article_media_item_front_photo_id")
            .OnDelete(DeleteBehavior.SetNull);
        builder
            .HasOne(article => article.BackPhoto)
            .WithMany()
            .HasForeignKey(article => article.BackPhotoId)
            .HasConstraintName("fk_clothing_article_media_item_back_photo_id")
            .OnDelete(DeleteBehavior.SetNull);
        builder.HasIndex(article => article.FrontPhotoId).IsUnique();
        builder.HasIndex(article => article.BackPhotoId).IsUnique();

        builder.HasIndex(article => article.SortOrder);

        builder.Property(article => article.Version).IsRowVersion();

        builder.Property(article => article.CreatedAt).HasDefaultValueSql("now()");
        builder.Property(article => article.UpdatedAt).HasDefaultValueSql("now()");
    }

    private static string NamesOf<TEnum>()
        where TEnum : struct, Enum =>
        string.Join(", ", Enum.GetNames<TEnum>().Select(name => $"'{name}'"));
}
