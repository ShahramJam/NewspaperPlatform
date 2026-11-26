using System;

namespace Newspaper.Api.Contracts.Articles;

// Lightweight DTO for article lists / search results (omits heavy BodyHtml)
public sealed record ArticleSummaryResponse(
    Guid Id,
    string Slug,
    string Headline,
    string? Subheadline,
    string Byline,
    string Section,
    string Summary,
    string? HeroImageUrl,
    int EstimatedReadMinutes,
    bool IsPublished,
    DateTime CreatedAt,
    DateTime? PublishedAt);
