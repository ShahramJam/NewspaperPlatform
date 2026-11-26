using System;

namespace Newspaper.Api.Data.Entities;

public class BroadsheetSlot
{
    public required string SlotId { get; set; } // e.g., "lead-banner", "col-1-top"
    public required string SlotType { get; set; } // "LeadBanner", "StandardColumn", "SidebarBrief"
    public int ColumnStart { get; set; } // 1 to 6 (CSS Grid start)
    public int ColumnSpan { get; set; }  // 1 to 6 (CSS Grid width)
    public int RowOrder { get; set; }
    public Guid ArticleId { get; set; }
}
