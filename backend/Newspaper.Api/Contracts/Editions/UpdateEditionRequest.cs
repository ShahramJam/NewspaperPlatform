using Newspaper.Api.Data.Entities;
using System;
using System.ComponentModel.DataAnnotations;

namespace Newspaper.Api.Contracts.Editions;

public sealed record UpdateEditionRequest
{
    [Required, MaxLength(50)]
    public required string EditionCode { get; init; }

    [Required, MaxLength(150)]
    public required string MastheadTitle { get; init; }

    [Required]
    public DateOnly IssueDate { get; init; }

    public EditionStatus Status { get; init; }
}
