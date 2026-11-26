using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Routing;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Newspaper.Api.Features.Common;
using System.Collections.Generic;
using System.Linq;
using System.Reflection;

namespace Newspaper.Api.Extensions;

public static class EndpointExtensions
{
    public static IServiceCollection AddEndpoints(this IServiceCollection services, Assembly assembly)
    {
        ServiceDescriptor[] serviceDescriptors = assembly
            .DefinedTypes
            .Where(type => type is { IsAbstract: false, IsInterface: false } &&
                           type.IsAssignableTo(typeof(IEndpoint)))
            .Select(type => ServiceDescriptor.Transient(typeof(IEndpoint), type))
            .ToArray();

        services.TryAddEnumerable(serviceDescriptors);

        return services;
    }

    public static IApplicationBuilder MapApplicationEndpoints(
        this WebApplication app,
        string prefix = "/api/v1")
    {
        RouteGroupBuilder baseGroup = app.MapGroup(prefix);

        IEnumerable<IEndpoint> endpoints = app.Services.GetRequiredService<IEnumerable<IEndpoint>>();

        foreach (var group in endpoints.GroupBy(e => e.AuthorizationPolicy))
        {
            RouteGroupBuilder subGroup = baseGroup.MapGroup(string.Empty);

            if (group.Key is null)
            {
                subGroup.AllowAnonymous();
            }
            else if (string.IsNullOrWhiteSpace(group.Key))
            {
                subGroup.RequireAuthorization();
            }
            else
            {
                subGroup.RequireAuthorization(group.Key);
            }

            foreach (IEndpoint endpoint in group)
            {
                endpoint.MapEndpoint(subGroup);
            }
        }

        return app;
    }
}
