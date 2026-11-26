using Azure.Storage.Blobs;
using Azure.Storage.Blobs.Models;
using Microsoft.Extensions.Configuration;
using Newspaper.Api.Services.Interfaces;
using System;
using System.IO;
using System.Threading;
using System.Threading.Tasks;

namespace Newspaper.Api.Services;

public sealed class AzureBlobImageStorage(
    BlobServiceClient blobServiceClient,
    IConfiguration configuration) : IImageStorageService
{
    private readonly string _containerName = configuration["AzureStorage:ContainerName"] ?? "newspaper-media";

    public async Task<StoredImageResult> UploadAsync(
        Stream fileStream,
        string originalFileName,
        string contentType,
        CancellationToken cancellationToken = default)
    {
        var containerClient = blobServiceClient.GetBlobContainerClient(_containerName);
        await containerClient.CreateIfNotExistsAsync(PublicAccessType.Blob, cancellationToken: cancellationToken);

        var now = DateTime.UtcNow;
        var extension = Path.GetExtension(originalFileName).ToLowerInvariant();
        var fileName = $"{Guid.NewGuid():N}{extension}";
        var blobPath = $"{now:yyyy}/{now:MM}/{fileName}";

        var blobClient = containerClient.GetBlobClient(blobPath);
        var size = fileStream.CanSeek ? fileStream.Length : 0;

        await blobClient.UploadAsync(
            fileStream,
            new BlobHttpHeaders { ContentType = contentType },
            cancellationToken: cancellationToken);

        return new StoredImageResult(blobClient.Uri.ToString(), fileName, size);
    }

    public async Task DeleteAsync(string imageUrl, CancellationToken cancellationToken = default)
    {
        if (!Uri.TryCreate(imageUrl, UriKind.Absolute, out var uri))
            return;

        // Extract blob path after "/<containerName>/"
        var prefix = $"/{_containerName}/";
        var index = uri.AbsolutePath.IndexOf(prefix, StringComparison.OrdinalIgnoreCase);
        if (index < 0) return;

        var blobPath = uri.AbsolutePath[(index + prefix.Length)..];
        var containerClient = blobServiceClient.GetBlobContainerClient(_containerName);
        await containerClient.DeleteBlobIfExistsAsync(blobPath, cancellationToken: cancellationToken);
    }
}
