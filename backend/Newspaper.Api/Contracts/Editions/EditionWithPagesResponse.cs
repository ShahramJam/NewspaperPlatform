using Newspaper.Api.Contracts.EditionPages;
using Newspaper.Api.Data.Entities;
using System;
using System.Collections.Generic;

namespace Newspaper.Api.Contracts.Editions;

public sealed record EditionWithPagesResponse(
    Guid Id,
    string EditionCode,
    string MastheadTitle,
    DateOnly IssueDate,
    EditionStatus Status,
    DateTime? PublishedAt,
    IReadOnlyList<EditionPageResponse> Pages);
