//using Microsoft.AspNetCore.Builder;
//using Microsoft.AspNetCore.Http;
//using Microsoft.AspNetCore.Http.HttpResults;
//using Microsoft.AspNetCore.Routing;
//using Microsoft.Extensions.Caching.Hybrid;
//using Newspaper.Api.Common;
//using Newspaper.Api.Contracts.Editions;
//using Newspaper.Api.Data;
//using Newspaper.Api.Data.Entities;
//using Newspaper.Api.Features.Common;
//using System;
//using System.Collections.Generic;
//using System.Linq;
//using System.Threading;
//using System.Threading.Tasks;

//namespace Newspaper.Api.Features.EditorialCms;

//public sealed record CmsEditionPageSummaryDto(
//    Guid Id,
//    int PageNumber,
//    string Slug,
//    string Title,
//    int SlotCount
//);

//public sealed record CmsEditionDto(
//    Guid Id,
//    string EditionCode,
//    string MastheadTitle,
//    DateOnly IssueDate,
//    EditionStatus Status,
//    DateTime? PublishedAt,
//    List<CmsEditionPageSummaryDto> Pages
//);

//public sealed class CmsEditionEndpoints : IEndpoint
//{
//    public void MapEndpoint(IEndpointRouteBuilder app)
//    {
//        var group = app.MapGroup("/cms/editions")
//            .WithTags("Editorial Editions");

//        group.MapGet("/", GetAllEditionsAsync)
//            .WithName("GetCmsEditions");

//        group.MapPost("/", CreateEditionAsync)
//            .WithName("CreateCmsEdition");

//        group.MapPatch("/{editionId:guid}/status", UpdateEditionStatusAsync)
//            .WithName("UpdateCmsEditionStatus");
//    }

//    private static async Task<Ok<List<CmsEditionDto>>> GetAllEditionsAsync(
//        IUnitOfWork unitOfWork,
//        CancellationToken ct)
//    {
//        var editions = await unitOfWork.Editions.GetAllAsync(ct);
//        var result = new List<CmsEditionDto>();

//        foreach (var ed in editions.OrderByDescending(e => e.IssueDate).ThenByDescending(e => e.EditionCode))
//        {
//            var pages = await unitOfWork.EditionPages.GetByEditionIdAsync(ed.Id, ct);
//            result.Add(new CmsEditionDto(
//                Id: ed.Id,
//                EditionCode: ed.EditionCode,
//                MastheadTitle: ed.MastheadTitle,
//                IssueDate: ed.IssueDate,
//                Status: ed.Status,
//                PublishedAt: ed.PublishedAt,
//                Pages: pages.Select(p => new CmsEditionPageSummaryDto(
//                    Id: p.Id,
//                    PageNumber: p.PageNumber,
//                    Slug: p.Slug,
//                    Title: p.Title,
//                    SlotCount: p.Slots.Count
//                )).ToList()
//            ));
//        }

//        return TypedResults.Ok(result);
//    }

//    private static async Task<Results<Created<CmsEditionDto>, ValidationProblem>> CreateEditionAsync(
//        CreateEditionRequest request,
//        IUnitOfWork unitOfWork,
//        HybridCache cache,
//        CancellationToken ct)
//    {
//        if (string.IsNullOrWhiteSpace(request.EditionCode) || string.IsNullOrWhiteSpace(request.MastheadTitle))
//        {
//            return TypedResults.ValidationProblem(new Dictionary<string, string[]>
//            {
//                ["Edition"] = ["کد شماره و عنوان سرلوحه الزامی هستند."]
//            });
//        }

//        var edition = new Edition
//        {
//            EditionCode = PersianTextNormalizer.Normalize(request.EditionCode)!,
//            MastheadTitle = PersianTextNormalizer.Normalize(request.MastheadTitle)!,
//            IssueDate = request.IssueDate,
//            Status = EditionStatus.Draft,
//            Pages =
//            [
//                new EditionPage { PageNumber = 1, Slug = "front-page", Title = "صفحه اول" },
//                new EditionPage { PageNumber = 2, Slug = "society", Title = "جامعه و شهر" },
//                new EditionPage { PageNumber = 3, Slug = "culture", Title = "فرهنگ و اندیشه" }
//            ]
//        };

//        await unitOfWork.Editions.AddAsync(edition, ct);
//        await unitOfWork.SaveChangesAsync(ct);
//        await cache.RemoveByTagAsync(["editions", "current-edition"], ct);

//        var dto = new CmsEditionDto(
//            Id: edition.Id,
//            EditionCode: edition.EditionCode,
//            MastheadTitle: edition.MastheadTitle,
//            IssueDate: edition.IssueDate,
//            Status: edition.Status,
//            PublishedAt: edition.PublishedAt,
//            Pages: edition.Pages.Select(p => new CmsEditionPageSummaryDto(
//                p.Id, p.PageNumber, p.Slug, p.Title, 0
//            )).ToList()
//        );

//        return TypedResults.Created($"/api/v1/cms/editions/{edition.Id}", dto);
//    }

//    private static async Task<Results<NoContent, NotFound<string>>> UpdateEditionStatusAsync(
//        Guid editionId,
//        UpdateEditionStatusRequest request,
//        IUnitOfWork unitOfWork,
//        HybridCache cache,
//        CancellationToken ct)
//    {
//        var edition = await unitOfWork.Editions.GetByIdAsync(editionId, ct);
//        if (edition is null)
//        {
//            return TypedResults.NotFound("شماره مورد نظر یافت نشد.");
//        }

//        edition.Status = request.Status;
//        if (request.Status == EditionStatus.Published && edition.PublishedAt is null)
//        {
//            edition.PublishedAt = DateTime.UtcNow;
//        }

//        await unitOfWork.SaveChangesAsync(ct);
//        await cache.RemoveByTagAsync(["editions", "current-edition"], ct);

//        return TypedResults.NoContent();
//    }
//}
