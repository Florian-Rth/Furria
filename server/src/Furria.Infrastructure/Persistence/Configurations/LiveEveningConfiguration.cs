using Furria.Core.LiveDirection;
using Furria.Infrastructure.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Furria.Infrastructure.Persistence.Configurations;

public sealed class LiveEveningConfiguration : IEntityTypeConfiguration<LiveEvening>
{
    private const int EnumLength = 32;

    public void Configure(EntityTypeBuilder<LiveEvening> builder)
    {
        builder.ToTable(
            "live_evening",
            table =>
            {
                table.HasCheckConstraint(
                    "ck_live_evening_stage_act_matches_phase",
                    "(phase = 'OnStage' AND stage_act_id IS NOT NULL)"
                        + " OR (phase = 'BeforeFirst' AND stage_act_id IS NULL)"
                        + " OR phase IN ('Finished', 'EndedEarly')"
                );
                table.HasCheckConstraint(
                    "ck_live_evening_ended_matches_phase",
                    "(ended_at IS NULL) = (phase IN ('BeforeFirst', 'OnStage'))"
                );
            }
        );
        builder.HasKey(evening => evening.Id);
        builder.Property(evening => evening.Version).IsConcurrencyToken();
        builder.Property(evening => evening.Phase).HasConversion<string>().HasMaxLength(EnumLength);

        builder
            .HasOne(evening => evening.CalendarEntry)
            .WithMany()
            .HasForeignKey(evening => evening.CalendarEntryId)
            .HasConstraintName("fk_live_evening_calendar_entry_calendar_entry_id")
            .OnDelete(DeleteBehavior.Cascade);

        builder
            .HasOne(evening => evening.StageAct)
            .WithMany()
            .HasForeignKey(evening => evening.StageActId)
            .HasConstraintName("fk_live_evening_act_stage_act_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder
            .HasOne<Account>()
            .WithMany()
            .HasForeignKey(evening => evening.StartedByAccountId)
            .HasConstraintName("fk_live_evening_account_started_by_account_id")
            .OnDelete(DeleteBehavior.SetNull);

        builder
            .HasIndex(evening => evening.CalendarEntryId)
            .HasDatabaseName("ix_live_evening_calendar_entry_id")
            .IsUnique();
        builder
            .HasIndex(evening => evening.IsTrial)
            .HasDatabaseName("ix_live_evening_one_real_evening_live")
            .HasFilter("NOT is_trial AND ended_at IS NULL")
            .IsUnique();
        builder
            .HasIndex(evening => evening.StageActId)
            .HasDatabaseName("ix_live_evening_stage_act_id");
        builder
            .HasIndex(evening => evening.StartedByAccountId)
            .HasDatabaseName("ix_live_evening_started_by_account_id");
    }
}
