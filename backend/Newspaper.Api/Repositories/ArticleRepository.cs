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

 
public sealed class ArticleRepository(NewspaperDbContext context) : IArticleRepository
{
    public async Task<Article?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
        => await context.Articles.FirstOrDefaultAsync(article => article.Id == id, cancellationToken);

    public async Task<Article?> GetBySlugAsync(string slug, CancellationToken cancellationToken = default)
        => await context.Articles.AsNoTracking().FirstOrDefaultAsync(article => article.Slug == slug, cancellationToken);

    public async Task<IReadOnlyList<Article>> GetAllAsync(CancellationToken cancellationToken = default)
        => await context.Articles
            .AsNoTracking()
            .OrderByDescending(article => article.CreatedAt)
            .ToListAsync(cancellationToken);

    public async Task<IReadOnlyList<Article>> GetByEditionAsync(Guid editionId, CancellationToken cancellationToken = default)
    {
        var pages = await context.EditionPages
            .AsNoTracking()
            .Where(page => page.EditionId == editionId)
            .OrderBy(page => page.PageNumber)
            .ToListAsync(cancellationToken);

        var articleIds = new List<Guid>();
        var seenArticleIds = new HashSet<Guid>();
        foreach (var page in pages)
        {
            foreach (var slot in page.Slots.OrderBy(slot => slot.RowOrder))
            {
                if (seenArticleIds.Add(slot.ArticleId))
                {
                    articleIds.Add(slot.ArticleId);
                }
            }
        }

        if (articleIds.Count == 0)
        {
            return Array.Empty<Article>();
        }

        var articlesById = await context.Articles
            .AsNoTracking()
            .Where(article => articleIds.Contains(article.Id))
            .ToDictionaryAsync(article => article.Id, cancellationToken);

        return articleIds
            .Where(articlesById.ContainsKey)
            .Select(articleId => articlesById[articleId])
            .ToArray();
    }

    public async Task AddAsync(Article article, CancellationToken cancellationToken = default)
        => await context.Articles.AddAsync(article, cancellationToken);

    public void Update(Article article)
        => context.Articles.Update(article);

    public void Remove(Article article)
        => context.Articles.Remove(article);
}