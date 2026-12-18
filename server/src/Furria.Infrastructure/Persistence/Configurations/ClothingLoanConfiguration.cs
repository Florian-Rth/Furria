using Furria.Core.Clothing;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Furria.Infrastructure.Persistence.Configurations;

public sealed class ClothingLoanConfiguration : IEntityTypeConfiguration<ClothingLoan>
{
    private const int EnumLength = 16;

    private static readonly string KnownEndings = string.Join(
        ", ",
        Enum.GetNames<ClothingLoanEnding>().Select(name => $"'{name}'")
    );

    public void Configure(EntityTypeBuilder<ClothingLoan> builder)
    {
        builder.ToTable(
            "clothing_loan",
            table =>
            {
                table.HasCheckConstraint(
                    "ck_clothing_loan_ending",
                    $"ending IS NULL OR ending IN ({KnownEndings})"
                );
                table.HasCheckConstraint(
                    "ck_clothing_loan_ended",
                    "(ended_on IS NULL) = (ending IS NULL)"
                        + " AND (ended_on IS NULL OR ended_on >= since_on)"
                        + " AND (ended_on IS NOT NULL OR ended_by_person_id IS NULL)"
                );
            }
        );
        builder.HasKey(loan => loan.Id);

        builder.Property(loan => loan.Ending).HasConversion<string>().HasMaxLength(EnumLength);

        builder
            .HasOne(loan => loan.Person)
            .WithMany()
            .HasForeignKey(loan => loan.PersonId)
            .HasConstraintName("fk_clothing_loan_person_person_id")
            .OnDelete(DeleteBehavior.SetNull);

        builder
            .HasOne(loan => loan.Variant)
            .WithMany()
            .HasForeignKey(loan => loan.ClothingVariantId)
            .HasConstraintName("fk_clothing_loan_clothing_variant_clothing_variant_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder
            .HasOne(loan => loan.OrderLine)
            .WithMany()
            .HasForeignKey(loan => loan.ClothingOrderLineId)
            .HasConstraintName("fk_clothing_loan_clothing_order_line_clothing_order_line_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder
            .HasOne(loan => loan.RecordedBy)
            .WithMany()
            .HasForeignKey(loan => loan.RecordedByPersonId)
            .HasConstraintName("fk_clothing_loan_person_recorded_by_person_id")
            .OnDelete(DeleteBehavior.SetNull);

        builder
            .HasOne(loan => loan.EndedBy)
            .WithMany()
            .HasForeignKey(loan => loan.EndedByPersonId)
            .HasConstraintName("fk_clothing_loan_person_ended_by_person_id")
            .OnDelete(DeleteBehavior.SetNull);

        builder.HasIndex(loan => loan.PersonId);
        builder.HasIndex(loan => loan.ClothingVariantId);
        builder.HasIndex(loan => loan.ClothingOrderLineId).IsUnique();
        builder
            .HasIndex(loan => new { loan.RecordedByPersonId, loan.RequestKey })
            .IsUnique()
            .HasFilter("request_key IS NOT NULL");
        builder.HasIndex(loan => loan.EndedByPersonId);
    }
}
