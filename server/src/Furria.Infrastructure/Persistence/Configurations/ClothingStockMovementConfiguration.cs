using Furria.Core.Clothing;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Furria.Infrastructure.Persistence.Configurations;

public sealed class ClothingStockMovementConfiguration
    : IEntityTypeConfiguration<ClothingStockMovement>
{
    private const int EnumLength = 16;

    public void Configure(EntityTypeBuilder<ClothingStockMovement> builder)
    {
        builder.ToTable(
            "clothing_stock_movement",
            table =>
            {
                table.HasCheckConstraint(
                    "ck_clothing_stock_movement_quantity",
                    $"(kind IN ('{ClothingStockMovementKind.Receipt}', '{ClothingStockMovementKind.Return}') AND quantity > 0)"
                        + $" OR (kind IN ('{ClothingStockMovementKind.HandOut}', '{ClothingStockMovementKind.WriteOff}') AND quantity < 0)"
                        + $" OR (kind = '{ClothingStockMovementKind.Correction}' AND quantity <> 0)"
                );
                table.HasCheckConstraint(
                    "ck_clothing_stock_movement_links",
                    $"(kind <> '{ClothingStockMovementKind.HandOut}' OR clothing_order_line_id IS NOT NULL)"
                        + $" AND (clothing_order_line_id IS NULL OR kind IN ('{ClothingStockMovementKind.HandOut}', '{ClothingStockMovementKind.WriteOff}'))"
                        + $" AND (clothing_loan_id IS NULL OR kind = '{ClothingStockMovementKind.Return}')"
                );
                table.HasCheckConstraint(
                    "ck_clothing_stock_movement_batch",
                    $"clothing_batch_id IS NULL OR kind = '{ClothingStockMovementKind.Receipt}'"
                );
            }
        );
        builder.HasKey(movement => movement.Id);

        builder
            .Property(movement => movement.Kind)
            .HasConversion<string>()
            .HasMaxLength(EnumLength);

        builder
            .HasOne(movement => movement.Variant)
            .WithMany()
            .HasForeignKey(movement => movement.ClothingVariantId)
            .HasConstraintName("fk_clothing_stock_movement_clothing_variant_clothing_variant_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder
            .HasOne(movement => movement.OrderLine)
            .WithMany()
            .HasForeignKey(movement => movement.ClothingOrderLineId)
            .HasConstraintName(
                "fk_clothing_stock_movement_clothing_order_line_clothing_order_line_id"
            )
            .OnDelete(DeleteBehavior.Restrict);

        builder
            .HasOne(movement => movement.Loan)
            .WithMany()
            .HasForeignKey(movement => movement.ClothingLoanId)
            .HasConstraintName("fk_clothing_stock_movement_clothing_loan_clothing_loan_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder
            .HasOne(movement => movement.Batch)
            .WithMany()
            .HasForeignKey(movement => movement.ClothingBatchId)
            .HasConstraintName("fk_clothing_stock_movement_clothing_batch_clothing_batch_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder
            .HasOne(movement => movement.By)
            .WithMany()
            .HasForeignKey(movement => movement.ByPersonId)
            .HasConstraintName("fk_clothing_stock_movement_person_by_person_id")
            .OnDelete(DeleteBehavior.SetNull);

        builder
            .HasIndex(movement => new { movement.ClothingVariantId, movement.Kind })
            .IncludeProperties(movement => movement.Quantity);
        builder.HasIndex(movement => movement.ClothingOrderLineId).IsUnique();
        builder.HasIndex(movement => movement.ClothingLoanId).IsUnique();
        builder.HasIndex(movement => movement.ClothingBatchId);
        builder.HasIndex(movement => movement.ByPersonId);
    }
}
