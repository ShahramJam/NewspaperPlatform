using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Routing;
using Microsoft.Extensions.Caching.Hybrid;
using Newspaper.Api.Common;
using Newspaper.Api.Contracts.Common;
using Newspaper.Api.Contracts.EditionPages;
using Newspaper.Api.Data;
using Newspaper.Api.Features.Common;
using System;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace Newspaper.Api.Features.EditorialCms;

public sealed class EditionPageEndpoints : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/cms/edition-pages")
            .WithTags("Editorial Edition Pages");

        group.MapGet("/by-edition/{editionId:guid}", async (
            Guid editionId,
            IUnitOfWork unitOfWork,
            CancellationToken ct) =>
        {
            var pages = await unitOfWork.EditionPages.GetByEditionIdAsync(editionId, ct);
            return TypedResults.Ok(pages.Select(page => page.ToResponse()).ToList());
        });

        group.MapGet("/{id:guid}", async Task<Results<Ok<EditionPageResponse>, NotFound>> (Guid id, IUnitOfWork unitOfWork, CancellationToken ct) =>
        {
            var page = await unitOfWork.EditionPages.GetByIdAsync(id, ct);
            return page is not null ? TypedResults.Ok(page.ToResponse()) : TypedResults.NotFound();
        });

        group.MapPost("/", async Task<Results<NotFound<ApiMessageResponse>, Conflict<ApiMessageResponse>, Created<EditionPageResponse>>> (
            CreateEditionPageRequest request,
            IUnitOfWork unitOfWork,
            HybridCache cache,
            CancellationToken ct) =>
        {
            var edition = await unitOfWork.Editions.GetByIdAsync(request.EditionId, ct);
            if (edition is null)
            {
                return TypedResults.NotFound(new ApiMessageResponse($"Edition '{request.EditionId}' was not found."));
            }

            var pages = await unitOfWork.EditionPages.GetByEditionIdAsync(request.EditionId, ct);
            var normalizedSlug = PersianTextNormalizer.Normalize(request.Slug)!;
            if (pages.Any(page => page.PageNumber == request.PageNumber
                                  || page.Slug.Equals(normalizedSlug, StringComparison.OrdinalIgnoreCase)))
            {
                return TypedResults.Conflict(new ApiMessageResponse("The edition already has a page with that number or slug."));
            }

            var page = request.ToEntity();
            await unitOfWork.EditionPages.AddAsync(page, ct);
            await unitOfWork.SaveChangesAsync(ct);
            await cache.RemoveByTagAsync("current-edition", ct);

            return TypedResults.Created($"/api/v1/cms/edition-pages/{page.Id}", page.ToResponse());
        });

        group.MapPut("/{id:guid}", async Task<Results<NotFound, Conflict<ApiMessageResponse>, Ok<EditionPageResponse>>> (
            Guid id,
            UpdateEditionPageRequest request,
            IUnitOfWork unitOfWork,
            HybridCache cache,
            CancellationToken ct) =>
        {
            var existing = await unitOfWork.EditionPages.GetByIdAsync(id, ct);
            if (existing is null) return TypedResults.NotFound();

            var pages = await unitOfWork.EditionPages.GetByEditionIdAsync(existing.EditionId, ct);
            var normalizedSlug = PersianTextNormalizer.Normalize(request.Slug)!;
            if (pages.Any(page => page.Id != id
                                  && (page.PageNumber == request.PageNumber
                                      || page.Slug.Equals(normalizedSlug, StringComparison.OrdinalIgnoreCase))))
            {
                return TypedResults.Conflict(new ApiMessageResponse("The edition already has a page with that number or slug."));
            }

            existing.ApplyUpdate(request);
            unitOfWork.EditionPages.Update(existing);
            await unitOfWork.SaveChangesAsync(ct);
            await cache.RemoveByTagAsync("current-edition", ct);

            return TypedResults.Ok(existing.ToResponse());
        });

        group.MapDelete("/{id:guid}", async Task<Results<NotFound, NoContent>> (
            Guid id,
            IUnitOfWork unitOfWork,
            HybridCache cache,
            CancellationToken ct) =>
        {
            var existing = await unitOfWork.EditionPages.GetByIdAsync(id, ct);
            if (existing is null) return TypedResults.NotFound();

            unitOfWork.EditionPages.Remove(existing);
            await unitOfWork.SaveChangesAsync(ct);
            await cache.RemoveByTagAsync("current-edition", ct);

            return TypedResults.NoContent();
        });

        var layoutGroup = app.MapGroup("/cms/editions/{editionId:guid}/pages")
            .WithTags("Editorial Edition Pages");

        layoutGroup.MapPut("/", async Task<Results<NotFound, Conflict<ApiMessageResponse>, Ok<EditionPageResponse>>> (
            Guid editionId,
            UpdateEditionPageRequest request,
            IUnitOfWork unitOfWork,
            HybridCache cache,
            CancellationToken ct) =>
        {
            var edition = await unitOfWork.Editions.GetByIdAsync(editionId, ct);
            if (edition is null) return TypedResults.NotFound();

            var page = await unitOfWork.EditionPages
                .GetByEditionAndPageNumberAsync(editionId, request.PageNumber, ct);
            var pages = await unitOfWork.EditionPages.GetByEditionIdAsync(editionId, ct);
            var normalizedSlug = PersianTextNormalizer.Normalize(request.Slug)!;
            if (pages.Any(existingPage => (page is null || existingPage.Id != page.Id)
                                          && existingPage.Slug.Equals(normalizedSlug, StringComparison.OrdinalIgnoreCase)))
            {
                return TypedResults.Conflict(new ApiMessageResponse("The edition already has a page with that slug."));
            }

            if (page is null)
            {
                page = new CreateEditionPageRequest
                {
                    EditionId = editionId,
                    PageNumber = request.PageNumber,
                    Slug = request.Slug,
                    Title = request.Title,
                    Slots = request.Slots
                }.ToEntity();

                await unitOfWork.EditionPages.AddAsync(page, ct);
            }
            else
            {
                page.ApplyUpdate(request);
                unitOfWork.EditionPages.Update(page);
            }

            await unitOfWork.SaveChangesAsync(ct);
            await cache.RemoveByTagAsync("current-edition", ct);

            return TypedResults.Ok(page.ToResponse());
        });
    }
}