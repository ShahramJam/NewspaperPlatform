using Newspaper.Api.Common;
using Newspaper.Api.Data.Entities;
using System.Linq;

namespace Newspaper.Api.Contracts.EditionPages;

public static class EditionPageMappings
{
    public static EditionPage ToEntity(this CreateEditionPageRequest req) => new()
    {
        EditionId = req.EditionId,
        PageNumber = req.PageNumber,
        Slug = PersianTextNormalizer.Normalize(req.Slug),
        Title = PersianTextNormalizer.Normalize(req.Title),
        Slots = req.Slots.Select(s => s.ToEntity()).ToList()
    };

    public static void ApplyUpdate(this EditionPage entity, UpdateEditionPageRequest req)
    {
        entity.PageNumber = req.PageNumber;
        entity.Slug = PersianTextNormalizer.Normalize(req.Slug);
        entity.Title = PersianTextNormalizer.Normalize(req.Title);
        entity.Slots = req.Slots.Select(s => s.ToEntity()).ToList();
    }

    public static BroadsheetSlot ToEntity(this BroadsheetSlotDto dto) => new()
    {
        SlotId = dto.SlotId.Trim(),
        SlotType = dto.SlotType.Trim(),
        ColumnStart = dto.ColumnStart,
        ColumnSpan = dto.ColumnSpan,
        RowOrder = dto.RowOrder,
        ArticleId = dto.ArticleId
    };

    public static EditionPageResponse ToResponse(this EditionPage p) => new(
        p.Id, p.EditionId, p.PageNumber, p.Slug, p.Title,
        p.Slots.OrderBy(s => s.RowOrder)
               .Select(s => new BroadsheetSlotDto
               {
                   SlotId = s.SlotId,
                   SlotType = s.SlotType,
                   ColumnStart = s.ColumnStart,
                   ColumnSpan = s.ColumnSpan,
                   RowOrder = s.RowOrder,
                   ArticleId = s.ArticleId
               })
               .ToList());
}
