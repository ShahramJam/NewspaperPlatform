using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Routing;
using Microsoft.Extensions.Caching.Hybrid;
using Newspaper.Api.Data;
using Newspaper.Api.Data.Entities;
using Newspaper.Api.Features.Common;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace Newspaper.Api.Features.EditorialCms;

public sealed record SlottedArticleSummaryDto(
    Guid Id,
    string Slug,
    string Headline,
    string? Subheadline,
    string Byline,
    string Summary,
    string? HeroImageUrl,
    int EstimatedReadMinutes
);

public sealed record HydratedBroadsheetSlotDto(
    string SlotId,
    string SlotType,
    int ColumnStart,
    int ColumnSpan,
    int RowOrder,
    SlottedArticleSummaryDto Article
);

public sealed record CmsEditionPageResponse(
    string MastheadTitle,
    DateOnly IssueDate,
    int PageNumber,
    string Slug,
    string Title,
    List<HydratedBroadsheetSlotDto> Slots
);

public sealed record BroadsheetSlotUpsertDto(
    string? SlotId,
    string SlotType,
    int ColumnStart,
    int ColumnSpan,
    int RowOrder,
    Guid ArticleId
);

public sealed record SavePageLayoutRequest(List<BroadsheetSlotUpsertDto> Slots);

public sealed class PageLayoutEndpoints : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/cms/editions/{editionId:guid}/pages/{pageNumber:int}")
            .WithTags("Editorial Page Layout");

        group.MapGet("/", GetEditionPageAsync)
            .WithName("GetCmsEditionPage");

        group.MapPut("/slots", SavePageLayoutAsync)
            .WithName("SavePageLayout");
    }

    private static async Task<Results<Ok<CmsEditionPageResponse>, NotFound<string>>> GetEditionPageAsync(
        Guid editionId,
        int pageNumber,
        IUnitOfWork unitOfWork,
        CancellationToken ct)
    {
        var edition = await unitOfWork.Editions.GetByIdAsync(editionId, ct);
        if (edition is null)
        {
            return TypedResults.NotFound("شماره مورد نظر یافت نشد.");
        }

        var page = await unitOfWork.EditionPages.GetByEditionAndPageNumberAsync(editionId, pageNumber, ct);
        if (page is null)
        {
            return TypedResults.NotFound("صفحه مورد نظر یافت نشد.");
        }

        // Load articles to hydrate each slot's nested Article object
        var allArticles = await unitOfWork.Articles.GetAllAsync(ct);
        var articleLookup = allArticles.ToDictionary(a => a.Id);

        var hydratedSlots = page.Slots
            .OrderBy(s => s.RowOrder)
            .ThenBy(s => s.ColumnStart)
            .Where(s => articleLookup.ContainsKey(s.ArticleId))
            .Select(s =>
            {
                var art = articleLookup[s.ArticleId];
                return new HydratedBroadsheetSlotDto(
                    SlotId: s.SlotId,
                    SlotType: s.SlotType,
                    ColumnStart: s.ColumnStart,
                    ColumnSpan: s.ColumnSpan,
                    RowOrder: s.RowOrder,
                    Article: new SlottedArticleSummaryDto(
                        Id: art.Id,
                        Slug: art.Slug,
                        Headline: art.Headline,
                        Subheadline: art.Subheadline,
                        Byline: art.Byline,
                        Summary: art.Summary,
                        HeroImageUrl: art.HeroImageUrl,
                        EstimatedReadMinutes: art.EstimatedReadMinutes
                    )
                );
            })
            .ToList();

        var response = new CmsEditionPageResponse(
            MastheadTitle: edition.MastheadTitle,
            IssueDate: edition.IssueDate,
            PageNumber: page.PageNumber,
            Slug: page.Slug,
            Title: page.Title,
            Slots: hydratedSlots
        );

        return TypedResults.Ok(response);
    }

    private static async Task<Results<NoContent, NotFound<string>, ValidationProblem>> SavePageLayoutAsync(
        Guid editionId,
        int pageNumber,
        SavePageLayoutRequest request,
        IUnitOfWork unitOfWork,
        HybridCache cache,
        CancellationToken ct)
    {
        // 1. Validate 6-column broadsheet bounds
        foreach (var slot in request.Slots)
        {
            if (slot.ColumnStart < 1 || slot.ColumnSpan < 1 || slot.ColumnStart + slot.ColumnSpan - 1 > 6)
            {
                return TypedResults.ValidationProblem(new Dictionary<string, string[]>
                {
                    ["Slots"] = [$"محدوده ستون نامعتبر است (ستون {slot.ColumnStart} با عرض {slot.ColumnSpan})."]
                });
            }
        }

        // 2. Validate no overlapping columns within the same row
        var hasOverlap = request.Slots
            .GroupBy(s => s.RowOrder)
            .Any(rowGroup =>
            {
                var ordered = rowGroup.OrderBy(s => s.ColumnStart).ToList();
                for (int i = 0; i < ordered.Count - 1; i++)
                {
                    int currentEnd = ordered[i].ColumnStart + ordered[i].ColumnSpan - 1;
                    if (currentEnd >= ordered[i + 1].ColumnStart)
                        return true;
                }
                return false;
            });

        if (hasOverlap)
        {
            return TypedResults.ValidationProblem(new Dictionary<string, string[]>
            {
                ["Slots"] = ["جایگاه‌های یک ردیف نمی‌توانند هم‌پوشانی ستونی داشته باشند."]
            });
        }

        // 3. Fetch tracked EditionPage
        var page = await unitOfWork.EditionPages.GetByEditionAndPageNumberAsync(editionId, pageNumber, ct);
        if (page is null)
        {
            return TypedResults.NotFound("صفحه مورد نظر یافت نشد.");
        }

        // 4. Replace native JSON Slots collection and persist
        page.Slots = request.Slots
            .OrderBy(s => s.RowOrder)
            .ThenBy(s => s.ColumnStart)
            .Select((s, index) => new BroadsheetSlot
            {
                SlotId = string.IsNullOrWhiteSpace(s.SlotId)
                    ? $"slot-{s.RowOrder}-{s.ColumnStart}-{index + 1}"
                    : s.SlotId,
                SlotType = s.SlotType,
                ColumnStart = s.ColumnStart,
                ColumnSpan = s.ColumnSpan,
                RowOrder = s.RowOrder,
                ArticleId = s.ArticleId
            })
            .ToList();

        await unitOfWork.SaveChangesAsync(ct);

        // 5. Invalidate HybridCache
        await cache.RemoveByTagAsync(["editions", "current-edition"], ct);

        return TypedResults.NoContent();
    }
}
