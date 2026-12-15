using Furria.Core.Clothing;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Furria.Infrastructure.Persistence.Configurations;

public sealed class ClothingDesignFoilConfiguration : IEntityTypeConfiguration<ClothingDesignFoil>
{
    public void Configure(EntityTypeBuilder<ClothingDesignFoil> builder)
    {
        builder.ToTable("clothing_design_foil");
        builder.HasKey(link => new { link.ClothingDesignId, link.PlotFoilId });

        builder
            .HasOne(link => link.Design)
            .WithMany(design => design.Foils)
            .HasForeignKey(link => link.ClothingDesignId)
            .HasConstraintName("fk_clothing_design_foil_clothing_design_clothing_design_id")
            .OnDelete(DeleteBehavior.Cascade);
        builder
            .HasOne(link => link.Foil)
            .WithMany()
            .HasForeignKey(link => link.PlotFoilId)
            .HasConstraintName("fk_clothing_design_foil_plot_foil_plot_foil_id")
            .OnDelete(DeleteBehavior.Restrict);
        builder.HasIndex(link => link.PlotFoilId);
    }
}
