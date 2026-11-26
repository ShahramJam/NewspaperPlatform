using Newspaper.Api.Data.Entities;
using System.Collections.Generic;

namespace Newspaper.Api.Features.EditorialCms;

public record SavePageLayoutRequest(int PageNumber, string Slug, string Title, List<BroadsheetSlot> Slots);
