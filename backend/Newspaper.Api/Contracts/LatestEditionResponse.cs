using Newspaper.Api.Contracts;
using System;
using System.Collections.Generic;

namespace Newspaper.Api.Features.PublicReader;

public sealed record LatestEditionResponse(
    Guid Id,
    string MastheadTitle,
    DateOnly IssueDate,
    string EditionCode,
    List<EditionPageSummary> Pages
);

public sealed record SlotArticleResponse(
    Guid Id,
    string Slug,
    string Headline,
    string? Subheadline,
    string? Byline,
    string? Summary,
    string? HeroImageUrl,
    int EstimatedReadMinutes
);

public sealed record PageSlotResponse(
    string SlotId,
    string SlotType,
    int ColumnStart,
    int ColumnSpan,
    int RowOrder,
    SlotArticleResponse Article
);

public sealed record EditionPageResponse(
    string MastheadTitle,
    DateOnly IssueDate,
    int PageNumber,
    string Slug,
    string Title,
    List<PageSlotResponse> Slots
);
