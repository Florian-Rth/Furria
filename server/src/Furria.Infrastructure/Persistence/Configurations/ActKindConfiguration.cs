using Furria.Core.RunningOrders;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Furria.Infrastructure.Persistence.Configurations;

public sealed class ActKindConfiguration : IEntityTypeConfiguration<ActKind>
{
    private const int NameLength = GroupKindConfiguration.NameLength;
    private const int EnumLength = 32;

    private static readonly string KnownStrengths = string.Join(
        ", ",
        Enum.GetNames<RuleStrength>().Select(name => $"'{name}'")
    );

    public void Configure(EntityTypeBuilder<ActKind> builder)
    {
        builder.ToTable(
            "act_kind",
            table =>
                table.HasCheckConstraint(
                    "ck_act_kind_spread_strength",
                    $"spread_strength IS NULL OR spread_strength IN ({KnownStrengths})"
                )
        );
        builder.HasKey(kind => kind.Id);

        builder
            .Property(kind => kind.Name)
            .HasMaxLength(NameLength)
            .IsRequired()
            .UseCollation(GermanCollation.Name);
        builder
            .Property(kind => kind.SpreadStrength)
            .HasConversion<string>()
            .HasMaxLength(EnumLength);

        builder
            .HasOne(kind => kind.GroupKind)
            .WithMany()
            .HasForeignKey(kind => kind.GroupKindId)
            .HasConstraintName("fk_act_kind_group_kind_group_kind_id")
            .OnDelete(DeleteBehavior.Restrict);
        builder
            .HasIndex(kind => kind.GroupKindId)
            .IsUnique()
            .HasDatabaseName("ix_act_kind_group_kind_id");

        builder.Property(kind => kind.CreatedAt).HasDefaultValueSql("now()");
        builder.Property(kind => kind.UpdatedAt).HasDefaultValueSql("now()");
    }
}
