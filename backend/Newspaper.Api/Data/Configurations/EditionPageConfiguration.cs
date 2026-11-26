using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Newspaper.Api.Data.Entities;

namespace Newspaper.Api.Data.Configurations;

public class EditionPageConfiguration : IEntityTypeConfiguration<EditionPage>
{
    public void Configure(EntityTypeBuilder<EditionPage> builder)
    {
        builder.ToTable("EditionPages");

        builder.HasKey(p => p.Id);

        builder.Property(p => p.Slug)
            .IsRequired()
            .HasMaxLength(100);

        builder.Property(p => p.Title)
            .IsRequired()
            .HasMaxLength(150);

        builder.HasIndex(p => new { p.EditionId, p.PageNumber })
            .IsUnique();

        builder.HasIndex(p => new { p.EditionId, p.Slug })
            .IsUnique();

        // Maps List<BroadsheetSlot> into a native SQL Server JSON column
        builder.ComplexCollection(p => p.Slots, slot =>
        {
            slot.ToJson();
        });
    }
}
