using Newspaper.Api.Data.Entities;
using System;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;

namespace Newspaper.Api.Repositories.Interfaces;

public interface IEditionRepository
{
    Task<Edition?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);
    Task<Edition?> GetByIdWithPagesAsync(Guid id, CancellationToken cancellationToken = default);
    Task<Edition?> GetByEditionCodeWithPagesAsync(string editionCode, CancellationToken cancellationToken = default);
    Task<Edition?> GetLatestPublishedWithPagesAsync(CancellationToken cancellationToken = default);
    Task<IReadOnlyList<Edition>> GetAllAsync(CancellationToken cancellationToken = default);
    Task AddAsync(Edition edition, CancellationToken cancellationToken = default);
    void Update(Edition edition);
    void Remove(Edition edition);
}
