using Furria.Core.LiveDirection;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Furria.Infrastructure.Persistence.Configurations;

public sealed class LiveMonitorConfiguration : IEntityTypeConfiguration<LiveMonitor>
{
    private const int KeyHashLength = 43;

    public void Configure(EntityTypeBuilder<LiveMonitor> builder)
    {
        builder.ToTable(
            "live_monitor",
            table =>
            {
                table.HasCheckConstraint(
                    "ck_live_monitor_code_or_evening",
                    "(code IS NULL) = (live_evening_id IS NOT NULL)"
                );
                table.HasCheckConstraint(
                    "ck_live_monitor_code_expires_at",
                    "(code IS NULL) = (code_expires_at IS NULL)"
                );
                table.HasCheckConstraint(
                    "ck_live_monitor_paired_at",
                    "(paired_at IS NULL) = (live_evening_id IS NULL)"
                );
                table.HasCheckConstraint(
                    "ck_live_monitor_code_length",
                    $"code IS NULL OR char_length(code) = {LiveMonitorCode.Length}"
                );
                table.HasCheckConstraint(
                    "ck_live_monitor_key_hash_length",
                    $"char_length(key_hash) = {KeyHashLength}"
                );
            }
        );
        builder.HasKey(monitor => monitor.Id);

        builder.Property(monitor => monitor.Code).HasMaxLength(LiveMonitorCode.Length);
        builder.Property(monitor => monitor.KeyHash).HasMaxLength(KeyHashLength).IsRequired();

        builder
            .HasOne(monitor => monitor.LiveEvening)
            .WithMany()
            .HasForeignKey(monitor => monitor.LiveEveningId)
            .HasConstraintName("fk_live_monitor_live_evening_live_evening_id")
            .OnDelete(DeleteBehavior.Cascade);

        builder
            .HasIndex(monitor => monitor.Code)
            .HasDatabaseName("ix_live_monitor_code")
            .IsUnique()
            .HasFilter("code IS NOT NULL");
        builder
            .HasIndex(monitor => monitor.KeyHash)
            .HasDatabaseName("ix_live_monitor_key_hash")
            .IsUnique();
        builder
            .HasIndex(monitor => monitor.LiveEveningId)
            .HasDatabaseName("ix_live_monitor_live_evening_id");
        builder
            .HasIndex(monitor => monitor.CodeExpiresAt)
            .HasDatabaseName("ix_live_monitor_code_expires_at")
            .HasFilter("code_expires_at IS NOT NULL");
    }
}
