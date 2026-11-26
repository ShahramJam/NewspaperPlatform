using Newspaper.Api.Data.Entities;
using System;

namespace Newspaper.Api.Contracts.Editions;

public sealed record EditionResponse(
    Guid Id,
    string EditionCode,
    string MastheadTitle,
    DateOnly IssueDate,
    EditionStatus Status,
    DateTime? PublishedAt);
