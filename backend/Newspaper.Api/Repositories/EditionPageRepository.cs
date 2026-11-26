using Microsoft.EntityFrameworkCore;
using Newspaper.Api.Data;
using Newspaper.Api.Data.Entities;
using Newspaper.Api.Repositories.Interfaces;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace Newspaper.Api.Repositories;

public sealed class EditionPageRepository(NewspaperDbContext context) : IEditionPageRepository
{
    public async Task<EditionPage?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
        => await context.EditionPages
            .FirstOrDefaultAsync(p => p.Id == id, cancellationToken);

    public async Task<EditionPage?> GetByEditionAndPageNumberAsync(Guid editionId, int pageNumber, CancellationToken cancellationToken = default)
        => await context.EditionPages
            .FirstOrDefaultAsync(p => p.EditionId == editionId && p.PageNumber == pageNumber, cancellationToken);

    public async Task<IReadOnlyList<EditionPage>> GetByEditionIdAsync(Guid editionId, CancellationToken cancellationToken = default)
        => await context.EditionPages
            .AsNoTracking()
            .Where(p => p.EditionId == editionId)
            .OrderBy(p => p.PageNumber)
            .ToListAsync(cancellationToken);

    public async Task AddAsync(EditionPage editionPage, CancellationToken cancellationToken = default)
        => await context.EditionPages.AddAsync(editionPage, cancellationToken);

    public void Update(EditionPage editionPage)
        => context.EditionPages.Update(editionPage);

    public void Remove(EditionPage editionPage)
        => context.EditionPages.Remove(editionPage);
}
