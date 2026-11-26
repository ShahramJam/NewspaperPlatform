using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Routing;
using Newspaper.Api.Contracts.Editions;
using Newspaper.Api.Data;
using System;
using System.Linq;
using System.Threading;

namespace Newspaper.Api.Features;

public static class EditionEndpoints
{
    public static RouteGroupBuilder MapEditionEndpoints(this IEndpointRouteBuilder routes)
    {
        var group = routes.MapGroup("/api/editions")
            .WithTags("Editions");

        // GET /api/editions
        group.MapGet("/", async (IUnitOfWork unitOfWork, CancellationToken ct) =>
        {
            var editions = await unitOfWork.Editions.GetAllAsync(ct);
            var response = editions
                .OrderByDescending(e => e.IssueDate)
                .Select(e => e.ToResponse())
                .ToList();

            return Results.Ok(response);
        });

        // GET /api/editions/latest
        group.MapGet("/latest", async (IUnitOfWork unitOfWork, CancellationToken ct) =>
        {
            var edition = await unitOfWork.Editions.GetLatestPublishedWithPagesAsync(ct);
            return edition is not null ? Results.Ok(edition.ToWithPagesResponse()) : Results.NotFound();
        });

        // GET /api/editions/{id:guid}
        group.MapGet("/{id:guid}", async (Guid id, IUnitOfWork unitOfWork, CancellationToken ct) =>
        {
            var edition = await unitOfWork.Editions.GetByIdWithPagesAsync(id, ct);
            return edition is not null ? Results.Ok(edition.ToWithPagesResponse()) : Results.NotFound();
        });

        // GET /api/editions/by-code/{editionCode}
        group.MapGet("/by-code/{editionCode}", async (string editionCode, IUnitOfWork unitOfWork, CancellationToken ct) =>
        {
            var edition = await unitOfWork.Editions.GetByEditionCodeWithPagesAsync(editionCode.Trim(), ct);
            return edition is not null ? Results.Ok(edition.ToWithPagesResponse()) : Results.NotFound();
        });

        // POST /api/editions
        group.MapPost("/", async (CreateEditionRequest request, IUnitOfWork unitOfWork, CancellationToken ct) =>
        {
            var existingCode = await unitOfWork.Editions.GetByEditionCodeWithPagesAsync(request.EditionCode.Trim(), ct);
            if (existingCode is not null)
            {
                return Results.Conflict(new { message = $"Edition code '{request.EditionCode}' already exists." });
            }

            var edition = request.ToEntity();
            await unitOfWork.Editions.AddAsync(edition, ct);
            await unitOfWork.SaveChangesAsync(ct);

            return Results.Created($"/api/editions/{edition.Id}", edition.ToResponse());
        });

        // PUT /api/editions/{id:guid}
        group.MapPut("/{id:guid}", async (Guid id, UpdateEditionRequest request, IUnitOfWork unitOfWork, CancellationToken ct) =>
        {
            var existing = await unitOfWork.Editions.GetByIdAsync(id, ct);
            if (existing is null) return Results.NotFound();

            existing.ApplyUpdate(request);
            unitOfWork.Editions.Update(existing);
            await unitOfWork.SaveChangesAsync(ct);

            return Results.Ok(existing.ToResponse());
        });

        // DELETE /api/editions/{id:guid}
        group.MapDelete("/{id:guid}", async (Guid id, IUnitOfWork unitOfWork, CancellationToken ct) =>
        {
            var existing = await unitOfWork.Editions.GetByIdAsync(id, ct);
            if (existing is null) return Results.NotFound();

            unitOfWork.Editions.Remove(existing);
            await unitOfWork.SaveChangesAsync(ct);

            return Results.NoContent();
        });

        return group;
    }
}
