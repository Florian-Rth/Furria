using Furria.Core.Studio;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Furria.Infrastructure.Persistence.Configurations;

public sealed class PracticePositionConfiguration : IEntityTypeConfiguration<PracticePosition>
{
    public void Configure(EntityTypeBuilder<PracticePosition> builder)
    {
        builder.ToTable("practice_position");
        builder.HasKey(position => new { position.PersonId, position.ActId });

        builder
            .HasOne(position => position.Person)
            .WithMany()
            .HasForeignKey(position => position.PersonId)
            .HasConstraintName("fk_practice_position_person_person_id")
            .OnDelete(DeleteBehavior.Cascade);

        builder
            .HasOne(position => position.Act)
            .WithMany()
            .HasForeignKey(position => position.ActId)
            .HasConstraintName("fk_practice_position_act_act_id")
            .OnDelete(DeleteBehavior.Cascade);
        builder.HasIndex(position => position.ActId).HasDatabaseName("ix_practice_position_act_id");

        builder
            .HasOne(position => position.Step)
            .WithMany()
            .HasForeignKey(position => position.StepId)
            .HasConstraintName("fk_practice_position_act_step_step_id")
            .OnDelete(DeleteBehavior.Cascade);
        builder
            .HasIndex(position => position.StepId)
            .HasDatabaseName("ix_practice_position_step_id");
    }
}
