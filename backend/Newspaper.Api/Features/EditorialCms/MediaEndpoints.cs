using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Routing;
using Newspaper.Api.Contracts.Common;
using Newspaper.Api.Features.Common;
using Newspaper.Api.Services.Interfaces;
using System.IO;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace Newspaper.Api.Features.EditorialCms;

public sealed class MediaEndpoints : IEndpoint
{
    private static readonly string[] AllowedExtensions = [".jpg", ".jpeg", ".png", ".webp", ".avif"];
    private const long MaxFileSizeBytes = 5 * 1024 * 1024;

    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/cms/media")
            .WithTags("Editorial Media");

        group.MapPost("/images", async Task<Results<BadRequest<ApiMessageResponse>, Ok<StoredImageResult>>> (
            IFormFile file,
            [FromServices] IImageStorageService storageService,
            CancellationToken ct) =>
        {
            if (file.Length == 0 || file.Length > MaxFileSizeBytes)
            {
                return TypedResults.BadRequest(new ApiMessageResponse("Image must be between 1 byte and 5 MB."));
            }

            var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
            if (!AllowedExtensions.Contains(extension))
            {
                return TypedResults.BadRequest(new ApiMessageResponse("Only JPG, PNG, WebP, and AVIF images are allowed."));
            }

            await using var stream = file.OpenReadStream();
            var result = await storageService.UploadAsync(stream, file.FileName, file.ContentType, ct);
            return TypedResults.Ok(result);
        })
        .DisableAntiforgery();

        group.MapDelete("/images", async (
            [FromQuery] string url,
            [FromServices] IImageStorageService storageService,
            CancellationToken ct) =>
        {
            await storageService.DeleteAsync(url, ct);
            return TypedResults.NoContent();
        });
    }
}