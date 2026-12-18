using Furria.Core.Clothing;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Furria.Infrastructure.Persistence.Configurations;

public sealed class ClothingBatchArticleConfiguration
    : IEntityTypeConfiguration<ClothingBatchArticle>
{
    public void Configure(EntityTypeBuilder<ClothingBatchArticle> builder)
    {
        builder.ToTable("clothing_batch_article");
        builder.HasKey(link => new { link.ClothingBatchId, link.ClothingArticleId });

        builder
            .HasOne(link => link.Batch)
            .WithMany(batch => batch.Articles)
            .HasForeignKey(link => link.ClothingBatchId)
            .HasConstraintName("fk_clothing_batch_article_clothing_batch_clothing_batch_id")
            .OnDelete(DeleteBehavior.Cascade);

        builder
            .HasOne(link => link.Article)
            .WithMany()
            .HasForeignKey(link => link.ClothingArticleId)
            .HasConstraintName("fk_clothing_batch_article_clothing_article_clothing_article_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(link => link.ClothingArticleId);
    }
}
