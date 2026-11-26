using Newspaper.Api.Data.Entities;
using System;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;

namespace Newspaper.Api.Repositories.Interfaces;

public interface IEditionPageRepository
{
    Task<EditionPage?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);
    Task<EditionPage?> GetByEditionAndPageNumberAsync(Guid editionId, int pageNumber, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<EditionPage>> GetByEditionIdAsync(Guid editionId, CancellationToken cancellationToken = default);
    Task AddAsync(EditionPage editionPage, CancellationToken cancellationToken = default);
    void Update(EditionPage editionPage);
    void Remove(EditionPage editionPage);
}
