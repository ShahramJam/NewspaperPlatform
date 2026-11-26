using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Routing;
using Microsoft.Extensions.Caching.Hybrid;
using Newspaper.Api.Common;
using Newspaper.Api.Contracts.Articles;
using Newspaper.Api.Contracts.Common;
using Newspaper.Api.Data;
using Newspaper.Api.Features.Common;
using System;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace Newspaper.Api.Features.EditorialCms;

public sealed class ArticleEndpoints : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/cms/articles")
            .WithTags("Editorial Articles");

        group.MapGet("/", async (
            string? search,
            string? section,
            bool? publishedOnly,
            IUnitOfWork unitOfWork,
            CancellationToken ct) =>
        {
            var filteredArticles = (await unitOfWork.Articles.GetAllAsync(ct)).AsEnumerable();

            if (publishedOnly.HasValue)
            {
                filteredArticles = filteredArticles.Where(article => article.IsPublished == publishedOnly.Value);
            }

            var normalizedSection = PersianTextNormalizer.Normalize(section);
            if (!string.IsNullOrWhiteSpace(normalizedSection))
            {
                filteredArticles = filteredArticles.Where(article =>
                    article.Section.Equals(normalizedSection, StringComparison.OrdinalIgnoreCase));
            }

            var normalizedSearch = PersianTextNormalizer.Normalize(search);
            if (!string.IsNullOrWhiteSpace(normalizedSearch))
            {
                filteredArticles = filteredArticles.Where(article =>
                    article.Headline.Contains(normalizedSearch, StringComparison.OrdinalIgnoreCase)
                    || (article.Subheadline?.Contains(normalizedSearch, StringComparison.OrdinalIgnoreCase) ?? false)
                    || article.Summary.Contains(normalizedSearch, StringComparison.OrdinalIgnoreCase));
            }

            var response = filteredArticles
                .OrderByDescending(article => article.PublishedAt ?? article.CreatedAt)
                .Select(article => article.ToSummaryResponse())
                .ToList();

            return TypedResults.Ok(response);
        });

        group.MapGet("/{id:guid}", async Task<Results<Ok<ArticleResponse>, NotFound>> (Guid id, IUnitOfWork unitOfWork, CancellationToken ct) =>
        {
            var article = await unitOfWork.Articles.GetByIdAsync(id, ct);
            return article is not null ? TypedResults.Ok(article.ToResponse()) : TypedResults.NotFound();
        });

        group.MapGet("/by-slug/{slug}", async Task<Results<Ok<ArticleResponse>, NotFound>> (string slug, IUnitOfWork unitOfWork, CancellationToken ct) =>
        {
            var normalizedSlug = PersianTextNormalizer.Normalize(slug);
            var article = await unitOfWork.Articles.GetBySlugAsync(normalizedSlug!, ct);
            return article is not null ? TypedResults.Ok(article.ToResponse()) : TypedResults.NotFound();
        });

        group.MapPost("/", async Task<Results<Conflict<ApiMessageResponse>, Created<ArticleResponse>>> (
            CreateArticleRequest request,
            IUnitOfWork unitOfWork,
            HybridCache cache,
            CancellationToken ct) =>
        {
            var normalizedSlug = PersianTextNormalizer.Normalize(request.Slug)!;
            var duplicate = await unitOfWork.Articles.GetBySlugAsync(normalizedSlug, ct);
            if (duplicate is not null)
            {
                return TypedResults.Conflict(new ApiMessageResponse($"An article with slug '{normalizedSlug}' already exists."));
            }

            var article = request.ToEntity();
            await unitOfWork.Articles.AddAsync(article, ct);
            await unitOfWork.SaveChangesAsync(ct);
            await cache.RemoveByTagAsync(["articles", "current-edition"], ct);

            return TypedResults.Created($"/api/v1/cms/articles/{article.Id}", article.ToResponse());
        });

        group.MapPut("/{id:guid}", async Task<Results<NotFound, Conflict<ApiMessageResponse>, Ok<ArticleResponse>>> (
            Guid id,
            UpdateArticleRequest request,
            IUnitOfWork unitOfWork,
            HybridCache cache,
            CancellationToken ct) =>
        {
            var existing = await unitOfWork.Articles.GetByIdAsync(id, ct);
            if (existing is null) return TypedResults.NotFound();

            var normalizedSlug = PersianTextNormalizer.Normalize(request.Slug)!;
            if (!existing.Slug.Equals(normalizedSlug, StringComparison.OrdinalIgnoreCase))
            {
                var duplicate = await unitOfWork.Articles.GetBySlugAsync(normalizedSlug, ct);
                if (duplicate is not null)
                {
                    return TypedResults.Conflict(new ApiMessageResponse($"An article with slug '{normalizedSlug}' already exists."));
                }
            }

            existing.ApplyUpdate(request);
            unitOfWork.Articles.Update(existing);
            await unitOfWork.SaveChangesAsync(ct);
            await cache.RemoveByTagAsync(["articles", "current-edition"], ct);

            return TypedResults.Ok(existing.ToResponse());
        });

        group.MapDelete("/{id:guid}", async Task<Results<NotFound, NoContent>> (
            Guid id,
            IUnitOfWork unitOfWork,
            HybridCache cache,
            CancellationToken ct) =>
        {
            var existing = await unitOfWork.Articles.GetByIdAsync(id, ct);
            if (existing is null) return TypedResults.NotFound();

            unitOfWork.Articles.Remove(existing);
            await unitOfWork.SaveChangesAsync(ct);
            await cache.RemoveByTagAsync(["articles", "current-edition"], ct);

            return TypedResults.NoContent();
        });
    }
}