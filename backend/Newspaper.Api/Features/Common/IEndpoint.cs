using Microsoft.AspNetCore.Routing;

namespace Newspaper.Api.Features.Common;


public interface IEndpoint
{
    // Public endpoints must explicitly return null; all others require the editorial policy.
    string? AuthorizationPolicy => "EditorialPolicy";

    void MapEndpoint(IEndpointRouteBuilder app);
}

