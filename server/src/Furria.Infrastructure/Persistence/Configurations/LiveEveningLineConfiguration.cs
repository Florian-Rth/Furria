using Furria.Core.LiveDirection;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Furria.Infrastructure.Persistence.Configurations;

public sealed class LiveEveningLineConfiguration : IEntityTypeConfiguration<LiveEveningLine>
{
    public void Configure(EntityTypeBuilder<LiveEveningLine> builder)
    {
        builder.ToTable(
            "live_evening_line",
            table =>
            {
                table.HasCheckConstraint("ck_live_evening_line_position", "position >= 0");
            }
        );
        builder.HasKey(line => new { line.LiveEveningId, line.ActId });

        builder
            .HasOne(line => line.LiveEvening)
            .WithMany(evening => evening.Lines)
            .HasForeignKey(line => line.LiveEveningId)
            .HasConstraintName("fk_live_evening_line_live_evening_live_evening_id")
            .OnDelete(DeleteBehavior.Cascade);

        builder
            .HasOne(line => line.Act)
            .WithMany()
            .HasForeignKey(line => line.ActId)
            .HasConstraintName("fk_live_evening_line_act_act_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder
            .HasIndex(line => new { line.LiveEveningId, line.Position })
            .HasDatabaseName("ix_live_evening_line_live_evening_id_position")
            .IsUnique();
        builder.HasIndex(line => line.ActId).HasDatabaseName("ix_live_evening_line_act_id");
    }
}
