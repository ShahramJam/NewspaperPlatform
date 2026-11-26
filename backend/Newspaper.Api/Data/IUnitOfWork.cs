using Newspaper.Api.Repositories.Interfaces;
using System.Threading;
using System.Threading.Tasks;

namespace Newspaper.Api.Data;

public interface IUnitOfWork
{
    IArticleRepository Articles { get; }
    IEditionRepository Editions { get; }
    IEditionPageRepository EditionPages { get; }

    Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
}
