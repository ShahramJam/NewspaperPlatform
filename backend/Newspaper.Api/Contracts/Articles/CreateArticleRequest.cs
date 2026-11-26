using System;
using System.ComponentModel.DataAnnotations;

namespace Newspaper.Api.Contracts.Articles;

public sealed record CreateArticleRequest
{
    [Required, MaxLength(220)]
    public required string Slug { get; init; }

    [Required, MaxLength(250)]
    public required string Headline { get; init; }

    [MaxLength(400)]
    public string? Subheadline { get; init; }

    [Required, MaxLength(150)]
    public required string Byline { get; init; }

    [Required, MaxLength(80)]
    public required string Section { get; init; }

    [Required, MaxLength(600)]
    public required string Summary { get; init; }

    [Required]
    public required string BodyHtml { get; init; }

    [Url, MaxLength(500)]
    public string? HeroImageUrl { get; init; }

    [MaxLength(300)]
    public string? HeroImageCaption { get; init; }

    [Range(1, 120)]
    public int EstimatedReadMinutes { get; init; } = 3;

    public bool IsPublished { get; init; }
}
