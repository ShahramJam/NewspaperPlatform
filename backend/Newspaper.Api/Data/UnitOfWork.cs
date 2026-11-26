using Newspaper.Api.Repositories.Interfaces;
using System;
using System.Threading;
using System.Threading.Tasks;

namespace Newspaper.Api.Data
{
    public sealed class UnitOfWork(NewspaperDbContext context, Lazy<IArticleRepository> articles, Lazy<IEditionRepository> editions, Lazy<IEditionPageRepository> editionPages) : IUnitOfWork
    {
        public IArticleRepository Articles => articles.Value;
        public IEditionRepository Editions => editions.Value;
        public IEditionPageRepository EditionPages => editionPages.Value;

        public Task<int> SaveChangesAsync(CancellationToken ct = default) =>
             context.SaveChangesAsync(ct);
    }
}
