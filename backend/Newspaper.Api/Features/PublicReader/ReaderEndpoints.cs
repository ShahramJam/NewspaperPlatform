using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Routing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Hybrid;
using Newspaper.Api.Data;
using Newspaper.Api.Data.Entities;
using System.Linq;
using System.Threading;

namespace Newspaper.Api.Features.PublicReader;

public static class ReaderEndpoints
{
    public static void MapPublicReaderEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/public");

        // 1. Get the navigation directory of all pages in the active newspaper edition
        group.MapGet("/edition/latest", async (NewspaperDbContext db, HybridCache cache, CancellationToken ct) =>
        {
            var editionSummary = await cache.GetOrCreateAsync(
                "edition:latest:summary",
                async token =>
                {
                    var edition = await db.Editions
                        .AsNoTracking()
                        .Where(e => e.Status == EditionStatus.Published)
                        .OrderByDescending(e => e.IssueDate)
                        .Select(e => new
                        {
                            e.Id,
                            e.MastheadTitle,
                            e.IssueDate,
                            e.EditionCode,
                            Pages = e.Pages
                                .OrderBy(p => p.PageNumber)
                                .Select(p => new { p.PageNumber, p.Slug, p.Title })
                                .ToList()
                        })
                        .FirstOrDefaultAsync(token);

                    return edition;
                },
                tags: ["current-edition"],
                cancellationToken: ct
            );

            return editionSummary is not null ? Results.Ok(editionSummary) : Results.NotFound();
        });

        // 2. Get a specific newspaper page (e.g., "front-page", "world") with hydrated article previews
        group.MapGet("/edition/latest/pages/{pageSlug}", async (
            string pageSlug,
            NewspaperDbContext db,
            HybridCache cache,
            CancellationToken ct) =>
        {
            var pageData = await cache.GetOrCreateAsync(
                $"edition:latest:page:{pageSlug.ToLowerInvariant()}",
                async token =>
                {
                    var edition = await db.Editions
                        .AsNoTracking()
                        .Where(e => e.Status == EditionStatus.Published)
                        .OrderByDescending(e => e.IssueDate)
                        .FirstOrDefaultAsync(token);

                    if (edition is null) return null;

                    var page = await db.EditionPages
                        .AsNoTracking()
                        .FirstOrDefaultAsync(p => p.EditionId == edition.Id && p.Slug == pageSlug, token);

                    if (page is null) return null;

                    var articleIds = page.Slots.Select(s => s.ArticleId).Distinct().ToList();
                    var articles = await db.Articles
                        .AsNoTracking()
                        .Where(a => articleIds.Contains(a.Id))
                        .ToDictionaryAsync(a => a.Id, token);

                    var hydratedSlots = page.Slots
                        .OrderBy(s => s.RowOrder)
                        .Where(s => articles.ContainsKey(s.ArticleId))
                        .Select(s =>
                        {
                            var art = articles[s.ArticleId];
                            return new
                            {
                                s.SlotId,
                                s.SlotType,
                                s.ColumnStart,
                                s.ColumnSpan,
                                s.RowOrder,
                                Article = new
                                {
                                    art.Id,
                                    art.Slug,
                                    art.Headline,
                                    art.Subheadline,
                                    art.Byline,
                                    art.Summary,
                                    art.HeroImageUrl,
                                    art.EstimatedReadMinutes
                                }
                            };
                        })
                        .ToList();

                    return new
                    {
                        edition.MastheadTitle,
                        edition.IssueDate,
                        page.PageNumber,
                        page.Slug,
                        page.Title,
                        Slots = hydratedSlots
                    };
                },
                tags: ["current-edition"],
                cancellationToken: ct
            );

            return pageData is not null ? Results.Ok(pageData) : Results.NotFound();
        });

        // 3. Get full article content for the Google Reading Mode overlay
        group.MapGet("/articles/{slug}", async (
            string slug,
            NewspaperDbContext db,
            HybridCache cache,
            CancellationToken ct) =>
        {
            var article = await cache.GetOrCreateAsync(
                $"article:{slug.ToLowerInvariant()}",
                async token => await db.Articles
                    .AsNoTracking()
                    .Where(a => a.Slug == slug && a.IsPublished)
                    .FirstOrDefaultAsync(token),
                tags: ["articles", $"article:{slug}"],
                cancellationToken: ct
            );

            return article is not null ? Results.Ok(article) : Results.NotFound();
        });
    }
}
