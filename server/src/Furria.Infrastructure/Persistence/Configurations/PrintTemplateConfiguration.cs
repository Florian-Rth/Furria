using Furria.Core.Clothing;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Furria.Infrastructure.Persistence.Configurations;

public sealed class PrintTemplateConfiguration : IEntityTypeConfiguration<PrintTemplate>
{
    public void Configure(EntityTypeBuilder<PrintTemplate> builder)
    {
        builder.ToTable(
            "print_template",
            table =>
            {
                table.HasCheckConstraint("ck_print_template_name", "btrim(name) <> ''");
                table.HasCheckConstraint(
                    "ck_print_template_sort_order",
                    $"sort_order >= 0 AND sort_order <= {PrintTemplate.MaxSortOrder}"
                );
            }
        );
        builder.HasKey(template => template.Id);

        builder
            .Property(template => template.Name)
            .HasMaxLength(PrintTemplate.NameLength)
            .IsRequired()
            .UseCollation(GermanCollation.Name);

        builder.HasIndex(template => template.SortOrder);

        builder.Property(template => template.CreatedAt).HasDefaultValueSql("now()");
        builder.Property(template => template.UpdatedAt).HasDefaultValueSql("now()");
    }
}
