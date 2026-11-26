using Newspaper.Api.Data.Entities;
using System;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;

namespace Newspaper.Api.Repositories.Interfaces;

public interface IArticleRepository
{
    Task<Article?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);
    Task<Article?> GetBySlugAsync(string slug, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<Article>> GetAllAsync(CancellationToken cancellationToken = default);
    /// <summary>Gets unique articles assigned to the specified edition's pages in page and slot order.</summary>
    Task<IReadOnlyList<Article>> GetByEditionAsync(Guid editionId, CancellationToken cancellationToken = default);
    Task AddAsync(Article article, CancellationToken cancellationToken = default);
    void Update(Article article);
    void Remove(Article article);
}

     
