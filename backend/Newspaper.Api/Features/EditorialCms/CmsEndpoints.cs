using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Routing;
using Microsoft.Extensions.Caching.Hybrid;
using Newspaper.Api.Data;
using Newspaper.Api.Data.Entities;
using System;
using System.Threading;

namespace Newspaper.Api.Features.EditorialCms;

public static class CmsEndpoints
{
    public static void MapEditorialCmsEndpoints(this IEndpointRouteBuilder app)
    {
        // Note: Add .RequireAuthorization() once you connect your auth provider
        var group = app.MapGroup("/api/cms");

        // 1. Create or update an article
        group.MapPost("/articles", async (
            CreateArticleRequest req,
            IUnitOfWork unitOfWork,
            HybridCache cache,
            CancellationToken ct) =>
        {
            var article = new Article
            {
                Slug = req.Slug.Trim().ToLowerInvariant(),
                Headline = req.Headline,
                Subheadline = req.Subheadline,
                Byline = req.Byline,
                Section = req.Section,
                Summary = req.Summary,
                BodyHtml = req.BodyHtml,
                HeroImageUrl = req.HeroImageUrl,
                HeroImageCaption = req.HeroImageCaption,
                EstimatedReadMinutes = req.EstimatedReadMinutes,
                IsPublished = req.PublishNow,
                PublishedAt = req.PublishNow ? DateTime.UtcNow : null
            };

            await unitOfWork.Articles.AddAsync(article, ct);
            await unitOfWork.SaveChangesAsync(ct);

            await cache.RemoveByTagAsync(["articles", "current-edition"], ct);
            return Results.Created($"/api/public/articles/{article.Slug}", article);
        });

        // 2. Create a new Draft Edition
        group.MapPost("/editions", async (
            string editionCode,
            string mastheadTitle,
            DateOnly issueDate,
            IUnitOfWork unitOfWork,
            CancellationToken ct) =>
        {
            var edition = new Edition
            {
                EditionCode = editionCode,
                MastheadTitle = mastheadTitle,
                IssueDate = issueDate,
                Status = EditionStatus.Draft
            };

            await unitOfWork.Editions.AddAsync(edition, ct);
            await unitOfWork.SaveChangesAsync(ct);
            return Results.Created($"/api/cms/editions/{edition.Id}", edition);
        });

        // 3. Save a Broadsheet Page Layout (assigns articles to CSS grid slots)
        group.MapPut("/editions/{editionId:guid}/pages", async (
            Guid editionId,
            SavePageLayoutRequest req,
            IUnitOfWork unitOfWork,
            HybridCache cache,
            CancellationToken ct) =>
        {
            var page = await unitOfWork.EditionPages
                .GetByEditionAndPageNumberAsync(editionId, req.PageNumber, ct);

            if (page is null)
            {
                page = new EditionPage
                {
                    EditionId = editionId,
                    PageNumber = req.PageNumber,
                    Slug = req.Slug.Trim().ToLowerInvariant(),
                    Title = req.Title,
                    Slots = req.Slots
                };
                await unitOfWork.EditionPages.AddAsync(page, ct);
            }
            else
            {
                page.Slug = req.Slug.Trim().ToLowerInvariant();
                page.Title = req.Title;
                page.Slots = req.Slots;
                unitOfWork.EditionPages.Update(page);
            }

            await unitOfWork.SaveChangesAsync(ct);
            await cache.RemoveByTagAsync("current-edition", ct);

            return Results.Ok(page);
        });

        // 4. Publish an Edition (makes it live on the front page and purges cache)
        group.MapPost("/editions/{editionId:guid}/publish", async (
            Guid editionId,
            IUnitOfWork unitOfWork,
            HybridCache cache,
            CancellationToken ct) =>
        {
            var edition = await unitOfWork.Editions.GetByIdAsync(editionId, ct);
            if (edition is null) return Results.NotFound();

            edition.Status = EditionStatus.Published;
            edition.PublishedAt = DateTime.UtcNow;

            await unitOfWork.SaveChangesAsync(ct);

            // Instantly purge cached front page & sections so readers get the new issue
            await cache.RemoveByTagAsync("current-edition", ct);

            return Results.Ok(new { Message = $"Edition {edition.EditionCode} is now live." });
        });
    }
}
