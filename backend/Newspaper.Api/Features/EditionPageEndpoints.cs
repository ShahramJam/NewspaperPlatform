using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Routing;
using Newspaper.Api.Contracts.EditionPages;
using Newspaper.Api.Contracts.Editions;
using Newspaper.Api.Data;
using System;
using System.Linq;
using System.Threading;


namespace Newspaper.Api.Features;

public static class EditionPageEndpoints
{
    public static RouteGroupBuilder MapEditionPageEndpoints(this IEndpointRouteBuilder routes)
    {
        var group = routes.MapGroup("/api/edition-pages")
            .WithTags("EditionPages");

        // GET /api/edition-pages/by-edition/{editionId:guid}
        group.MapGet("/by-edition/{editionId:guid}", async (Guid editionId, IUnitOfWork unitOfWork, CancellationToken ct) =>
        {
            var pages = await unitOfWork.EditionPages.GetByEditionIdAsync(editionId, ct);
            return Results.Ok(pages.Select(p => p.ToResponse()).ToList());
        });

        // GET /api/edition-pages/{id:guid}
        group.MapGet("/{id:guid}", async (Guid id, IUnitOfWork unitOfWork, CancellationToken ct) =>
        {
            var page = await unitOfWork.EditionPages.GetByIdAsync(id, ct);
            return page is not null ? Results.Ok(page.ToResponse()) : Results.NotFound();
        });

        // POST /api/edition-pages
        group.MapPost("/", async (CreateEditionPageRequest request, IUnitOfWork unitOfWork, CancellationToken ct) =>
        {
            var edition = await unitOfWork.Editions.GetByIdAsync(request.EditionId, ct);
            if (edition is null)
            {
                return Results.NotFound(new { message = $"Edition '{request.EditionId}' was not found." });
            }

            var page = request.ToEntity();
            await unitOfWork.EditionPages.AddAsync(page, ct);
            await unitOfWork.SaveChangesAsync(ct);

            return Results.Created($"/api/edition-pages/{page.Id}", page.ToResponse());
        });

        // PUT /api/edition-pages/{id:guid}
        group.MapPut("/{id:guid}", async (Guid id, UpdateEditionPageRequest request, IUnitOfWork unitOfWork, CancellationToken ct) =>
        {
            var existing = await unitOfWork.EditionPages.GetByIdAsync(id, ct);
            if (existing is null) return Results.NotFound();

            existing.ApplyUpdate(request);
            unitOfWork.EditionPages.Update(existing);
            await unitOfWork.SaveChangesAsync(ct);

            return Results.Ok(existing.ToResponse());
        });

        // DELETE /api/edition-pages/{id:guid}
        group.MapDelete("/{id:guid}", async (Guid id, IUnitOfWork unitOfWork, CancellationToken ct) =>
        {
            var existing = await unitOfWork.EditionPages.GetByIdAsync(id, ct);
            if (existing is null) return Results.NotFound();

            unitOfWork.EditionPages.Remove(existing);
            await unitOfWork.SaveChangesAsync(ct);

            return Results.NoContent();
        });

        return group;
    }
}
