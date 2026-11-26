using Newspaper.Api.Common;
using Newspaper.Api.Contracts.EditionPages;
using Newspaper.Api.Data.Entities;
using System;
using System.Linq;

namespace Newspaper.Api.Contracts.Editions;

public static class EditionMappings
{
    public static Edition ToEntity(this CreateEditionRequest req) => new()
    {
        EditionCode = req.EditionCode.Trim(),
        MastheadTitle = PersianTextNormalizer.Normalize(req.MastheadTitle),
        IssueDate = req.IssueDate,
        Status = req.Status,
        PublishedAt = req.Status == EditionStatus.Published ? DateTime.UtcNow : null
    };

    public static void ApplyUpdate(this Edition entity, UpdateEditionRequest req)
    {
        entity.EditionCode = req.EditionCode.Trim();
        entity.MastheadTitle = PersianTextNormalizer.Normalize(req.MastheadTitle);
        entity.IssueDate = req.IssueDate;

        if (req.Status == EditionStatus.Published && entity.Status != EditionStatus.Published)
            entity.PublishedAt = DateTime.UtcNow;

        entity.Status = req.Status;
    }

    public static EditionResponse ToResponse(this Edition e) => new(
        e.Id, e.EditionCode, e.MastheadTitle, e.IssueDate, e.Status, e.PublishedAt);

    public static EditionWithPagesResponse ToWithPagesResponse(this Edition e) => new(
        e.Id, e.EditionCode, e.MastheadTitle, e.IssueDate, e.Status, e.PublishedAt,
        e.Pages.OrderBy(p => p.PageNumber).Select(p => p.ToResponse()).ToList());
}
