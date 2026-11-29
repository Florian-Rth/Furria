using Furria.Core.Studio;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Furria.Infrastructure.Persistence.Configurations;

public sealed class ActVideoRemovalConfiguration : IEntityTypeConfiguration<ActVideoRemoval>
{
    public void Configure(EntityTypeBuilder<ActVideoRemoval> builder)
    {
        builder.ToTable(
            "act_video_removal",
            table =>
                table.HasCheckConstraint(
                    "ck_act_video_removal_start",
                    "(start_source_media_item_id IS NULL) = (start_seconds IS NULL) AND start_video_seconds >= 0"
                )
        );
        builder.HasKey(removal => removal.Id);

        builder.Property(removal => removal.Name).HasMaxLength(ActVideo.NameLength);

        builder
            .HasOne(removal => removal.Act)
            .WithMany()
            .HasForeignKey(removal => removal.ActId)
            .HasConstraintName("fk_act_video_removal_act_act_id")
            .OnDelete(DeleteBehavior.Cascade);
        builder
            .HasIndex(removal => removal.ActId)
            .HasDatabaseName("ix_act_video_removal_act_id")
            .IsUnique();

        builder
            .HasOne(removal => removal.MediaItem)
            .WithMany()
            .HasForeignKey(removal => removal.MediaItemId)
            .HasConstraintName("fk_act_video_removal_media_item_media_item_id")
            .OnDelete(DeleteBehavior.Cascade);
        builder
            .HasIndex(removal => removal.MediaItemId)
            .HasDatabaseName("ix_act_video_removal_media_item_id")
            .IsUnique();
    }
}
