using Furria.Core.Clothing;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Furria.Infrastructure.Persistence.Configurations;

public sealed class ClothingDesignConfiguration : IEntityTypeConfiguration<ClothingDesign>
{
    public void Configure(EntityTypeBuilder<ClothingDesign> builder)
    {
        builder.ToTable(
            "clothing_design",
            table =>
            {
                table.HasCheckConstraint(
                    "ck_clothing_design_print_price",
                    "print_price_cents >= 0"
                );
                table.HasCheckConstraint(
                    "ck_clothing_design_document_shape",
                    "jsonb_typeof(document) = 'object' "
                        + "AND jsonb_typeof(document -> 'areas') = 'array'"
                );
                table.HasCheckConstraint(
                    "ck_clothing_design_summary_shape",
                    "jsonb_typeof(summary) = 'object' "
                        + "AND jsonb_typeof(summary -> 'areas') = 'array'"
                );
            }
        );
        builder.HasKey(design => design.Id);
        builder.Property(design => design.TemplateName).HasMaxLength(PrintTemplate.NameLength);
        PlanDocumentColumn.Configure(
            builder.Property(design => design.Document),
            ClothingDesignDocument.Empty
        );
        PlanDocumentColumn.Configure(
            builder.Property(design => design.Summary),
            DesignDigest.Empty
        );

        builder
            .HasOne(design => design.Template)
            .WithMany()
            .HasForeignKey(design => design.PrintTemplateId)
            .HasConstraintName("fk_clothing_design_print_template_print_template_id")
            .OnDelete(DeleteBehavior.SetNull);
        builder.HasIndex(design => design.PrintTemplateId);

        builder.Property(design => design.CreatedAt).HasDefaultValueSql("now()");
        builder.Property(design => design.UpdatedAt).HasDefaultValueSql("now()");
    }
}
