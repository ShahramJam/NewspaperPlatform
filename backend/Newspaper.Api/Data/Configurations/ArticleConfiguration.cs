using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Newspaper.Api.Data.Entities;

namespace Newspaper.Api.Data.Configurations;

public class ArticleConfiguration : IEntityTypeConfiguration<Article>
{
    public void Configure(EntityTypeBuilder<Article> builder)
    {
        builder.ToTable("Articles");

        builder.HasKey(a => a.Id);

        builder.Property(a => a.Slug)
            .IsRequired()
            .HasMaxLength(200);

        builder.Property(a => a.Headline)
            .IsRequired()
            .HasMaxLength(300);

        builder.Property(a => a.Subheadline)
            .HasMaxLength(500);

        builder.Property(a => a.Byline)
            .IsRequired()
            .HasMaxLength(150);

        builder.Property(a => a.Section)
            .IsRequired()
            .HasMaxLength(100);

        builder.Property(a => a.Summary)
            .IsRequired()
            .HasMaxLength(1000);

        builder.Property(a => a.BodyHtml)
            .IsRequired();

        builder.Property(a => a.HeroImageUrl)
            .HasMaxLength(500);

        builder.Property(a => a.HeroImageCaption)
            .HasMaxLength(500);

        builder.HasIndex(a => a.Slug)
            .IsUnique();

        builder.HasIndex(a => new { a.IsPublished, a.PublishedAt });
    }
}
