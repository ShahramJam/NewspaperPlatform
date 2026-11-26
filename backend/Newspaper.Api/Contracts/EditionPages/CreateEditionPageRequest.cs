using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace Newspaper.Api.Contracts.EditionPages;

public sealed record CreateEditionPageRequest
{
    [Required]
    public Guid EditionId { get; init; }

    [Range(1, 200)]
    public int PageNumber { get; init; }

    [Required, MaxLength(120)]
    public required string Slug { get; init; }

    [Required, MaxLength(150)]
    public required string Title { get; init; }

    public List<BroadsheetSlotDto> Slots { get; init; } = [];
}
