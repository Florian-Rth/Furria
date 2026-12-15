using Furria.Core.Clothing;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Furria.Infrastructure.Persistence.Configurations;

public sealed class ClothingBatchVariantOrderConfiguration
    : IEntityTypeConfiguration<ClothingBatchVariantOrder>
{
    public void Configure(EntityTypeBuilder<ClothingBatchVariantOrder> builder)
    {
        builder.ToTable(
            "clothing_batch_variant_order",
            table =>
                table.HasCheckConstraint(
                    "ck_clothing_batch_variant_order_quantities",
                    "line_count >= 0 AND ordered_quantity > 0 AND ordered_quantity >= line_count"
                )
        );
        builder.HasKey(order => new { order.ClothingBatchId, order.ClothingVariantId });

        builder
            .HasOne(order => order.Batch)
            .WithMany(batch => batch.VariantOrders)
            .HasForeignKey(order => order.ClothingBatchId)
            .HasConstraintName("fk_clothing_batch_variant_order_clothing_batch_clothing_batch_id")
            .OnDelete(DeleteBehavior.Cascade);

        builder
            .HasOne(order => order.Variant)
            .WithMany()
            .HasForeignKey(order => order.ClothingVariantId)
            .HasConstraintName(
                "fk_clothing_batch_variant_order_clothing_variant_clothing_variant_id"
            )
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(order => order.ClothingVariantId);
    }
}
