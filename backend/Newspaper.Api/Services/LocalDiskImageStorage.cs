using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Newspaper.Api.Services.Interfaces;
using System;
using System.IO;
using System.Threading;
using System.Threading.Tasks;

namespace Newspaper.Api.Services;

public sealed class LocalDiskImageStorage(
    IWebHostEnvironment env,
    IHttpContextAccessor httpContextAccessor) : IImageStorageService
{
    public async Task<StoredImageResult> UploadAsync(
        Stream fileStream,
        string originalFileName,
        string contentType,
        CancellationToken cancellationToken = default)
    {
        var now = DateTime.UtcNow;
        var relativeFolder = Path.Combine("uploads", now.ToString("yyyy"), now.ToString("MM"));
        var webRoot = env.WebRootPath ?? Path.Combine(env.ContentRootPath, "wwwroot");
        var targetFolder = Path.Combine(webRoot, relativeFolder);
        Directory.CreateDirectory(targetFolder);

        var extension = Path.GetExtension(originalFileName).ToLowerInvariant();
        var fileName = $"{Guid.NewGuid():N}{extension}";
        var fullPath = Path.Combine(targetFolder, fileName);

        await using var outputStream = new FileStream(fullPath, FileMode.Create);
        await fileStream.CopyToAsync(outputStream, cancellationToken);

        var request = httpContextAccessor.HttpContext?.Request
            ?? throw new InvalidOperationException("No active HTTP request available to construct image URL.");

        var publicUrl = $"{request.Scheme}://{request.Host}/{relativeFolder.Replace('\\', '/')}/{fileName}";

        return new StoredImageResult(publicUrl, fileName, outputStream.Length);
    }

    public Task DeleteAsync(string imageUrl, CancellationToken cancellationToken = default)
    {
        if (!Uri.TryCreate(imageUrl, UriKind.Absolute, out var uri))
            return Task.CompletedTask;

        var relativePath = uri.AbsolutePath.TrimStart('/').Replace('/', Path.DirectorySeparatorChar);
        var webRoot = env.WebRootPath ?? Path.Combine(env.ContentRootPath, "wwwroot");
        var fullPath = Path.Combine(webRoot, relativePath);

        if (File.Exists(fullPath))
        {
            File.Delete(fullPath);
        }

        return Task.CompletedTask;
    }
}
