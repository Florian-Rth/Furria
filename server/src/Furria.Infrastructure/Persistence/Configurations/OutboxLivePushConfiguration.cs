using Furria.Infrastructure.LiveDirection;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Furria.Infrastructure.Persistence.Configurations;

public sealed class OutboxLivePushConfiguration : IEntityTypeConfiguration<OutboxLivePush>
{
    private const int EnumLength = 32;

    public void Configure(EntityTypeBuilder<OutboxLivePush> builder)
    {
        builder.ToTable(
            "outbox_live_push",
            table =>
            {
                table.HasCheckConstraint(
                    "ck_outbox_live_push_kind",
                    "kind IN ('Call', 'OrderChanged', 'Started')"
                );
                table.HasCheckConstraint(
                    "ck_outbox_live_push_act",
                    "(kind = 'Started') = (act_id IS NULL)"
                );
                table.HasCheckConstraint(
                    "ck_outbox_live_push_number_before",
                    "(number_before IS NULL OR number_before >= 1)"
                        + " AND (kind = 'OrderChanged' OR number_before IS NULL)"
                );
            }
        );
        builder.HasKey(push => push.Id);
        builder.Property(push => push.Kind).HasConversion<string>().HasMaxLength(EnumLength);

        builder
            .HasOne(push => push.LiveEvening)
            .WithMany()
            .HasForeignKey(push => push.LiveEveningId)
            .HasConstraintName("fk_outbox_live_push_live_evening_live_evening_id")
            .OnDelete(DeleteBehavior.Cascade);

        builder
            .HasOne(push => push.Act)
            .WithMany()
            .HasForeignKey(push => push.ActId)
            .HasConstraintName("fk_outbox_live_push_act_act_id")
            .OnDelete(DeleteBehavior.Cascade);

        builder
            .HasIndex(push => new
            {
                push.LiveEveningId,
                push.Kind,
                push.ActId,
            })
            .HasDatabaseName("ix_outbox_live_push_live_evening_id_kind_act_id")
            .IsUnique()
            .AreNullsDistinct(false);
        builder.HasIndex(push => push.DueAt).HasDatabaseName("ix_outbox_live_push_due_at");
        builder.HasIndex(push => push.ActId).HasDatabaseName("ix_outbox_live_push_act_id");
    }
}
