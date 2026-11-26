using Microsoft.EntityFrameworkCore;
using Newspaper.Api.Data.Entities;

namespace Newspaper.Api.Data;

public class NewspaperDbContext(DbContextOptions<NewspaperDbContext> options) : DbContext(options)
{
    public DbSet<Article> Articles => Set<Article>();
    public DbSet<Edition> Editions => Set<Edition>();
    public DbSet<EditionPage> EditionPages => Set<EditionPage>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.UseCollation("Persian_100_CI_AI");

        modelBuilder.ApplyConfigurationsFromAssembly(typeof(NewspaperDbContext).Assembly);
    }
}
