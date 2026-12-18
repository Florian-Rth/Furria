using Furria.Core.Clothing;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Furria.Infrastructure.Persistence.Configurations;

public sealed class ClothingBatchStockQuantityConfiguration
    : IEntityTypeConfiguration<ClothingBatchStockQuantity>
{
    public void Configure(EntityTypeBuilder<ClothingBatchStockQuantity> builder)
    {
        builder.ToTable(
            "clothing_batch_stock_quantity",
            table =>
                table.HasCheckConstraint(
                    "ck_clothing_batch_stock_quantity_quantity",
                    $"quantity BETWEEN 1 AND {ClothingStockMovement.MaxQuantity}"
                )
        );
        builder.HasKey(quantity => new { quantity.ClothingBatchId, quantity.ClothingVariantId });

        builder
            .HasOne(quantity => quantity.Batch)
            .WithMany(batch => batch.StockQuantities)
            .HasForeignKey(quantity => quantity.ClothingBatchId)
            .HasConstraintName("fk_clothing_batch_stock_quantity_clothing_batch_clothing_batch_id")
            .OnDelete(DeleteBehavior.Cascade);

        builder
            .HasOne(quantity => quantity.Variant)
            .WithMany()
            .HasForeignKey(quantity => quantity.ClothingVariantId)
            .HasConstraintName(
                "fk_clothing_batch_stock_quantity_clothing_variant_clothing_variant_id"
            )
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(quantity => quantity.ClothingVariantId);
    }
}
