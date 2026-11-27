using Newspaper.Api.Data.Entities;
using System;
using System.ComponentModel.DataAnnotations;

namespace Newspaper.Api.Contracts.Editions;

public sealed record CreateEditionRequest
{
    [Required, MaxLength(50)]
    public required string EditionCode { get; init; } // e.g., "2026-11-26"

    [Required, MaxLength(150)]
    public required string MastheadTitle { get; init; }

    [Required]
    public DateOnly IssueDate { get; init; }

    public EditionStatus Status { get; init; } = EditionStatus.Draft;
}
 