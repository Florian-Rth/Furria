using Furria.Core.Clothing;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Furria.Infrastructure.Persistence.Configurations;

public sealed class ClothingOrderLineConfiguration : IEntityTypeConfiguration<ClothingOrderLine>
{
    private const int EnumLength = 16;

    private static readonly string KnownSupplies = NamesOf<ClothingSupply>();
    private static readonly string KnownStates = NamesOf<ClothingOrderLineState>();

    public void Configure(EntityTypeBuilder<ClothingOrderLine> builder)
    {
        builder.ToTable(
            "clothing_order_line",
            table =>
            {
                table.HasCheckConstraint(
                    "ck_clothing_order_line_unit_price",
                    "unit_price_cents >= 0"
                );
                table.HasCheckConstraint(
                    "ck_clothing_order_line_print",
                    "print_price_cents >= 0"
                        + " AND (clothing_design_id IS NOT NULL OR (print_price_cents = 0 AND plot_started_at IS NULL AND printed_at IS NULL))"
                        + " AND (printed_at IS NULL OR plot_started_at IS NOT NULL)"
                );
                table.HasCheckConstraint(
                    "ck_clothing_order_line_supply",
                    $"supply IN ({KnownSupplies})"
                );
                table.HasCheckConstraint(
                    "ck_clothing_order_line_state",
                    $"state IN ({KnownStates})"
                );
                table.HasCheckConstraint(
                    "ck_clothing_order_line_waiting_holds_nothing",
                    $"supply <> '{ClothingSupply.Waiting}' OR NOT holds_unit"
                );
                table.HasCheckConstraint(
                    "ck_clothing_order_line_batch",
                    $"supply <> '{ClothingSupply.Batch}' OR (clothing_batch_id IS NOT NULL AND NOT holds_unit)"
                );
                table.HasCheckConstraint(
                    "ck_clothing_order_line_cancelled",
                    $"(state = '{ClothingOrderLineState.Cancelled}') = (cancelled_at IS NOT NULL)"
                        + $" AND (state <> '{ClothingOrderLineState.Cancelled}' OR NOT holds_unit)"
                );
                table.HasCheckConstraint(
                    "ck_clothing_order_line_handed_out",
                    $"(state = '{ClothingOrderLineState.HandedOut}') = (handed_out_at IS NOT NULL)"
                        + $" AND (state <> '{ClothingOrderLineState.HandedOut}' OR NOT holds_unit)"
                );
            }
        );
        builder.HasKey(line => line.Id);

        builder.Property(line => line.Supply).HasConversion<string>().HasMaxLength(EnumLength);
        builder.Property(line => line.State).HasConversion<string>().HasMaxLength(EnumLength);

        builder
            .HasOne(line => line.Order)
            .WithMany(order => order.Lines)
            .HasForeignKey(line => line.ClothingOrderId)
            .HasConstraintName("fk_clothing_order_line_clothing_order_clothing_order_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder
            .HasOne(line => line.Variant)
            .WithMany()
            .HasForeignKey(line => line.ClothingVariantId)
            .HasConstraintName("fk_clothing_order_line_clothing_variant_clothing_variant_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder
            .HasOne(line => line.Batch)
            .WithMany()
            .HasForeignKey(line => line.ClothingBatchId)
            .HasConstraintName("fk_clothing_order_line_clothing_batch_clothing_batch_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder
            .HasOne(line => line.Design)
            .WithMany()
            .HasForeignKey(line => line.ClothingDesignId)
            .HasConstraintName("fk_clothing_order_line_clothing_design_clothing_design_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder
            .HasOne(line => line.CancelledBy)
            .WithMany()
            .HasForeignKey(line => line.CancelledByPersonId)
            .HasConstraintName("fk_clothing_order_line_person_cancelled_by_person_id")
            .OnDelete(DeleteBehavior.SetNull);

        builder
            .HasOne(line => line.HandedOutBy)
            .WithMany()
            .HasForeignKey(line => line.HandedOutByPersonId)
            .HasConstraintName("fk_clothing_order_line_person_handed_out_by_person_id")
            .OnDelete(DeleteBehavior.SetNull);

        builder.HasIndex(line => line.ClothingOrderId);
        builder
            .HasIndex(line => new { line.ClothingVariantId, line.Id })
            .HasDatabaseName("ix_clothing_order_line_clothing_variant_id_open")
            .IncludeProperties(line => line.HoldsUnit)
            .HasFilter($"state = '{ClothingOrderLineState.Open}'");
        builder.HasIndex(line => line.ClothingVariantId);
        builder.HasIndex(line => line.ClothingBatchId);
        builder.HasIndex(line => line.ClothingDesignId);
        builder.HasIndex(line => line.CancelledByPersonId);
        builder.HasIndex(line => line.HandedOutByPersonId);
    }

    private static string NamesOf<TEnum>()
        where TEnum : struct, Enum =>
        string.Join(", ", Enum.GetNames<TEnum>().Select(name => $"'{name}'"));
}
