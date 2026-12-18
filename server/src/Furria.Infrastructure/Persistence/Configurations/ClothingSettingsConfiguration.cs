using Furria.Core.Clothing;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Furria.Infrastructure.Persistence.Configurations;

public sealed class ClothingSettingsConfiguration : IEntityTypeConfiguration<ClothingSettings>
{
    public void Configure(EntityTypeBuilder<ClothingSettings> builder)
    {
        builder.ToTable(
            "clothing_settings",
            table =>
            {
                table.HasCheckConstraint(
                    "ck_clothing_settings_single",
                    $"id = {ClothingSettings.TheOnlyId}"
                );
                table.HasCheckConstraint(
                    "ck_clothing_settings_print_rate",
                    $"print_rate_cents_per_cm >= 0 AND print_rate_cents_per_cm <= {ClothingSettings.MaxPrintRateCentsPerCm}"
                );
            }
        );
        builder.HasKey(settings => settings.Id);
        builder.Property(settings => settings.Id).ValueGeneratedNever();

        builder.Property(settings => settings.CreatedAt).HasDefaultValueSql("now()");
        builder.Property(settings => settings.UpdatedAt).HasDefaultValueSql("now()");
    }
}
