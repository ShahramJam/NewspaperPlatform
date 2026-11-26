using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Routing;
using Newspaper.Api.Common;
using Newspaper.Api.Contracts.Articles;
using Newspaper.Api.Data;
using System;
using System.Linq;
using System.Threading;

namespace Newspaper.Api.Features;

public static class ArticleEndpoints
{
    public static RouteGroupBuilder MapArticleEndpoints(this IEndpointRouteBuilder routes)
    {
        var group = routes.MapGroup("/api/articles")
            .WithTags("Articles");

        // GET /api/articles?search=...&section=...&publishedOnly=true
        group.MapGet("/", async (
            string? search,
            string? section,
            bool? publishedOnly,
            IUnitOfWork unitOfWork,
            CancellationToken ct) =>
        {
            var articles = await unitOfWork.Articles.GetAllAsync(ct);

            if (publishedOnly == true)
            {
                articles = articles.Where(a => a.IsPublished).ToList();
            }

            if (!string.IsNullOrWhiteSpace(section))
            {
                var cleanSection = PersianTextNormalizer.Normalize(section);
                articles = articles
                    .Where(a => a.Section.Equals(cleanSection, StringComparison.OrdinalIgnoreCase))
                    .ToList();
            }

            if (!string.IsNullOrWhiteSpace(search))
            {
                var cleanSearch = PersianTextNormalizer.Normalize(search);
                articles = articles
                    .Where(a => a.Headline.Contains(cleanSearch, StringComparison.OrdinalIgnoreCase)
                             || (a.Subheadline?.Contains(cleanSearch, StringComparison.OrdinalIgnoreCase) ?? false)
                             || a.Summary.Contains(cleanSearch, StringComparison.OrdinalIgnoreCase))
                    .ToList();
            }

            var response = articles
                .OrderByDescending(a => a.PublishedAt ?? a.CreatedAt)
                .Select(a => a.ToSummaryResponse())
                .ToList();

            return Results.Ok(response);
        });

        // GET /api/articles/{id:guid}
        group.MapGet("/{id:guid}", async (Guid id, IUnitOfWork unitOfWork, CancellationToken ct) =>
        {
            var article = await unitOfWork.Articles.GetByIdAsync(id, ct);
            return article is not null ? Results.Ok(article.ToResponse()) : Results.NotFound();
        });

        // GET /api/articles/by-slug/{slug}
        group.MapGet("/by-slug/{slug}", async (string slug, IUnitOfWork unitOfWork, CancellationToken ct) =>
        {
            var cleanSlug = PersianTextNormalizer.Normalize(slug);
            var article = await unitOfWork.Articles.GetBySlugAsync(cleanSlug, ct);
            return article is not null ? Results.Ok(article.ToResponse()) : Results.NotFound();
        });

        // POST /api/articles
        group.MapPost("/", async (CreateArticleRequest request, IUnitOfWork unitOfWork, CancellationToken ct) =>
        {
            var cleanSlug = PersianTextNormalizer.Normalize(request.Slug);
            var duplicate = await unitOfWork.Articles.GetBySlugAsync(cleanSlug, ct);
            if (duplicate is not null)
            {
                return Results.Conflict(new { message = $"An article with slug '{cleanSlug}' already exists." });
            }

            var article = request.ToEntity();
            await unitOfWork.Articles.AddAsync(article, ct);
            await unitOfWork.SaveChangesAsync(ct);

            return Results.Created($"/api/articles/{article.Id}", article.ToResponse());
        });

        // PUT /api/articles/{id:guid}
        group.MapPut("/{id:guid}", async (Guid id, UpdateArticleRequest request, IUnitOfWork unitOfWork, CancellationToken ct) =>
        {
            var existing = await unitOfWork.Articles.GetByIdAsync(id, ct);
            if (existing is null) return Results.NotFound();

            var cleanSlug = PersianTextNormalizer.Normalize(request.Slug);
            if (!existing.Slug.Equals(cleanSlug, StringComparison.OrdinalIgnoreCase))
            {
                var duplicate = await unitOfWork.Articles.GetBySlugAsync(cleanSlug, ct);
                if (duplicate is not null)
                {
                    return Results.Conflict(new { message = $"An article with slug '{cleanSlug}' already exists." });
                }
            }

            existing.ApplyUpdate(request);
            unitOfWork.Articles.Update(existing);
            await unitOfWork.SaveChangesAsync(ct);

            return Results.Ok(existing.ToResponse());
        });

        // DELETE /api/articles/{id:guid}
        group.MapDelete("/{id:guid}", async (Guid id, IUnitOfWork unitOfWork, CancellationToken ct) =>
        {
            var existing = await unitOfWork.Articles.GetByIdAsync(id, ct);
            if (existing is null) return Results.NotFound();

            unitOfWork.Articles.Remove(existing);
            await unitOfWork.SaveChangesAsync(ct);

            return Results.NoContent();
        });

        return group;
    }
}
