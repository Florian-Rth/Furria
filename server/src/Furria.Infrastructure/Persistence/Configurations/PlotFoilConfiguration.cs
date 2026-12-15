using Furria.Core.Clothing;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Furria.Infrastructure.Persistence.Configurations;

public sealed class PlotFoilConfiguration : IEntityTypeConfiguration<PlotFoil>
{
    private const int EnumLength = 32;

    private static readonly string KnownMaterials = string.Join(
        ", ",
        Enum.GetNames<PlotFoilMaterial>().Select(name => $"'{name}'")
    );

    public void Configure(EntityTypeBuilder<PlotFoil> builder)
    {
        builder.ToTable(
            "plot_foil",
            table =>
            {
                table.HasCheckConstraint("ck_plot_foil_name", "btrim(name) <> ''");
                table.HasCheckConstraint(
                    "ck_plot_foil_colour_hex",
                    "colour_hex ~ '^#[0-9A-F]{6}$'"
                );
                table.HasCheckConstraint(
                    "ck_plot_foil_material",
                    $"material IN ({KnownMaterials})"
                );
                table.HasCheckConstraint(
                    "ck_plot_foil_sort_order",
                    $"sort_order >= 0 AND sort_order <= {PlotFoil.MaxSortOrder}"
                );
                table.HasCheckConstraint(
                    "ck_plot_foil_retired_not_in_stock",
                    "retired_at IS NULL OR NOT is_in_stock"
                );
            }
        );
        builder.HasKey(foil => foil.Id);

        builder
            .Property(foil => foil.Name)
            .HasMaxLength(PlotFoil.NameLength)
            .IsRequired()
            .UseCollation(GermanCollation.Name);
        builder.Property(foil => foil.ColourHex).HasMaxLength(7).IsRequired();
        builder.Property(foil => foil.Material).HasConversion<string>().HasMaxLength(EnumLength);

        builder.HasIndex(foil => foil.SortOrder);

        builder.Property(foil => foil.CreatedAt).HasDefaultValueSql("now()");
        builder.Property(foil => foil.UpdatedAt).HasDefaultValueSql("now()");
    }
}
