using Furria.Core.Clothing;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Furria.Infrastructure.Persistence.Configurations;

public sealed class PrintTemplateSlotConfiguration : IEntityTypeConfiguration<PrintTemplateSlot>
{
    private const int EnumLength = 32;

    private static readonly string KnownPlacements = NamesOf<PrintPlacement>();
    private static readonly string KnownElements = NamesOf<PrintElement>();
    private static readonly string KnownFonts = NamesOf<PlotFont>();
    private static readonly string KnownFills = NamesOf<PrintSlotFill>();

    public void Configure(EntityTypeBuilder<PrintTemplateSlot> builder)
    {
        builder.ToTable(
            "print_template_slot",
            table =>
            {
                table.HasCheckConstraint(
                    "ck_print_template_slot_placement",
                    $"placement IN ({KnownPlacements})"
                );
                table.HasCheckConstraint(
                    "ck_print_template_slot_element",
                    $"element IN ({KnownElements})"
                );
                table.HasCheckConstraint(
                    "ck_print_template_slot_font",
                    $"font_key IS NULL OR font_key IN ({KnownFonts})"
                );
                table.HasCheckConstraint("ck_print_template_slot_fill", $"fill IN ({KnownFills})");
                table.HasCheckConstraint(
                    "ck_print_template_slot_font_use",
                    $"(element = '{PrintElement.Logo}') = (font_key IS NULL)"
                );
                table.HasCheckConstraint(
                    "ck_print_template_slot_content",
                    $"""
                    (fill = '{PrintSlotFill.Member}' AND fixed_text IS NULL AND fixed_logo_id IS NULL AND (
                        (element = '{PrintElement.Logo}' AND max_chars IS NULL)
                        OR (element = '{PrintElement.Text}' AND max_chars BETWEEN 1 AND {PrintTemplateSlot.MaxTextChars})
                        OR (element = '{PrintElement.Number}' AND max_chars BETWEEN 1 AND {PrintTemplateSlot.MaxNumberChars})))
                    OR (fill = '{PrintSlotFill.GroupName}' AND element = '{PrintElement.Text}' AND fixed_text IS NULL AND fixed_logo_id IS NULL AND max_chars IS NULL)
                    OR (fill = '{PrintSlotFill.Fixed}' AND max_chars IS NULL AND (
                        (element = '{PrintElement.Text}' AND btrim(fixed_text) <> '' AND fixed_text IS NOT NULL AND fixed_logo_id IS NULL)
                        OR (element = '{PrintElement.Logo}' AND fixed_text IS NULL AND fixed_logo_id IS NOT NULL)))
                    """
                );
                table.HasCheckConstraint(
                    "ck_print_template_slot_box",
                    "box_left >= 0 AND box_top >= 0 AND box_width > 0 AND box_height > 0 AND box_left + box_width <= 1.00001 AND box_top + box_height <= 1.00001"
                );
            }
        );
        builder.HasKey(slot => slot.Id);

        builder.Property(slot => slot.Placement).HasConversion<string>().HasMaxLength(EnumLength);
        builder.Property(slot => slot.Element).HasConversion<string>().HasMaxLength(EnumLength);
        builder.Property(slot => slot.Fill).HasConversion<string>().HasMaxLength(EnumLength);
        builder.Property(slot => slot.FixedText).HasMaxLength(PrintTemplateSlot.MaxFixedTextChars);
        builder.Property(slot => slot.FontKey).HasConversion<string>().HasMaxLength(EnumLength);

        builder
            .HasOne(slot => slot.Template)
            .WithMany(template => template.Slots)
            .HasForeignKey(slot => slot.PrintTemplateId)
            .HasConstraintName("fk_print_template_slot_print_template_print_template_id")
            .OnDelete(DeleteBehavior.Cascade);
        builder
            .HasOne(slot => slot.Foil)
            .WithMany()
            .HasForeignKey(slot => slot.PlotFoilId)
            .HasConstraintName("fk_print_template_slot_plot_foil_plot_foil_id")
            .OnDelete(DeleteBehavior.Restrict);
        builder
            .HasOne(slot => slot.FixedLogo)
            .WithMany()
            .HasForeignKey(slot => slot.FixedLogoId)
            .HasConstraintName("fk_print_template_slot_print_logo_fixed_logo_id")
            .OnDelete(DeleteBehavior.Cascade);
        builder.HasIndex(slot => slot.PrintTemplateId);
        builder.HasIndex(slot => slot.FixedLogoId).HasFilter("fixed_logo_id IS NOT NULL");
        builder.HasIndex(slot => slot.PlotFoilId);
    }

    private static string NamesOf<TEnum>()
        where TEnum : struct, Enum =>
        string.Join(", ", Enum.GetNames<TEnum>().Select(name => $"'{name}'"));
}
