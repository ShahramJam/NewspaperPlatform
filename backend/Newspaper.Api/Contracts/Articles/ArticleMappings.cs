using Newspaper.Api.Common;
using Newspaper.Api.Data.Entities;
using System;

namespace Newspaper.Api.Contracts.Articles;

public static class ArticleMappings
{
    public static Article ToEntity(this CreateArticleRequest req) => new()
    {
        Slug = PersianTextNormalizer.Normalize(req.Slug),
        Headline = PersianTextNormalizer.Normalize(req.Headline),
        Subheadline = PersianTextNormalizer.Normalize(req.Subheadline),
        Byline = PersianTextNormalizer.Normalize(req.Byline),
        Section = PersianTextNormalizer.Normalize(req.Section),
        Summary = PersianTextNormalizer.Normalize(req.Summary),
        BodyHtml = PersianTextNormalizer.Normalize(req.BodyHtml),
        HeroImageUrl = req.HeroImageUrl?.Trim(),
        HeroImageCaption = PersianTextNormalizer.Normalize(req.HeroImageCaption),
        EstimatedReadMinutes = req.EstimatedReadMinutes,
        IsPublished = req.IsPublished,
        PublishedAt = req.IsPublished ? DateTime.UtcNow : null
    };

    public static void ApplyUpdate(this Article entity, UpdateArticleRequest req)
    {
        entity.Slug = PersianTextNormalizer.Normalize(req.Slug);
        entity.Headline = PersianTextNormalizer.Normalize(req.Headline);
        entity.Subheadline = PersianTextNormalizer.Normalize(req.Subheadline);
        entity.Byline = PersianTextNormalizer.Normalize(req.Byline);
        entity.Section = PersianTextNormalizer.Normalize(req.Section);
        entity.Summary = PersianTextNormalizer.Normalize(req.Summary);
        entity.BodyHtml = PersianTextNormalizer.Normalize(req.BodyHtml);
        entity.HeroImageUrl = req.HeroImageUrl?.Trim();
        entity.HeroImageCaption = PersianTextNormalizer.Normalize(req.HeroImageCaption);
        entity.EstimatedReadMinutes = req.EstimatedReadMinutes;

        if (req.IsPublished && !entity.IsPublished)
            entity.PublishedAt = DateTime.UtcNow;
        else if (!req.IsPublished)
            entity.PublishedAt = null;

        entity.IsPublished = req.IsPublished;
    }

    public static ArticleSummaryResponse ToSummaryResponse(this Article a) => new(
        a.Id, a.Slug, a.Headline, a.Subheadline, a.Byline, a.Section,
        a.Summary, a.HeroImageUrl, a.EstimatedReadMinutes,
        a.IsPublished, a.CreatedAt, a.PublishedAt);

    public static ArticleResponse ToResponse(this Article a) => new(
        a.Id, a.Slug, a.Headline, a.Subheadline, a.Byline, a.Section,
        a.Summary, a.BodyHtml, a.HeroImageUrl, a.HeroImageCaption,
        a.EstimatedReadMinutes, a.IsPublished, a.CreatedAt, a.PublishedAt);
}
