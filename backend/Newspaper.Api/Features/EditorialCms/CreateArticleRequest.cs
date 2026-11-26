namespace Newspaper.Api.Features.EditorialCms;

public record CreateArticleRequest(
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
    bool PublishNow);
