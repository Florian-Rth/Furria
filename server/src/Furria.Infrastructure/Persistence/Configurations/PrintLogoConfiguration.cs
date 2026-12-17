using Furria.Core.Clothing;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Furria.Infrastructure.Persistence.Configurations;

public sealed class PrintLogoConfiguration : IEntityTypeConfiguration<PrintLogo>
{
    private const int EnumLength = 32;

    private static readonly string KnownKinds = string.Join(
        ", ",
        Enum.GetNames<PrintLogoKind>().Select(name => $"'{name}'")
    );

    public void Configure(EntityTypeBuilder<PrintLogo> builder)
    {
        builder.ToTable(
            "print_logo",
            table =>
            {
                table.HasCheckConstraint("ck_print_logo_name", "btrim(name) <> ''");
                table.HasCheckConstraint("ck_print_logo_kind", $"kind IN ({KnownKinds})");
                table.HasCheckConstraint(
                    "ck_print_logo_one_owner",
                    "num_nonnulls(owner_group_id, owner_person_id) <= 1"
                );
                table.HasCheckConstraint(
                    "ck_print_logo_artwork",
                    $"""
                    (kind = '{PrintLogoKind.Vector}' AND svg_markup IS NOT NULL AND image_id IS NULL)
                    OR (kind = '{PrintLogoKind.Raster}' AND svg_markup IS NULL)
                    """
                );
                table.HasCheckConstraint(
                    "ck_print_logo_svg_size",
                    $"svg_markup IS NULL OR octet_length(svg_markup) <= {PrintLogo.MaxSvgBytes}"
                );
            }
        );
        builder.HasKey(logo => logo.Id);

        builder
            .Property(logo => logo.Name)
            .HasMaxLength(PrintLogo.NameLength)
            .IsRequired()
            .UseCollation(GermanCollation.Name);
        builder.Property(logo => logo.Kind).HasConversion<string>().HasMaxLength(EnumLength);

        builder
            .HasOne(logo => logo.OwnerGroup)
            .WithMany()
            .HasForeignKey(logo => logo.OwnerGroupId)
            .HasConstraintName("fk_print_logo_group_owner_group_id")
            .OnDelete(DeleteBehavior.Restrict);
        builder
            .HasOne(logo => logo.OwnerPerson)
            .WithMany()
            .HasForeignKey(logo => logo.OwnerPersonId)
            .HasConstraintName("fk_print_logo_person_owner_person_id")
            .OnDelete(DeleteBehavior.Cascade);
        builder
            .HasOne(logo => logo.CreatedBy)
            .WithMany()
            .HasForeignKey(logo => logo.CreatedByPersonId)
            .HasConstraintName("fk_print_logo_person_created_by_person_id")
            .OnDelete(DeleteBehavior.SetNull);
        builder
            .HasOne(logo => logo.Image)
            .WithMany()
            .HasForeignKey(logo => logo.ImageId)
            .HasConstraintName("fk_print_logo_media_item_image_id")
            .OnDelete(DeleteBehavior.SetNull);

        builder.HasIndex(logo => logo.ImageId).IsUnique();
        builder.HasIndex(logo => logo.OwnerGroupId).HasFilter("owner_group_id IS NOT NULL");
        builder.HasIndex(logo => logo.OwnerPersonId).HasFilter("owner_person_id IS NOT NULL");
        builder.HasIndex(logo => logo.CreatedByPersonId);

        builder.Property(logo => logo.CreatedAt).HasDefaultValueSql("now()");
        builder.Property(logo => logo.UpdatedAt).HasDefaultValueSql("now()");
    }
}
