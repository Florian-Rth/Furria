using Furria.Core.Groups;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Furria.Infrastructure.Persistence.Configurations;

public sealed class GroupKindToolConfiguration : IEntityTypeConfiguration<GroupKindTool>
{
    private const int EnumLength = 32;

    private static readonly string KnownTools = string.Join(
        ", ",
        Enum.GetNames<GroupTool>().Select(name => $"'{name}'")
    );

    public void Configure(EntityTypeBuilder<GroupKindTool> builder)
    {
        builder.ToTable(
            "group_kind_tool",
            table => table.HasCheckConstraint("ck_group_kind_tool_tool", $"tool IN ({KnownTools})")
        );
        builder.HasKey(row => new { row.GroupKindId, row.Tool });

        builder.Property(row => row.Tool).HasConversion<string>().HasMaxLength(EnumLength);

        builder
            .HasOne(row => row.GroupKind)
            .WithMany(kind => kind.Tools)
            .HasForeignKey(row => row.GroupKindId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
