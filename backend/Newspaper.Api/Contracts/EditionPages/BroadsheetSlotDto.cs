using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace Newspaper.Api.Contracts.EditionPages;

public sealed record BroadsheetSlotDto : IValidatableObject
{
    [Required, MaxLength(80)]
    public required string SlotId { get; init; }

    [Required, MaxLength(50)]
    public required string SlotType { get; init; } // "LeadBanner", "StandardColumn", "SidebarBrief"

    [Range(1, 6)]
    public int ColumnStart { get; init; }

    [Range(1, 6)]
    public int ColumnSpan { get; init; }

    [Range(1, 100)]
    public int RowOrder { get; init; }

    [Required]
    public Guid ArticleId { get; init; }

    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (ColumnStart + ColumnSpan - 1 > 6)
        {
            yield return new ValidationResult(
                $"ColumnStart ({ColumnStart}) + ColumnSpan ({ColumnSpan}) exceeds the 6-column broadsheet grid.",
                [nameof(ColumnStart), nameof(ColumnSpan)]);
        }

        if (ArticleId == Guid.Empty)
        {
            yield return new ValidationResult("ArticleId cannot be empty.", [nameof(ArticleId)]);
        }
    }
}
