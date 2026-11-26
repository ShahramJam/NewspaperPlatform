using System;
using System.Collections.Generic;

namespace Newspaper.Api.Data.Entities;

public class EditionPage
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid EditionId { get; set; }
    public Edition Edition { get; set; } = null!;

    public int PageNumber { get; set; } // 1 = Front Page, 2 = World, 3 = Business...
    public required string Slug { get; set; } // "front-page", "world", "business"
    public required string Title { get; set; } // "Front Page", "World News"

    // Stored as a native JSON array in SQL Server via EF Core 11
    public List<BroadsheetSlot> Slots { get; set; } = [];
}
