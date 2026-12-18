using Furria.Core.Clothing;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Furria.Infrastructure.Persistence.Configurations;

public sealed class ClothingBatchConfiguration : IEntityTypeConfiguration<ClothingBatch>
{
    private const int EnumLength = 16;

    private static readonly string KnownStates = string.Join(
        ", ",
        Enum.GetNames<ClothingBatchState>().Select(name => $"'{name}'")
    );

    public void Configure(EntityTypeBuilder<ClothingBatch> builder)
    {
        builder.ToTable(
            "clothing_batch",
            table =>
            {
                table.HasCheckConstraint("ck_clothing_batch_state", $"state IN ({KnownStates})");
                table.HasCheckConstraint(
                    "ck_clothing_batch_stages",
                    $"(ordered_at IS NOT NULL) = (state IN ('{ClothingBatchState.Ordered}', '{ClothingBatchState.Arrived}'))"
                        + $" AND (arrived_at IS NOT NULL) = (state = '{ClothingBatchState.Arrived}')"
                        + $" AND (cancelled_at IS NOT NULL) = (state = '{ClothingBatchState.Cancelled}')"
                );
            }
        );
        builder.HasKey(batch => batch.Id);

        builder.Property(batch => batch.Title).HasMaxLength(ClothingBatch.TitleLength);
        builder
            .Property(batch => batch.ExpectedDeliveryText)
            .HasMaxLength(ClothingBatch.ExpectedDeliveryLength);
        builder.Property(batch => batch.State).HasConversion<string>().HasMaxLength(EnumLength);

        builder
            .HasIndex(batch => batch.State)
            .IsUnique()
            .HasDatabaseName("ix_clothing_batch_open")
            .HasFilter($"state = '{ClothingBatchState.Open}'");
    }
}
