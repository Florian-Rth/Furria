using Furria.Core.Clothing;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Furria.Infrastructure.Persistence.Configurations;

public sealed class ClothingOrderConfiguration : IEntityTypeConfiguration<ClothingOrder>
{
    public void Configure(EntityTypeBuilder<ClothingOrder> builder)
    {
        builder.ToTable("clothing_order");
        builder.HasKey(order => order.Id);

        builder
            .HasOne(order => order.Person)
            .WithMany()
            .HasForeignKey(order => order.PersonId)
            .HasConstraintName("fk_clothing_order_person_person_id")
            .OnDelete(DeleteBehavior.SetNull);

        builder
            .HasOne(order => order.PlacedBy)
            .WithMany()
            .HasForeignKey(order => order.PlacedByPersonId)
            .HasConstraintName("fk_clothing_order_person_placed_by_person_id")
            .OnDelete(DeleteBehavior.SetNull);

        builder.HasIndex(order => new { order.PersonId, order.PlacedAt });
        builder.HasIndex(order => new { order.PlacedAt, order.Id }).IsDescending(true, true);
        builder
            .HasIndex(order => new { order.PlacedByPersonId, order.RequestKey })
            .IsUnique()
            .HasFilter("request_key IS NOT NULL");
    }
}
