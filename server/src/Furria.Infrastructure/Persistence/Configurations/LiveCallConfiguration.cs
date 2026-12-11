using Furria.Core.LiveDirection;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Furria.Infrastructure.Persistence.Configurations;

public sealed class LiveCallConfiguration : IEntityTypeConfiguration<LiveCall>
{
    public void Configure(EntityTypeBuilder<LiveCall> builder)
    {
        builder.ToTable("live_call");
        builder.HasKey(call => new { call.LiveEveningId, call.ActId });

        builder
            .HasOne(call => call.LiveEvening)
            .WithMany()
            .HasForeignKey(call => call.LiveEveningId)
            .HasConstraintName("fk_live_call_live_evening_live_evening_id")
            .OnDelete(DeleteBehavior.Cascade);

        builder
            .HasOne(call => call.Act)
            .WithMany()
            .HasForeignKey(call => call.ActId)
            .HasConstraintName("fk_live_call_act_act_id")
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasIndex(call => call.ActId).HasDatabaseName("ix_live_call_act_id");
    }
}
