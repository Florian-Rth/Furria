using Furria.Core.Clothing;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Furria.Infrastructure.Persistence.Configurations;

public sealed class ClothingPaymentConfiguration : IEntityTypeConfiguration<ClothingPayment>
{
    public void Configure(EntityTypeBuilder<ClothingPayment> builder)
    {
        builder.ToTable(
            "clothing_payment",
            table =>
            {
                table.HasCheckConstraint(
                    "ck_clothing_payment_amount",
                    $"amount_cents > 0 AND amount_cents <= {ClothingPayment.MaxAmountCents}"
                );
                table.HasCheckConstraint(
                    "ck_clothing_payment_undone",
                    "(undone_at IS NULL AND undone_by_person_id IS NULL)"
                        + " OR (undone_at IS NOT NULL AND undone_at >= booked_at)"
                );
            }
        );
        builder.HasKey(payment => payment.Id);

        builder
            .HasOne(payment => payment.Order)
            .WithMany(order => order.Payments)
            .HasForeignKey(payment => payment.ClothingOrderId)
            .HasConstraintName("fk_clothing_payment_clothing_order_clothing_order_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder
            .HasOne(payment => payment.BookedBy)
            .WithMany()
            .HasForeignKey(payment => payment.BookedByPersonId)
            .HasConstraintName("fk_clothing_payment_person_booked_by_person_id")
            .OnDelete(DeleteBehavior.SetNull);

        builder
            .HasOne(payment => payment.UndoneBy)
            .WithMany()
            .HasForeignKey(payment => payment.UndoneByPersonId)
            .HasConstraintName("fk_clothing_payment_person_undone_by_person_id")
            .OnDelete(DeleteBehavior.SetNull);

        builder.HasIndex(payment => new { payment.ClothingOrderId, payment.RequestKey }).IsUnique();
        builder.HasIndex(payment => payment.BookedByPersonId);
        builder.HasIndex(payment => payment.UndoneByPersonId);
    }
}
