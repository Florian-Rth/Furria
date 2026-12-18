using Furria.Core.Clothing;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Furria.Infrastructure.Persistence.Configurations;

public sealed class ClothingVariantConfiguration : IEntityTypeConfiguration<ClothingVariant>
{
    public void Configure(EntityTypeBuilder<ClothingVariant> builder)
    {
        builder.ToTable(
            "clothing_variant",
            table =>
            {
                table.HasCheckConstraint(
                    "ck_clothing_variant_colour_name",
                    "btrim(colour_name) <> ''"
                );
                table.HasCheckConstraint(
                    "ck_clothing_variant_colour_hex",
                    "colour_hex ~ '^#[0-9A-F]{6}$'"
                );
                table.HasCheckConstraint("ck_clothing_variant_size", "btrim(size) <> ''");
                table.HasCheckConstraint(
                    "ck_clothing_variant_surcharge",
                    $"surcharge_cents >= 0 AND surcharge_cents <= {ClothingVariant.MaxSurchargeCents}"
                );
            }
        );
        builder.HasKey(variant => variant.Id);

        builder
            .Property(variant => variant.ColourName)
            .HasMaxLength(ClothingVariant.ColourNameLength)
            .IsRequired()
            .UseCollation(GermanCollation.Name);
        builder.Property(variant => variant.ColourHex).HasMaxLength(7).IsRequired();
        builder
            .Property(variant => variant.Size)
            .HasMaxLength(ClothingVariant.SizeLength)
            .IsRequired()
            .UseCollation(GermanCollation.Name);

        builder
            .HasOne(variant => variant.Article)
            .WithMany(article => article.Variants)
            .HasForeignKey(variant => variant.ClothingArticleId)
            .HasConstraintName("fk_clothing_variant_clothing_article_clothing_article_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.Property(variant => variant.CreatedAt).HasDefaultValueSql("now()");
        builder.Property(variant => variant.UpdatedAt).HasDefaultValueSql("now()");
    }
}
