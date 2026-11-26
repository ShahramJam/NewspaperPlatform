using System;

namespace Newspaper.Api.Data.Entities;

public class Article
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public required string Slug { get; set; }
    public required string Headline { get; set; }
    public string? Subheadline { get; set; }
    public required string Byline { get; set; }
    public required string Section { get; set; } // e.g., "World", "Politics", "Culture"
    public required string Summary { get; set; }
    public required string BodyHtml { get; set; } // Clean HTML/JSON from Tiptap editor
    public string? HeroImageUrl { get; set; }
    public string? HeroImageCaption { get; set; }
    public int EstimatedReadMinutes { get; set; } = 3;
    public bool IsPublished { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? PublishedAt { get; set; }
}
