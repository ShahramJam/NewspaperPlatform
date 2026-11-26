using System.Text.Json.Serialization;

namespace Newspaper.Api.Contracts.Common;

public sealed record ApiMessageResponse(
    [property: JsonPropertyName("message")] string Message);
