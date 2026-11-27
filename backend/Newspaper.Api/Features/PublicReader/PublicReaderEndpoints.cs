using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Routing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Hybrid;
using Newspaper.Api.Common;
using Newspaper.Api.Contracts;
using Newspaper.Api.Contracts.Editions;
using Newspaper.Api.Data;
using Newspaper.Api.Data.Entities;
using Newspaper.Api.Features.Common;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace Newspaper.Api.Features.PublicReader;

public sealed class PublicReaderEndpoints : IEndpoint
{
    // Explicitly mark this endpoint group as AllowAnonymous
    public string? AuthorizationPolicy => null;

    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        // Combines with global "/api/v1" -> "/api/v1/public"
        var group = app.MapGroup("/public")
            .WithTags("Public Reader");

        group.MapGet("/editions", async (NewspaperDbContext db, CancellationToken ct) =>
        {
            var editions = await db.Editions
                .AsNoTracking()
                .Where(edition => edition.Status == EditionStatus.Published)
                .OrderByDescending(edition => edition.IssueDate)
                .Select(edition => new EditionResponse(
                    edition.Id,
                    edition.EditionCode,
                    edition.MastheadTitle,
                    edition.IssueDate,
                    edition.Status,
                    edition.PublishedAt))
                .ToListAsync(ct);

            return TypedResults.Ok(editions);
        });

        group.MapGet("/editions/latest", async Task<Results<Ok<EditionWithPagesResponse>, NotFound>> (IUnitOfWork unitOfWork, CancellationToken ct) =>
        {
            var edition = await unitOfWork.Editions.GetLatestPublishedWithPagesAsync(ct);
            return edition is not null ? TypedResults.Ok(edition.ToWithPagesResponse()) : TypedResults.NotFound();
        });

        group.MapGet("/editions/by-code/{editionCode}", async Task<Results<Ok<EditionWithPagesResponse>, NotFound>> (
            string editionCode,
            IUnitOfWork unitOfWork,
            CancellationToken ct) =>
        {
            var edition = await unitOfWork.Editions.GetByEditionCodeWithPagesAsync(editionCode.Trim(), ct);
            return edition is { Status: EditionStatus.Published }
                ? TypedResults.Ok(edition.ToWithPagesResponse())
                : TypedResults.NotFound();
        });

        // 1. Get the navigation directory of all pages in the active newspaper edition
        group.MapGet("/edition/latest", async Task<Results<Ok<LatestEditionResponse>, NotFound>> (
            NewspaperDbContext db,
            HybridCache cache,
            CancellationToken ct) =>
        {
            var editionSummary = await cache.GetOrCreateAsync(
                "edition:latest:summary",
                async token =>
                {
                    return await db.Editions
                        .AsNoTracking()
                        .Where(e => e.Status == EditionStatus.Published)
                        .OrderByDescending(e => e.IssueDate)
                        .Select(e => new LatestEditionResponse(
                            e.Id,
                            e.MastheadTitle,
                            e.IssueDate,
                            e.EditionCode,
                            e.Pages
                                .OrderBy(p => p.PageNumber)
                                .Select(p => new EditionPageSummary(p.PageNumber, p.Slug, p.Title))
                                .ToList()
                        ))
                        .FirstOrDefaultAsync(token);
                },
                tags: ["current-edition"],
                cancellationToken: ct
            );

            return editionSummary is not null
                ? TypedResults.Ok(editionSummary)
                : TypedResults.NotFound();
        });


        // 2. Get a specific newspaper page (e.g., "front-page", "world") with hydrated article previews
        group.MapGet("/edition/latest/pages/{pageSlug}", async Task<Results<Ok<EditionPageResponse>, NotFound>> (
     string pageSlug,
     NewspaperDbContext db,
     HybridCache cache,
     CancellationToken ct) =>
        {
            var normalizedPageSlug = PersianTextNormalizer.Normalize(pageSlug);
            if (string.IsNullOrWhiteSpace(normalizedPageSlug)) return TypedResults.NotFound();

            var pageData = await cache.GetOrCreateAsync<EditionPageResponse?>(
                $"edition:latest:page:{normalizedPageSlug.ToLowerInvariant()}",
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
                        .FirstOrDefaultAsync(p => p.EditionId == edition.Id && p.Slug == normalizedPageSlug, token);

                    if (page is null) return null;

                    var articleIds = page.Slots.Select(s => s.ArticleId).Distinct().ToList();
                    var articles = await db.Articles
                        .AsNoTracking()
                        .Where(a => articleIds.Contains(a.Id) && a.IsPublished)
                        .ToDictionaryAsync(a => a.Id, token);

                    var hydratedSlots = page.Slots
                        .OrderBy(s => s.RowOrder)
                        .Where(s => articles.ContainsKey(s.ArticleId))
                        .Select(s =>
                        {
                            var art = articles[s.ArticleId];
                            return new PageSlotResponse(
                                s.SlotId,
                                s.SlotType,
                                s.ColumnStart,
                                s.ColumnSpan,
                                s.RowOrder,
                                new SlotArticleResponse(
                                    art.Id,
                                    art.Slug,
                                    art.Headline,
                                    art.Subheadline,
                                    art.Byline,
                                    art.Summary,
                                    art.HeroImageUrl,
                                    art.EstimatedReadMinutes
                                )
                            );
                        })
                        .ToList();

                    return new EditionPageResponse(
                        edition.MastheadTitle,
                        edition.IssueDate,
                        page.PageNumber,
                        page.Slug,
                        page.Title,
                        hydratedSlots
                    );
                },
                tags: ["current-edition"],
                cancellationToken: ct
            );

            return pageData is not null ? TypedResults.Ok(pageData) : TypedResults.NotFound();
        });

    }
}
