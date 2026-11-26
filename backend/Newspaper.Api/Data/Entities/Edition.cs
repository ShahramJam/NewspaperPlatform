using System;
using System.Collections.Generic;

namespace Newspaper.Api.Data.Entities;

public class Edition
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public required string EditionCode { get; set; } // e.g., "2026-11-26"
    public required string MastheadTitle { get; set; } // e.g., "The Daily Chronicle"
    public DateOnly IssueDate { get; set; }
    public EditionStatus Status { get; set; } = EditionStatus.Draft;
    public DateTime? PublishedAt { get; set; }

    public List<EditionPage> Pages { get; set; } = [];
}
