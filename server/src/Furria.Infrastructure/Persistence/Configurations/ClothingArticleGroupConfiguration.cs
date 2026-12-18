using Furria.Core.Clothing;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Furria.Infrastructure.Persistence.Configurations;

public sealed class ClothingArticleGroupConfiguration
    : IEntityTypeConfiguration<ClothingArticleGroup>
{
    public void Configure(EntityTypeBuilder<ClothingArticleGroup> builder)
    {
        builder.ToTable("clothing_article_group");
        builder.HasKey(link => new { link.ClothingArticleId, link.GroupId });

        builder
            .HasOne(link => link.Article)
            .WithMany(article => article.Groups)
            .HasForeignKey(link => link.ClothingArticleId)
            .HasConstraintName("fk_clothing_article_group_clothing_article_clothing_article_id")
            .OnDelete(DeleteBehavior.Cascade);

        builder
            .HasOne(link => link.Group)
            .WithMany()
            .HasForeignKey(link => link.GroupId)
            .HasConstraintName("fk_clothing_article_group_group_group_id")
            .OnDelete(DeleteBehavior.Cascade);

        builder
            .HasIndex(link => link.GroupId)
            .HasDatabaseName("ix_clothing_article_group_group_id");
    }
}
