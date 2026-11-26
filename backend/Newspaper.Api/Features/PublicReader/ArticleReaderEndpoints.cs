using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Routing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Hybrid;
using Newspaper.Api.Common;
using Newspaper.Api.Contracts.Articles;
using Newspaper.Api.Data;
using Newspaper.Api.Features.Common;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace Newspaper.Api.Features.PublicReader;

public sealed class ArticleReaderEndpoints : IEndpoint
{
    public string? AuthorizationPolicy => null;

    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/public/articles")
            .WithTags("Public Articles");

        group.MapGet("/", async (
            string? search,
            string? section,
            NewspaperDbContext db,
            CancellationToken ct) =>
        {
            var query = db.Articles
                .AsNoTracking()
                .Where(article => article.IsPublished);

            var normalizedSection = PersianTextNormalizer.Normalize(section);
            if (!string.IsNullOrWhiteSpace(normalizedSection))
            {
                query = query.Where(article => article.Section == normalizedSection);
            }

            var normalizedSearch = PersianTextNormalizer.Normalize(search);
            if (!string.IsNullOrWhiteSpace(normalizedSearch))
            {
                query = query.Where(article =>
                    article.Headline.Contains(normalizedSearch)
                    || (article.Subheadline != null && article.Subheadline.Contains(normalizedSearch))
                    || article.Summary.Contains(normalizedSearch));
            }

            var articles = await query
                .OrderByDescending(article => article.PublishedAt ?? article.CreatedAt)
                .Select(article => new ArticleSummaryResponse(
                    article.Id,
                    article.Slug,
                    article.Headline,
                    article.Subheadline,
                    article.Byline,
                    article.Section,
                    article.Summary,
                    article.HeroImageUrl,
                    article.EstimatedReadMinutes,
                    article.IsPublished,
                    article.CreatedAt,
                    article.PublishedAt))
                .ToListAsync(ct);

            return TypedResults.Ok(articles);
        });

        group.MapGet("/{slug}", async Task<Results<Ok<ArticleResponse>, NotFound>> (
            string slug,
            NewspaperDbContext db,
            HybridCache cache,
            CancellationToken ct) =>
        {
            var normalizedSlug = PersianTextNormalizer.Normalize(slug);
            if (string.IsNullOrWhiteSpace(normalizedSlug)) return TypedResults.NotFound();

            var article = await cache.GetOrCreateAsync(
                $"article:{normalizedSlug.ToLowerInvariant()}",
                async token => await db.Articles
                    .AsNoTracking()
                    .Where(article => article.Slug == normalizedSlug && article.IsPublished)
                    .FirstOrDefaultAsync(token),
                tags: ["articles", $"article:{normalizedSlug}"],
                cancellationToken: ct);

            return article is not null ? TypedResults.Ok(article.ToResponse()) : TypedResults.NotFound();
        });
    }
}