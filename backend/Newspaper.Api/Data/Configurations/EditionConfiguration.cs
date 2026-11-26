using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Newspaper.Api.Data.Entities;

namespace Newspaper.Api.Data.Configurations;

public class EditionConfiguration : IEntityTypeConfiguration<Edition>
{
    public void Configure(EntityTypeBuilder<Edition> builder)
    {
        builder.ToTable("Editions");

        builder.HasKey(e => e.Id);

        builder.Property(e => e.EditionCode)
            .IsRequired()
            .HasMaxLength(50);

        builder.Property(e => e.MastheadTitle)
            .IsRequired()
            .HasMaxLength(150);

        builder.Property(e => e.Status)
            .HasConversion<string>() // Stores "Draft", "Published", "Archived" cleanly in SQL
            .HasMaxLength(20);

        builder.HasIndex(e => e.EditionCode)
            .IsUnique();

        builder.HasIndex(e => new { e.Status, e.IssueDate });

        builder.HasMany(e => e.Pages)
            .WithOne(p => p.Edition)
            .HasForeignKey(p => p.EditionId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
