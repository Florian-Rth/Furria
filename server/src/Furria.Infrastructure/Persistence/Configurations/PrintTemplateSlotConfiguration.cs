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
    private static readonly string TextHeightCheck =
        $"text_height_mm BETWEEN {PrintTemplateSlot.MinTextHeightMm} AND {PrintTemplateSlot.MaxTextHeightMm}";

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
                table.HasCheckConstraint(
                    "ck_print_template_slot_lettering",
                    $"""
                    (element = '{PrintElement.Logo}' AND max_chars IS NULL AND font_key IS NULL AND text_height_mm IS NULL)
                    OR (element = '{PrintElement.Text}' AND max_chars BETWEEN 1 AND {PrintTemplateSlot.MaxTextChars} AND font_key IS NOT NULL AND {TextHeightCheck})
                    OR (element = '{PrintElement.Number}' AND max_chars BETWEEN 1 AND {PrintTemplateSlot.MaxNumberChars} AND font_key IS NOT NULL AND {TextHeightCheck})
                    """
                );
            }
        );
        builder.HasKey(slot => slot.Id);

        builder.Property(slot => slot.Placement).HasConversion<string>().HasMaxLength(EnumLength);
        builder.Property(slot => slot.Element).HasConversion<string>().HasMaxLength(EnumLength);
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
            .HasIndex(slot => new { slot.PrintTemplateId, slot.Placement })
            .IsUnique()
            .HasDatabaseName("uq_print_template_slot_placement");
        builder.HasIndex(slot => slot.PlotFoilId);
    }

    private static string NamesOf<TEnum>()
        where TEnum : struct, Enum =>
        string.Join(", ", Enum.GetNames<TEnum>().Select(name => $"'{name}'"));
}
