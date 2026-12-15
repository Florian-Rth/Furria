using Furria.Core.Clothing;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Furria.Infrastructure.Persistence.Configurations;

public sealed class PrintAreaConfiguration : IEntityTypeConfiguration<PrintArea>
{
    private const int EnumLength = 32;

    private static readonly string KnownSides = NamesOf<PrintSide>();
    private static readonly string KnownPlacements = NamesOf<PrintPlacement>();

    public void Configure(EntityTypeBuilder<PrintArea> builder)
    {
        builder.ToTable(
            "print_area",
            table =>
            {
                table.HasCheckConstraint("ck_print_area_name", "btrim(name) <> ''");
                table.HasCheckConstraint("ck_print_area_side", $"side IN ({KnownSides})");
                table.HasCheckConstraint(
                    "ck_print_area_placement",
                    $"placement IN ({KnownPlacements})"
                );
                table.HasCheckConstraint(
                    "ck_print_area_rectangle",
                    "rect_left >= 0 AND rect_top >= 0 AND rect_width > 0 AND rect_height > 0 "
                        + "AND rect_left + rect_width <= 1.000001 AND rect_top + rect_height <= 1.000001"
                );
                table.HasCheckConstraint(
                    "ck_print_area_max_size",
                    $"max_width_mm BETWEEN {PrintArea.SmallestSideMm} AND {PrintArea.LargestSideMm} "
                        + $"AND max_height_mm BETWEEN {PrintArea.SmallestSideMm} AND {PrintArea.LargestSideMm}"
                );
            }
        );
        builder.HasKey(area => area.Id);

        builder
            .Property(area => area.Name)
            .HasMaxLength(PrintArea.NameLength)
            .IsRequired()
            .UseCollation(GermanCollation.Name);
        builder.Property(area => area.Side).HasConversion<string>().HasMaxLength(EnumLength);
        builder.Property(area => area.Placement).HasConversion<string>().HasMaxLength(EnumLength);

        builder
            .HasOne(area => area.Article)
            .WithMany()
            .HasForeignKey(area => area.ClothingArticleId)
            .HasConstraintName("fk_print_area_clothing_article_clothing_article_id")
            .OnDelete(DeleteBehavior.Restrict);
        builder
            .HasIndex(area => new { area.ClothingArticleId, area.Placement })
            .IsUnique()
            .HasDatabaseName("uq_print_area_placement");

        builder.Property(area => area.CreatedAt).HasDefaultValueSql("now()");
        builder.Property(area => area.UpdatedAt).HasDefaultValueSql("now()");
    }

    private static string NamesOf<TEnum>()
        where TEnum : struct, Enum =>
        string.Join(", ", Enum.GetNames<TEnum>().Select(name => $"'{name}'"));
}
