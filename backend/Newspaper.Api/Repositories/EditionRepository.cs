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

public sealed class EditionRepository(NewspaperDbContext context) : IEditionRepository
{
    public Task<Edition?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
        => context.Editions
            .Include(edition => edition.Pages)
            .FirstOrDefaultAsync(edition => edition.Id == id, cancellationToken);

    public Task<Edition?> GetLatestAsync(CancellationToken cancellationToken = default)
        => context.Editions
            .AsNoTracking()
            .Include(edition => edition.Pages)
            .Where(edition => edition.Status == EditionStatus.Published)
            .OrderByDescending(edition => edition.IssueDate)
            .ThenByDescending(edition => edition.PublishedAt)
            .FirstOrDefaultAsync(cancellationToken);

    public async Task<IReadOnlyList<Edition>> GetAllAsync(CancellationToken cancellationToken = default)
        => await context.Editions
            .AsNoTracking()
            .Include(edition => edition.Pages)
            .OrderByDescending(edition => edition.IssueDate)
            .ToListAsync(cancellationToken);

    public async Task AddAsync(Edition edition, CancellationToken cancellationToken = default)
        => await context.Editions.AddAsync(edition, cancellationToken);

    public void Update(Edition edition)
        => context.Editions.Update(edition);

    public void Remove(Edition edition)
        => context.Editions.Remove(edition);

    public async Task<Edition?> GetByEditionCodeWithPagesAsync(string editionCode, CancellationToken cancellationToken = default)
    => await context.Editions
        .AsNoTracking()
        .Include(e => e.Pages)
        .FirstOrDefaultAsync(e => e.EditionCode == editionCode, cancellationToken);

    public async Task<Edition?> GetLatestPublishedWithPagesAsync(CancellationToken cancellationToken = default)
        => await context.Editions
            .AsNoTracking()
            .Include(e => e.Pages)
            .Where(e => e.Status == EditionStatus.Published)
            .OrderByDescending(e => e.IssueDate)
            .FirstOrDefaultAsync(cancellationToken);

    public async Task<Edition?> GetByIdWithPagesAsync(Guid id, CancellationToken cancellationToken = default)
     => await context.Editions
         .AsNoTracking()
         .Include(e => e.Pages)
         .FirstOrDefaultAsync(e => e.Id == id, cancellationToken);

}

