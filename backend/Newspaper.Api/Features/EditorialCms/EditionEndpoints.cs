using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Routing;
using Microsoft.Extensions.Caching.Hybrid;
using Newspaper.Api.Contracts.Common;
using Newspaper.Api.Contracts.Editions;
using Newspaper.Api.Data;
using Newspaper.Api.Features.Common;
using System;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace Newspaper.Api.Features.EditorialCms;

public sealed class EditionEndpoints : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/cms/editions")
            .WithTags("Editorial Editions");

        group.MapGet("/", async (IUnitOfWork unitOfWork, CancellationToken ct) =>
        {
            var editions = await unitOfWork.Editions.GetAllAsync(ct);
            var response = editions
                .OrderByDescending(edition => edition.IssueDate)
                .Select(edition => edition.ToResponse())
                .ToList();

            return TypedResults.Ok(response);
        });

        group.MapGet("/{id:guid}", async Task<Results<Ok<EditionWithPagesResponse>, NotFound>> (Guid id, IUnitOfWork unitOfWork, CancellationToken ct) =>
        {
            var edition = await unitOfWork.Editions.GetByIdWithPagesAsync(id, ct);
            return edition is not null ? TypedResults.Ok(edition.ToWithPagesResponse()) : TypedResults.NotFound();
        });

        group.MapGet("/by-code/{editionCode}", async Task<Results<Ok<EditionWithPagesResponse>, NotFound>> (
            string editionCode,
            IUnitOfWork unitOfWork,
            CancellationToken ct) =>
        {
            var edition = await unitOfWork.Editions.GetByEditionCodeWithPagesAsync(editionCode.Trim(), ct);
            return edition is not null ? TypedResults.Ok(edition.ToWithPagesResponse()) : TypedResults.NotFound();
        });

        group.MapPost("/", async Task<Results<Conflict<ApiMessageResponse>, Created<EditionResponse>>> (
            CreateEditionRequest request,
            IUnitOfWork unitOfWork,
            HybridCache cache,
            CancellationToken ct) =>
        {
            var editionCode = request.EditionCode.Trim();
            var duplicate = await unitOfWork.Editions.GetByEditionCodeWithPagesAsync(editionCode, ct);
            if (duplicate is not null)
            {
                return TypedResults.Conflict(new ApiMessageResponse($"Edition code '{editionCode}' already exists."));
            }

            var edition = request.ToEntity();
            await unitOfWork.Editions.AddAsync(edition, ct);
            await unitOfWork.SaveChangesAsync(ct);
            await cache.RemoveByTagAsync("current-edition", ct);

            return TypedResults.Created($"/api/v1/cms/editions/{edition.Id}", edition.ToResponse());
        });

        group.MapPut("/{id:guid}", async Task<Results<NotFound, Conflict<ApiMessageResponse>, Ok<EditionResponse>>> (
            Guid id,
            UpdateEditionRequest request,
            IUnitOfWork unitOfWork,
            HybridCache cache,
            CancellationToken ct) =>
        {
            var existing = await unitOfWork.Editions.GetByIdAsync(id, ct);
            if (existing is null) return TypedResults.NotFound();

            var editionCode = request.EditionCode.Trim();
            if (!existing.EditionCode.Equals(editionCode, StringComparison.OrdinalIgnoreCase))
            {
                var duplicate = await unitOfWork.Editions.GetByEditionCodeWithPagesAsync(editionCode, ct);
                if (duplicate is not null && duplicate.Id != id)
                {
                    return TypedResults.Conflict(new ApiMessageResponse($"Edition code '{editionCode}' already exists."));
                }
            }

            existing.ApplyUpdate(request);
            unitOfWork.Editions.Update(existing);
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
            var existing = await unitOfWork.Editions.GetByIdAsync(id, ct);
            if (existing is null) return TypedResults.NotFound();

            unitOfWork.Editions.Remove(existing);
            await unitOfWork.SaveChangesAsync(ct);
            await cache.RemoveByTagAsync("current-edition", ct);

            return TypedResults.NoContent();
        });

        group.MapPost("/{id:guid}/publish", async Task<Results<NotFound, Ok<EditionResponse>>> (
            Guid id,
            IUnitOfWork unitOfWork,
            HybridCache cache,
            CancellationToken ct) =>
        {
            var edition = await unitOfWork.Editions.GetByIdAsync(id, ct);
            if (edition is null) return TypedResults.NotFound();

            edition.Status = Data.Entities.EditionStatus.Published;
            edition.PublishedAt = DateTime.UtcNow;
            unitOfWork.Editions.Update(edition);
            await unitOfWork.SaveChangesAsync(ct);
            await cache.RemoveByTagAsync("current-edition", ct);

            return TypedResults.Ok(edition.ToResponse());
        });
    }
}