using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Routing;
using Newspaper.Api.Common;
using Newspaper.Api.Contracts.Common;
using Newspaper.Api.Features.Common;
using Newspaper.Api.Services.Interfaces;
using System.IO;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace Newspaper.Api.Endpoints;

public sealed class MediaEndpoints : IEndpoint
{
    private static readonly string[] AllowedExtensions = [".jpg", ".jpeg", ".png", ".webp", ".avif"];
    private const long MaxFileSizeBytes = 5 * 1024 * 1024; // 5 MB

    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/cms/media")
            .WithTags("Editorial Media");

        group.MapPost("/images", async Task<Results<Ok<StoredImageResult>, BadRequest<ApiMessageResponse>>> (
            IFormFile file,
            IImageStorageService imageStorage,
            CancellationToken ct) =>
        {
            if (file is null || file.Length == 0)
            {
                return TypedResults.BadRequest(new ApiMessageResponse("فایلی انتخاب نشده است."));
            }

            if (file.Length > MaxFileSizeBytes)
            {
                return TypedResults.BadRequest(new ApiMessageResponse("حجم تصویر نباید بیشتر از ۵ مگابایت باشد."));
            }

            var ext = Path.GetExtension(file.FileName).ToLowerInvariant();
            if (!AllowedExtensions.Contains(ext))
            {
                return TypedResults.BadRequest(new ApiMessageResponse("فرمت تصویر مجاز نیست (فقط JPG، PNG، WebP یا AVIF)."));
            }

            await using var stream = file.OpenReadStream();
            var result = await imageStorage.UploadAsync(stream, file.FileName, file.ContentType, ct);

            return TypedResults.Ok(result);
        })
        .DisableAntiforgery()
        .WithName("UploadEditorialImage");

        group.MapDelete("/images", async Task<Results<NoContent, BadRequest<ApiMessageResponse>>> (
            string imageUrl,
            IImageStorageService imageStorage,
            CancellationToken ct) =>
        {
            if (string.IsNullOrWhiteSpace(imageUrl))
            {
                return TypedResults.BadRequest(new ApiMessageResponse("نشانی تصویر الزامی است."));
            }

            await imageStorage.DeleteAsync(imageUrl, ct);
            return TypedResults.NoContent();
        })
        .WithName("DeleteEditorialImage");
    }
}
