using Furria.Core.RunningOrders;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Furria.Infrastructure.Persistence.Configurations;

public sealed class RunningOrderPausedKindConfiguration
    : IEntityTypeConfiguration<RunningOrderPausedKind>
{
    public void Configure(EntityTypeBuilder<RunningOrderPausedKind> builder)
    {
        builder.ToTable("running_order_paused_kind");
        builder.HasKey(paused => new { paused.CalendarEntryId, paused.ActKindId });

        builder
            .HasOne(paused => paused.RunningOrder)
            .WithMany(order => order.PausedKinds)
            .HasForeignKey(paused => paused.CalendarEntryId)
            .HasConstraintName("fk_running_order_paused_kind_running_order_calendar_entry_id")
            .OnDelete(DeleteBehavior.Cascade);

        builder
            .HasOne(paused => paused.ActKind)
            .WithMany()
            .HasForeignKey(paused => paused.ActKindId)
            .HasConstraintName("fk_running_order_paused_kind_act_kind_act_kind_id")
            .OnDelete(DeleteBehavior.Cascade);
        builder
            .HasIndex(paused => paused.ActKindId)
            .HasDatabaseName("ix_running_order_paused_kind_act_kind_id");
    }
}
