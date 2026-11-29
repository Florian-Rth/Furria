using Furria.Core.Studio;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Furria.Infrastructure.Persistence.Configurations;

public sealed class ActStepRemovalConfiguration : IEntityTypeConfiguration<ActStepRemoval>
{
    private const int FingerprintLength = 64;

    public void Configure(EntityTypeBuilder<ActStepRemoval> builder)
    {
        builder.ToTable(
            "act_step_removal",
            table =>
                table.HasCheckConstraint(
                    "ck_act_step_removal_before",
                    "jsonb_typeof(before) = 'object'"
                )
        );
        builder.HasKey(removal => removal.Id);

        PlanDocumentColumn.Configure(
            builder.Property(removal => removal.Before),
            StepsBeforeRemoval.Empty
        );
        builder
            .Property(removal => removal.Fingerprint)
            .HasMaxLength(FingerprintLength)
            .IsFixedLength();

        builder
            .HasOne(removal => removal.Act)
            .WithMany()
            .HasForeignKey(removal => removal.ActId)
            .HasConstraintName("fk_act_step_removal_act_act_id")
            .OnDelete(DeleteBehavior.Cascade);
        builder
            .HasIndex(removal => removal.ActId)
            .HasDatabaseName("ix_act_step_removal_act_id")
            .IsUnique();
    }
}
