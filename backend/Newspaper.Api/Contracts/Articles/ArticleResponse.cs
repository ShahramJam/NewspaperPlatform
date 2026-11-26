using System;

namespace Newspaper.Api.Contracts.Articles;

// Full DTO for reading a single article
public sealed record ArticleResponse(
    Guid Id,
    string Slug,
    string Headline,
    string? Subheadline,
    string Byline,
    string Section,
    string Summary,
    string BodyHtml,
    string? HeroImageUrl,
    string? HeroImageCaption,
    int EstimatedReadMinutes,
    bool IsPublished,
    DateTime CreatedAt,
    DateTime? PublishedAt);
