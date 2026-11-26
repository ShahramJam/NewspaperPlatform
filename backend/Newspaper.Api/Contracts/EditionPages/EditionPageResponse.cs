using System;
using System.Collections.Generic;

namespace Newspaper.Api.Contracts.EditionPages;

public sealed record EditionPageResponse(
    Guid Id,
    Guid EditionId,
    int PageNumber,
    string Slug,
    string Title,
    IReadOnlyList<BroadsheetSlotDto> Slots);
